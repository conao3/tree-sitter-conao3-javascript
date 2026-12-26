package tree_sitter_conao3_javascript_test

import (
	"testing"

	tree_sitter_conao3_javascript "github.com/conao3/tree-sitter-conao3-javascript/bindings/go"
	tree_sitter "github.com/tree-sitter/go-tree-sitter"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_conao3_javascript.Language())
	parser := tree_sitter.NewParser()
	defer parser.Close()
	if err := parser.SetLanguage(language); err != nil {
		t.Fatalf("Error loading Conao3Javascript grammar: %v", err)
	}
	tree := parser.Parse([]byte("const x = 42;"), nil)
	defer tree.Close()
	root := tree.RootNode()
	if root.Kind() != "source_file" || root.HasError() {
		t.Errorf("unexpected tree: %s", root.ToSexp())
	}
}
