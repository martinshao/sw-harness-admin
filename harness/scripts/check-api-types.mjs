import path from 'node:path';
import ts from 'typescript';
export function checkApiTypes(root = process.cwd()) {
  const configuration = ts.readConfigFile(
    path.join(root, 'tsconfig.json'),
    ts.sys.readFile,
  );
  const parsed = ts.parseJsonConfigFileContent(
    configuration.config,
    ts.sys,
    root,
  );
  const file = path.join(root, 'tests/fixtures/api-typing.fixture.ts');
  function diagnostics(statement) {
    const source = `import { createApiClient } from '../../src/shared/api/client';\nconst client = createApiClient({baseUrl: 'http://localhost/api/v1'});\n${statement}`;
    const host = ts.createCompilerHost(parsed.options),
      original = host.getSourceFile;
    host.getSourceFile = (name, ...args) =>
      path.resolve(name) === file
        ? ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true)
        : original(name, ...args);
    const program = ts.createProgram([file], parsed.options, host);
    return ts
      .getPreEmitDiagnostics(program)
      .filter((d) => d.file?.fileName === file);
  }
  if (diagnostics("void client.GET('/customers');").length)
    throw new Error('Valid documented operation did not typecheck');
  for (const statement of [
    "void client.GET('/invoices');",
    "void client.POST('/plans',{body:{name:'Invalid',priceMinor:0,currency:'USD',billingCycle:'WEEKLY'}});",
  ]) {
    if (!diagnostics(statement).length)
      throw new Error(`Type guard failed: ${statement}`);
  }
  console.log(
    'API type guard positive and undocumented-path/enum negative cases passed.',
  );
}
checkApiTypes();
