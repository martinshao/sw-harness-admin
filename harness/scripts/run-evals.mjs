import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { createHash } from 'node:crypto';
// Run the real pagination module in an isolated copy; never patch the delivery source.
const output = path.resolve('test-results/harness-evals');
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(
  path.join(output, 'report.json'),
  JSON.stringify({ status: 'running', date: new Date().toISOString() }) + '\n',
);
const root = fs.mkdtempSync(path.join(output, 'pagination-'));
const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2023,
      module: ts.ModuleKind.ESNext,
    },
  }).outputText;
const rawSource = fs.readFileSync(
  'src/features/customers/model/url-query.ts',
  'utf8',
);
const input = rawSource.replace("'@/shared/api/query'", "'./query.js'");
const query = fs
  .readFileSync('src/shared/api/query.ts', 'utf8')
  .replace("'./api-error'", "'./api-error.js'");
fs.writeFileSync(path.join(root, 'query.js'), compile(query));
fs.writeFileSync(
  path.join(root, 'api-error.js'),
  compile(fs.readFileSync('src/shared/api/api-error.ts', 'utf8')),
);
const source = compile(input);
fs.writeFileSync(path.join(root, 'url.js'), source);
fs.writeFileSync(
  path.join(root, 'pagination.test.mjs'),
  `import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lastCustomerPage,readCustomerQuery,writeCustomerQuery} from './url.js';
test('last-page after delete recovers from two pages to one',()=>assert.equal(lastCustomerPage(20,20),1));
test('empty collection never has page zero',()=>assert.equal(lastCustomerPage(0,20),1));
test('remaining partial page is retained',()=>assert.equal(lastCustomerPage(21,20),2));
test('correction keeps committed filters and sorting',()=>{const q=readCustomerQuery(new URLSearchParams('status=INACTIVE&page=2&pageSize=20&sortOrder=asc'));q.page=lastCustomerPage(20,q.pageSize);assert.equal(writeCustomerQuery(q).toString(),'status=INACTIVE&sortOrder=asc');});
`,
);
const results = [];
let passed = false;
function run(name, expected) {
  const result = spawnSync(
    process.execPath,
    ['--test', 'pagination.test.mjs'],
    { cwd: root, encoding: 'utf8', timeout: 30000 },
  );
  const log = (result.stdout ?? '') + (result.stderr ?? '');
  fs.writeFileSync(path.join(output, `${name}.log`), log);
  results.push({
    name,
    expected,
    exitCode: result.status,
    signal: result.signal,
    log: `${name}.log`,
  });
  assert.equal(result.status, expected, log);
}
try {
  run('baseline', 0);
  const mutated = source.replace(
    'Math.ceil(total / pageSize)',
    'Math.ceil((total + 1) / pageSize)',
  );
  assert.notEqual(
    mutated,
    source,
    'Source changed: injection target no longer matches',
  );
  fs.writeFileSync(path.join(root, 'url.js'), mutated);
  run('injected-stale-total', 1);
  fs.writeFileSync(path.join(root, 'url.js'), source);
  run('restored', 0);
  passed = true;
  console.log(
    'Pagination evaluation passed: baseline 0, injected defect 1, restored 0. Evidence: test-results/harness-evals/report.json',
  );
} finally {
  fs.writeFileSync(
    path.join(output, 'report.json'),
    JSON.stringify(
      {
        date: new Date().toISOString(),
        status: passed ? 'passed' : 'failed',
        scope:
          'isolated actual customer pagination module; no production injection',
        sourceSha256: createHash('sha256').update(rawSource).digest('hex'),
        results,
      },
      null,
      2,
    ) + '\n',
  );
  fs.rmSync(root, { recursive: true, force: true });
}
