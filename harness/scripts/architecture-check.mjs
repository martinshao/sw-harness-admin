import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { pathToFileURL } from 'node:url';

export function checkArchitecture(root) {
  const errors = [];
  const configPath = path.join(root, 'tsconfig.json');
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  if (config.error) return ['Cannot read tsconfig.json'];
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  const walk = (dir) =>
    fs.existsSync(dir)
      ? fs
          .readdirSync(dir, { withFileTypes: true })
          .flatMap((e) =>
            e.isDirectory()
              ? walk(path.join(dir, e.name))
              : /\.[cm]?[jt]sx?$/.test(e.name)
                ? [path.join(dir, e.name)]
                : [],
          )
      : [];
  const files = walk(path.join(root, 'src'));
  const graph = new Map();
  const relative = (file) =>
    path.relative(path.join(root, 'src'), file).split(path.sep).join('/');
  for (const file of files) {
    const from = relative(file);
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    const edges = [];
    function visit(node) {
      let spec;
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
        spec = node.moduleSpecifier;
      if (
        ts.isCallExpression(node) &&
        (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
          (ts.isIdentifier(node.expression) &&
            node.expression.text === 'require'))
      )
        spec = node.arguments[0];
      if (spec && ts.isStringLiteralLike(spec)) {
        const name = spec.text;
        const resolved = ts.resolveModuleName(
          name,
          file,
          parsed.options,
          ts.sys,
        ).resolvedModule?.resolvedFileName;
        const line =
          source.getLineAndCharacterOfPosition(spec.getStart()).line + 1;
        const fail = (rule) =>
          errors.push(`${rule}: src/${from}:${line} -> ${name}`);
        if (from.includes('/model/') && /^(react|react-dom)(\/|$)/.test(name))
          fail('ARCH-010');
        if (
          !resolved &&
          (name.startsWith('.') || name.startsWith('@/')) &&
          !/\.(css|svg)$/.test(name)
        )
          fail('UNRESOLVED');
        if (
          resolved &&
          resolved.startsWith(path.join(root, 'src') + path.sep)
        ) {
          const to = relative(resolved);
          edges.push(resolved);
          if (from.startsWith('shared/') && /^(features|app)\//.test(to))
            fail('ARCH-001');
          if (from.startsWith('features/') && to.startsWith('app/'))
            fail('ARCH-002');
          if (
            from.startsWith('features/') &&
            to.startsWith('features/') &&
            from.split('/')[1] !== to.split('/')[1]
          )
            fail('ARCH-003/004');
          if (
            from.startsWith('app/') &&
            to.startsWith('features/') &&
            !/^features\/[^/]+\/index\.[jt]s$/.test(to)
          )
            fail('FEATURE-PUBLIC-ENTRY');
          if (
            !from.startsWith('mocks/') &&
            to.startsWith('mocks/') &&
            !from.startsWith('app/')
          )
            fail('ARCH-008');
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
    graph.set(file, edges);
  }
  const active = new Set(),
    done = new Set();
  function dfs(file) {
    if (active.has(file)) {
      errors.push(`ARCH-005: circular dependency at src/${relative(file)}`);
      return;
    }
    if (done.has(file)) return;
    active.add(file);
    for (const next of graph.get(file) ?? []) dfs(next);
    active.delete(file);
    done.add(file);
  }
  for (const file of files) dfs(file);
  return errors;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const errors = checkArchitecture(path.resolve(process.argv[2] ?? '.'));
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  } else
    console.log(
      'Architecture check passed (resolved imports, public boundaries, cycles).',
    );
}
