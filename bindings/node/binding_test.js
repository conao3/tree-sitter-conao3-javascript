const assert = require("node:assert/strict");
const { test } = require("node:test");

const Parser = require("tree-sitter");
const JavaScript = require("../..");

function parse(source) {
  const parser = new Parser();
  parser.setLanguage(JavaScript);
  return parser.parse(source).rootNode;
}

function texts(node, type) {
  return node.descendantsOfType(type).map(child => child.text);
}

test("the package entry point loads a parser and its node metadata", () => {
  const root = parse("const x = 42;");
  assert.equal(root.type, "source_file");
  assert.equal(root.hasError, false);
  assert.ok(JavaScript.nodeTypeInfo.some(node => node.type === "source_file"));
});

test("class methods expose their name, parameters, and body", () => {
  const root = parse("class Cart { total($base, tax,) { return add($base, tax,); } empty() {} }");
  assert.equal(root.hasError, false);
  const [total, empty] = root.descendantsOfType("method_definition");
  assert.equal(total.parent.type, "block");
  assert.equal(total.childForFieldName("name").text, "total");
  assert.deepEqual(total.childrenForFieldName("parameters").map(node => node.text), ["$base", "tax"]);
  assert.equal(total.childForFieldName("body").type, "block");
  assert.deepEqual(empty.childrenForFieldName("parameters"), []);

  const [call] = total.descendantsOfType("call_expression");
  assert.deepEqual(call.childrenForFieldName("arguments").filter(node => node.isNamed).map(node => node.text), ["$base", "tax"]);
});

test("fractional decimals and dollar-prefixed identifiers remain single tokens", () => {
  const root = parse("const $price = .5e+2; const total$ = 1.; 1..toString();");
  assert.equal(root.hasError, false);
  assert.deepEqual(texts(root, "identifier"), ["$price", "total$", "toString"]);
  assert.deepEqual(texts(root, "number"), [".5e+2", "1.", "1."]);
});

test("strings keep escaped quotes, backslashes and CRLF continuations", () => {
  const strings = ["'it\\'s'", '"say \\"hello\\""', '"a\\\\b"', "'first\\\r\nsecond'"];
  const root = parse(strings.map((value, i) => "const x" + i + " = " + value + ";").join("\n"));
  assert.equal(root.hasError, false);
  assert.deepEqual(texts(root, "string"), strings);
});

test("line comments end at each JavaScript line terminator", () => {
  for (const terminator of ["\n", "\r", "\r\n", "\u2028", "\u2029"]) {
    const root = parse("// comment" + terminator + "let x = 1;");
    assert.equal(root.hasError, false, JSON.stringify(terminator));
    assert.deepEqual(texts(root, "comment"), ["// comment"]);
    assert.deepEqual(texts(root, "identifier"), ["x"]);
  }
});

test("every ECMAScript whitespace character separates tokens", () => {
  const spaces = "\t\v\f \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u202f\u205f\u3000\ufeff";
  for (const space of spaces) {
    const root = parse("let" + space + "x" + space + "=" + space + "1;");
    const label = "U+" + space.charCodeAt(0).toString(16).padStart(4, "0");
    assert.equal(root.hasError, false, label);
    assert.deepEqual(texts(root, "identifier"), ["x"], label);
  }
});

test("a trailing comma needs a list item and a string continuation needs a backslash", () => {
  for (const source of [
    "f(,);",
    "f(a,,);",
    "function f(,) {}",
    "class Cart { total(,) {} }",
    'const x = "first\nsecond";',
    "const x = 'first\rsecond';",
  ]) {
    assert.equal(parse(source).hasError, true, JSON.stringify(source));
  }
});

test("a const declaration needs an initializer", () => {
  assert.equal(parse("let x; var y;").hasError, false);
  assert.equal(parse("const x;").hasError, true);
});

test("an else clause after a nested loop belongs to the nearest if", () => {
  const root = parse("if (a) while (b) if (c) d; else e;");
  assert.equal(root.hasError, false);
  const [outer, inner] = root.descendantsOfType("if_statement");
  assert.equal(outer.childCount, 5);
  assert.equal(inner.childCount, 7);
});

test("package metadata agrees with the grammar metadata", () => {
  const grammar = require("../../tree-sitter.json");
  assert.equal(require("../../package.json").version, grammar.metadata.version);
  assert.deepEqual(grammar.grammars[0]["file-types"], ["js"]);
});

test("for clause fields identify which clauses are present", () => {
  const fields = ["initializer", "condition", "increment"];
  for (const [source, expected] of [
    ["for (a; b;) {}", ["a", "b", undefined]],
    ["for (; a; b) x;", [undefined, "a", "b"]],
    ["for (let i = 0;; i = i + 1) {}", ["let i = 0", undefined, "i = i + 1"]],
    ["for (;;) {}", [undefined, undefined, undefined]],
  ]) {
    const root = parse(source);
    assert.equal(root.hasError, false, source);
    const [loop] = root.descendantsOfType("for_statement");
    assert.deepEqual(fields.map(name => loop.childForFieldName(name)?.text), expected, source);
    assert.equal(loop.childForFieldName("body").type, "block");
  }
});
