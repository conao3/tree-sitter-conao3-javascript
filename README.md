<p align="center"><img src="docs/assets/banner.png" alt="tree-sitter-conao3-javascript: A tree-sitter grammar that parses JavaScript into a syntax tree" width="880"></p>
<p align="center"><strong>A tree-sitter grammar that parses JavaScript into a syntax tree</strong></p>
<p align="center"><a href="https://github.com/conao3/tree-sitter-conao3-javascript/actions/workflows/ci.yml"><img src="https://github.com/conao3/tree-sitter-conao3-javascript/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI"></a> <a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/tree-sitter-conao3-javascript" alt="License"></a> <a href="https://github.com/conao3/tree-sitter-conao3-javascript/stargazers"><img src="https://img.shields.io/github/stars/conao3/tree-sitter-conao3-javascript?style=flat" alt="GitHub stars"></a></p>
<p align="center"><a href="#quick-start">Quick Start</a> | <a href="#example">Example</a> | <a href="#grammar-coverage">Grammar Coverage</a> | <a href="#license">License</a></p>
<h1>tree-sitter-conao3-javascript</h1>

Building syntax-aware tooling for JavaScript requires a fast incremental parser that maps source code into concrete syntax trees. `tree-sitter-conao3-javascript` provides the `conao3_javascript` Tree-sitter grammar covering a practical subset of JavaScript with bindings for six languages.

## Quick start

Install directly from GitHub:

```bash
# Node.js
npm install tree-sitter@0.25 github:conao3/tree-sitter-conao3-javascript
```

For Rust, add `tree-sitter` and the Git dependency in `Cargo.toml`:

```toml
[dependencies]
tree-sitter = "0.27"
tree-sitter-conao3-javascript = { git = "https://github.com/conao3/tree-sitter-conao3-javascript" }
```

## Example

Parse a JavaScript function in Node.js and inspect the generated syntax tree:

```js
const Parser = require("tree-sitter");
const JavaScript = require("tree-sitter-conao3-javascript");

const parser = new Parser();
parser.setLanguage(JavaScript);

const tree = parser.parse("function add(a, b) { return a + b; }");
console.log(tree.rootNode.toString());
```

Example output:

```lisp
(program (function_declaration name: (identifier) parameters: (formal_parameters (identifier) (identifier)) body: (statement_block (return_statement (binary_expression left: (identifier) right: (identifier))))))
```

## Grammar coverage

- **Syntax constructs:** Declarations, functions, classes and methods, control flow statements, expressions, and comments.
- **Language bindings:** Generated bindings for C, Go, Node, Python, Rust, and Swift.

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) for details.
