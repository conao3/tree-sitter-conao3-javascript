cmake_minimum_required(VERSION 3.13)

project(tree-sitter-conao3_javascript
        VERSION "0.1.0"
        DESCRIPTION "Conao3Javascript grammar for tree-sitter"
        HOMEPAGE_URL "https://github.com/conao3/tree-sitter-conao3-javascript"
        LANGUAGES C)

include(GNUInstallDirs)

option(BUILD_SHARED_LIBS "Build using shared libraries" ON)
option(TREE_SITTER_REUSE_ALLOCATOR "Reuse the library allocator" OFF)

# Most builds can use the checked-in parser without a Tree-sitter CLI.
set(PARSER "${CMAKE_CURRENT_SOURCE_DIR}/src/parser.c")
file(STRINGS "${PARSER}" PARSER_ABI_DEFINE REGEX "^#define LANGUAGE_VERSION [0-9]+$")
string(REGEX REPLACE "^#define LANGUAGE_VERSION " "" PARSER_ABI_VERSION "${PARSER_ABI_DEFINE}")
set(TREE_SITTER_ABI_VERSION "${PARSER_ABI_VERSION}" CACHE STRING "Tree-sitter ABI version")
if(NOT TREE_SITTER_ABI_VERSION MATCHES "^[0-9]+$")
  message(FATAL_ERROR "TREE_SITTER_ABI_VERSION must be an integer")
endif()

find_program(TREE_SITTER_CLI tree-sitter DOC "Tree-sitter CLI")
if(NOT TREE_SITTER_ABI_VERSION STREQUAL PARSER_ABI_VERSION)
  if(NOT TREE_SITTER_CLI)
    message(FATAL_ERROR "A Tree-sitter CLI is required for a non-default parser ABI")
  endif()
  set(PARSER_DIR "${CMAKE_CURRENT_BINARY_DIR}/generated")
  set(PARSER "${PARSER_DIR}/parser.c")
  add_custom_command(OUTPUT "${PARSER}"
                     DEPENDS "${CMAKE_CURRENT_SOURCE_DIR}/src/grammar.json"
                     COMMAND "${CMAKE_COMMAND}" -E make_directory "${PARSER_DIR}"
                     COMMAND "${TREE_SITTER_CLI}" generate src/grammar.json
                             "--abi=${TREE_SITTER_ABI_VERSION}" --output "${PARSER_DIR}"
                     WORKING_DIRECTORY "${CMAKE_CURRENT_SOURCE_DIR}"
                     COMMENT "Generating parser.c"
                     VERBATIM)
endif()

add_library(tree-sitter-conao3_javascript "${PARSER}")
if(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/src/scanner.c")
  target_sources(tree-sitter-conao3_javascript PRIVATE src/scanner.c)
endif()
target_include_directories(tree-sitter-conao3_javascript PRIVATE src)

target_compile_definitions(tree-sitter-conao3_javascript PRIVATE
                           $<$<BOOL:${TREE_SITTER_REUSE_ALLOCATOR}>:TREE_SITTER_REUSE_ALLOCATOR>
                           $<$<CONFIG:Debug>:TREE_SITTER_DEBUG>)

set_target_properties(tree-sitter-conao3_javascript
                      PROPERTIES
                      C_STANDARD 11
                      POSITION_INDEPENDENT_CODE ON
                      SOVERSION "${TREE_SITTER_ABI_VERSION}.${PROJECT_VERSION_MAJOR}"
                      DEFINE_SYMBOL "")

configure_file(bindings/c/tree-sitter-conao3_javascript.pc.in
               "${CMAKE_CURRENT_BINARY_DIR}/tree-sitter-conao3_javascript.pc" @ONLY)

install(FILES bindings/c/tree-sitter-conao3_javascript.h
        DESTINATION "${CMAKE_INSTALL_INCLUDEDIR}/tree_sitter")
install(FILES "${CMAKE_CURRENT_BINARY_DIR}/tree-sitter-conao3_javascript.pc"
        DESTINATION "${CMAKE_INSTALL_LIBDIR}/pkgconfig")
install(TARGETS tree-sitter-conao3_javascript
        LIBRARY DESTINATION "${CMAKE_INSTALL_LIBDIR}")

if(TREE_SITTER_CLI)
  add_custom_target(ts-test "${TREE_SITTER_CLI}" test
                    WORKING_DIRECTORY "${CMAKE_CURRENT_SOURCE_DIR}"
                    COMMENT "tree-sitter test"
                    VERBATIM)
endif()
