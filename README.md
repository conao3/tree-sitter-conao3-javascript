<p align="center"><img src="docs/assets/banner.png" alt="tree-sitter-conao3-javascript: A tree-sitter grammar that parses JavaScript into a syntax tree" width="880"></p>
<p align="center"><strong>A tree-sitter grammar that parses JavaScript into a syntax tree</strong></p>
<p align="center"><a href="https://github.com/conao3/tree-sitter-conao3-javascript/actions/workflows/ci.yml"><img src="https://github.com/conao3/tree-sitter-conao3-javascript/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI"></a> <a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/tree-sitter-conao3-javascript" alt="License"></a> <a href="https://github.com/conao3/tree-sitter-conao3-javascript/stargazers"><img src="https://img.shields.io/github/stars/conao3/tree-sitter-conao3-javascript?style=flat" alt="GitHub stars"></a></p>
<p align="center"><a href="#installation">Installation</a> | <a href="#usage">Usage</a> | <a href="#development">Development</a> | <a href="#license">License</a></p>
<h1>tree-sitter-conao3-javascript</h1>

A [tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for a subset of JavaScript.

## Overview

This package provides a tree-sitter parser for JavaScript, enabling incremental parsing and structural analysis for editors and other tools. It isn't a full ECMAScript parser or syntax validator.

## Features

- Parses JavaScript source code into a concrete syntax tree
- Supports common JavaScript constructs including:
  - Single-variable declarations (`var`, `let`, `const`), with an optional initializer for `var` and `let`
  - Function and class declarations, including ordinary class methods
  - Trailing commas in calls and parameter lists
  - Control flow statements (`if`, `for`, `while`, `return`, `break`, `continue`), with block or single-statement bodies
  - `for` loops with optional clauses and a declaration or expression initializer
  - Empty statements
  - Expressions (binary, unary, call, member access, indexing)
  - Literals (numbers, single- and double-quoted strings, booleans, null)
  - Comments (single-line and multi-line)

## Installation

Install the bindings from this repository.

### Node.js

```bash
npm install tree-sitter@0.25 github:conao3/tree-sitter-conao3-javascript
```

### Rust

Add to your `Cargo.toml`:

```toml
[dependencies]
tree-sitter = "0.27"
tree-sitter-conao3-javascript = { git = "https://github.com/conao3/tree-sitter-conao3-javascript" }
```

## Usage

### Node.js

```javascript
const Parser = require('tree-sitter');
const JavaScript = require('tree-sitter-conao3-javascript');

const parser = new Parser();
parser.setLanguage(JavaScript);

const sourceCode = 'class Cart { total(base, tax,) { return base + tax; } }';
const tree = parser.parse(sourceCode);

console.log(tree.rootNode.toString());
```

A class body still appears as a `block` node. Each ordinary class method is a
`method_definition` child with `name`, `parameters` (when present), and `body`
fields.

A `for_statement` labels its clauses with the `initializer`, `condition`, and
`increment` fields, each present only when written, and its body with `body`.

### Rust

```rust
use tree_sitter::Parser;

fn main() {
    let mut parser = Parser::new();
    parser
        .set_language(&tree_sitter_conao3_javascript::LANGUAGE.into())
        .expect("Error loading JavaScript grammar");

    let source_code = "const x = 42;";
    let tree = parser.parse(source_code, None).unwrap();

    println!("{}", tree.root_node().to_sexp());
}
```

## Development

### Prerequisites

- Nix with flakes enabled. `nix develop` provides Node.js, Python, Rust, Go, CMake, a C/C++ compiler, and the tree-sitter CLI.

### Building

```bash
nix develop
tree-sitter generate
npm ci
```

`npm ci` builds the Node binding with node-gyp. When you change `grammar.js`,
run `tree-sitter generate` and commit the updated files in `src/`.

For a native C library build without Node.js or the Tree-sitter CLI, run:

```bash
cmake -S . -B build/cmake
cmake --build build/cmake
```

CMake compiles the checked-in parser by default. To generate a different ABI,
set `TREE_SITTER_ABI_VERSION` to the desired version when configuring and put a
compatible Tree-sitter CLI on your PATH. Generated files stay in the build
directory.

### Testing

```bash
make check
```

`make check` runs the corpus tests (`tree-sitter test`) and the Node binding tests (`npm test`).

```bash
make check-generated
make check-bindings
```

`make check-generated` regenerates the parser and fails if `src/` differs from
the committed files. `make check-bindings` builds and tests the Rust, Go, and
Python bindings and builds the C library with CMake.

## License

Apache-2.0

## Author

Naoya Yamashita (conao3@gmail.com)
