import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import openapiTS, { astToString } from 'openapi-typescript';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import standalone from 'ajv/dist/standalone/index.js';
import { _ } from 'ajv/dist/compile/codegen/index.js';
import prettier from 'prettier';

const schemaId = (name) => `https://saas-hub.test/schemas/${name}`;
function rewriteRefs(value) {
  if (Array.isArray(value)) return value.map(rewriteRefs);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [
        key,
        key === '$ref' && typeof val === 'string'
          ? val.replace(
              '#/components/schemas/',
              'https://saas-hub.test/schemas/',
            )
          : rewriteRefs(val),
      ]),
    );
  return value;
}
export async function buildArtifacts(text) {
  const spec = parse(text);
  if (!spec.openapi?.startsWith('3.1.'))
    throw new Error('OpenAPI 3.1 required');
  const ajv = new Ajv2020({
    allErrors: true,
    strict: true,
    code: { source: true, esm: true, formats: _`formats` },
  });
  addFormats(ajv);
  const exports = {},
    operations = [],
    seen = new Set();
  for (const [name, schema] of Object.entries(spec.components.schemas)) {
    const id = schemaId(name);
    ajv.addSchema({ ...rewriteRefs(schema), $id: id });
    exports[name] = id;
  }
  for (const [name, schema] of Object.entries(spec.components.schemas))
    for (const example of schema.examples ?? []) {
      const validate = ajv.getSchema(schemaId(name));
      if (!validate(example))
        throw new Error(
          `Invalid example ${name}: ${ajv.errorsText(validate.errors)}`,
        );
    }
  for (const [route, item] of Object.entries(spec.paths))
    for (const [method, op] of Object.entries(item)) {
      if (!['get', 'post', 'patch', 'delete'].includes(method)) continue;
      if (!op.operationId || seen.has(op.operationId))
        throw new Error(`Duplicate/missing operationId ${op.operationId}`);
      seen.add(op.operationId);
      const entry = {
        path: route,
        method: method.toUpperCase(),
        id: op.operationId,
        parameters: op.parameters ?? [],
        body:
          op.requestBody?.content?.['application/json']?.schema?.$ref
            ?.split('/')
            .at(-1) ?? null,
        responses: {},
      };
      for (const location of ['path', 'query']) {
        const parameters = entry.parameters.filter((p) => p.in === location);
        const name = `${op.operationId}_${location}`;
        const id = schemaId(name);
        ajv.addSchema({
          $id: id,
          type: 'object',
          additionalProperties: false,
          properties: Object.fromEntries(
            parameters.map((p) => [p.name, rewriteRefs(p.schema)]),
          ),
          required: parameters.filter((p) => p.required).map((p) => p.name),
        });
        exports[name] = id;
      }
      for (const [status, response] of Object.entries(op.responses))
        entry.responses[status] =
          response.content?.['application/json']?.schema?.$ref
            ?.split('/')
            .at(-1) ?? null;
      operations.push(entry);
    }
  let code = standalone(ajv, exports);
  const imports = [];
  code = code.replace(/require\("([^"]+)"\)(\.default)?/g, (_, moduleName) => {
    const name = `runtime${imports.length}`;
    imports.push(
      `import ${name}Import from '${moduleName.endsWith('.js') ? moduleName : moduleName + '.js'}';\nconst ${name} = ${name}Import.default ?? ${name}Import;`,
    );
    return name;
  });
  const header = '// Generated from contracts/openapi.yaml. Do not edit.\n';
  const format = (body, parser) =>
    prettier.format(body, { parser, singleQuote: true, trailingComma: 'all' });
  return new Map([
    [
      'contracts/generated/api.d.ts',
      await format(header + astToString(await openapiTS(spec)), 'typescript'),
    ],
    [
      'src/shared/api/generated/validators.js',
      await format(
        header +
          "import formatModule from 'ajv-formats/dist/formats.js';\nconst formats = formatModule.fullFormats;\n" +
          imports.join('\n') +
          '\n' +
          code,
        'babel',
      ),
    ],
    [
      'src/shared/api/generated/validators.d.ts',
      await format(
        header +
          "import type { ValidateFunction } from 'ajv';\n" +
          Object.keys(exports)
            .map((name) => `export const ${name}: ValidateFunction;`)
            .join('\n'),
        'typescript',
      ),
    ],
    [
      'src/shared/api/generated/operations.json',
      JSON.stringify(operations, null, 2) + '\n',
    ],
  ]);
}
export async function runArtifacts(root, check) {
  const outputs = await buildArtifacts(
    await fs.readFile(path.join(root, 'contracts/openapi.yaml'), 'utf8'),
  );
  const drift = [];
  for (const [name, body] of outputs) {
    if (check) {
      const actual = await fs
        .readFile(path.join(root, name), 'utf8')
        .catch(() => '');
      if (actual !== body) drift.push(name);
    } else {
      await fs.mkdir(path.dirname(path.join(root, name)), { recursive: true });
      await fs.writeFile(path.join(root, name), body);
    }
  }
  if (drift.length)
    throw new Error(
      `Generated API drift: ${drift.join(', ')}. Run pnpm api:generate.`,
    );
  return outputs.size;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const rootFlag = process.argv.indexOf('--root');
  await runArtifacts(
    path.resolve(rootFlag >= 0 ? process.argv[rootFlag + 1] : '.'),
    process.argv.includes('--check'),
  );
  console.log(
    process.argv.includes('--check')
      ? 'API artifacts match contract.'
      : 'Generated API types, compiled validators and operation manifest.',
  );
}
