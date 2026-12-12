import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkArchitecture } from '../architecture-check.mjs';

function fixture(files, run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'saas-architecture-'));
  try {
    fs.writeFileSync(
      path.join(root, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          moduleResolution: 'bundler',
          baseUrl: '.',
          paths: { '@/*': ['src/*'] },
        },
      }),
    );
    for (const [name, body] of Object.entries(files)) {
      const file = path.join(root, 'src', name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, body);
    }
    run(checkArchitecture(root));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}
test('permits app public feature entry and feature shared imports', () =>
  fixture(
    {
      'app/a.ts': "export * from '@/features/customers';",
      'features/customers/index.ts': "export * from '../../shared/a';",
      'shared/a.ts': 'export const a = 1;',
    },
    (errors) => assert.deepEqual(errors, []),
  ));
for (const [title, files, rule] of [
  [
    'relative reverse dependency',
    {
      'shared/a.ts': "export * from '../features/customers';",
      'features/customers/index.ts': 'export const c = 1;',
    },
    'ARCH-001',
  ],
  [
    'alias cross feature dependency',
    {
      'features/customers/a.ts': "export * from '@/features/plans';",
      'features/plans/index.ts': 'export const p = 1;',
    },
    'ARCH-003',
  ],
  [
    'app private import',
    {
      'app/a.ts': "import('../features/plans/private');",
      'features/plans/private.ts': 'export const p = 1;',
    },
    'FEATURE-PUBLIC-ENTRY',
  ],
  [
    'cycle via reexports',
    {
      'shared/a.ts': "export * from './b';",
      'shared/b.ts': "export * from './a';",
    },
    'ARCH-005',
  ],
  [
    'model imports react',
    { 'features/customers/model/a.ts': "import { useState } from 'react';" },
    'ARCH-010',
  ],
  [
    'feature reaches app',
    {
      'features/customers/a.ts': "export * from '../../app/a';",
      'app/a.ts': 'export const a = 1;',
    },
    'ARCH-002',
  ],
  [
    'business imports mock',
    {
      'shared/a.ts': "export * from '../mocks/a';",
      'mocks/a.ts': 'export const a = 1;',
    },
    'ARCH-008',
  ],
])
  test(`rejects ${title}`, () =>
    fixture(files, (errors) =>
      assert.ok(
        errors.some((e) => e.includes(rule)),
        errors.join('\n'),
      ),
    ));
