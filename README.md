<p align="center"><img src="docs/assets/banner.png" alt="tree-sitter-conao3-javascript: A tree-sitter grammar that parses JavaScript into a syntax tree" width="880"></p>
<p align="center"><strong>A tree-sitter grammar that parses JavaScript into a syntax tree</strong></p>
<p align="center"><a href="https://github.com/conao3/tree-sitter-conao3-javascript/actions/workflows/ci.yml"><img src="https://github.com/conao3/tree-sitter-conao3-javascript/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI"></a> <a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/tree-sitter-conao3-javascript" alt="License"></a> <a href="https://github.com/conao3/tree-sitter-conao3-javascript/stargazers"><img src="https://img.shields.io/github/stars/conao3/tree-sitter-conao3-javascript?style=flat" alt="GitHub stars"></a></p>
<p align="center"><a href="#installation">Installation</a> | <a href="#usage">Usage</a> | <a href="#development">Development</a> | <a href="#license">License</a></p>
<h1>tree-sitter-conao3-javascript</h1>

A [tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for JavaScript.

## Overview

This package provides a tree-sitter parser for JavaScript, enabling fast and accurate syntax highlighting, code folding, and structural analysis for editors and tools that support tree-sitter.

## Features

- Parses JavaScript source code into a concrete syntax tree
- Supports common JavaScript constructs including:
  - Variable declarations (`var`, `let`, `const`)
  - Function and class declarations
  - Control flow statements (`if`, `for`, `while`, `return`, `break`, `continue`)
  - Expressions (binary, unary, call, member access, indexing)
  - Literals (numbers, strings, booleans, null)
  - Comments (single-line and multi-line)

## Installation

### Node.js

```bash
npm install tree-sitter-conao3-javascript
```

### Rust

Add to your `Cargo.toml`:

```toml
[dependencies]
tree-sitter-conao3-javascript = "1.0.0"
```

## Usage

### Node.js

```javascript
const Parser = require('tree-sitter');
const JavaScript = require('tree-sitter-conao3-javascript');

const parser = new Parser();
parser.setLanguage(JavaScript);

const sourceCode = 'const x = 42;';
const tree = parser.parse(sourceCode);

console.log(tree.rootNode.toString());
```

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

- Nix with flakes enabled. `nix develop` provides Node.js, Python, a C/C++ compiler, and the tree-sitter CLI.

### Building

```bash
nix develop
tree-sitter generate
npm ci
```

`npm ci` builds the Node binding with node-gyp.

### Testing

```bash
make check
```

`make check` runs the corpus tests (`tree-sitter test`) and the Node binding tests (`npm test`).

## License

Apache-2.0

## Author

Naoya Yamashita (conao3@gmail.com)
