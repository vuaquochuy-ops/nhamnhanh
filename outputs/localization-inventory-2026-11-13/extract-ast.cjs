// Read source supplied on stdin; never execute application modules.
const fs = require('node:fs');
const ts = require(process.argv[2]);
const files = JSON.parse(fs.readFileSync(0, 'utf8'));
const output = [];
for (const {baseline, file, source} of files) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true,
    /\.tsx$/.test(file) ? ts.ScriptKind.TSX : /\.jsx$/.test(file) ? ts.ScriptKind.JSX : /\.[cm]?js$/.test(file) ? ts.ScriptKind.JS : ts.ScriptKind.TS);
  const add = (node, text, kind, extra = {}) => {
    const {line, character} = tree.getLineAndCharacterOfPosition(node.getStart(tree));
    output.push({baseline, file, line: line + 1, column: character + 1, text, kind, ...extra});
  };
  function visit(node) {
    if (ts.isTemplateExpression(node)) {
      const params = node.templateSpans.map((_, i) => `arg${i}`);
      add(node, node.head.text + node.templateSpans.map((p, i) => `{arg${i}}${p.literal.text}`).join(''), 'template', {params});
    } else if (ts.isJsxText(node)) {
      add(node, node.text, 'jsx-text');
    } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const parent = node.parent;
      if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isLiteralTypeNode(parent)) return;
      if ((ts.isPropertyAssignment(parent) || ts.isPropertySignature(parent)) && parent.name === node) return;
      let kind = 'literal', context;
      if (ts.isJsxAttribute(parent)) {kind = 'jsx-attribute'; context = parent.name.getText(tree);}
      else if (ts.isPropertyAssignment(parent)) context = parent.name.getText(tree);
      else if (ts.isCallExpression(parent)) context = parent.expression.getText(tree).slice(0, 100);
      add(node, node.text, kind, {context});
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken &&
        !(ts.isBinaryExpression(node.parent) && node.parent.operatorToken.kind === ts.SyntaxKind.PlusToken)) {
      let index = 0, literalCount = 0;
      const parts = n => {
        if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) return parts(n.left) + parts(n.right);
        if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {literalCount++; return n.text;}
        return `{arg${index++}}`;
      };
      const text = parts(node);
      if (literalCount && index) add(node, text, 'concatenation', {params: Array.from({length: index}, (_, i) => `arg${i}`)});
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
}
process.stdout.write(JSON.stringify(output));
