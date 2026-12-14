import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkHarness } from '../harness-check.mjs';
import { compareSkills, syncSkills } from '../sync-skills.mjs';

test('current repository is a valid positive harness fixture', () =>
  assert.deepEqual(checkHarness(process.cwd()), []));
test('rejects missing references, invalid frontmatter, broken commands and stale adapters', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'saas-harness-'));
  try {
    for (const dir of ['harness', 'docs', 'specs', 'src', 'public', 'tests'])
      fs.cpSync(path.join(process.cwd(), dir), path.join(root, dir), {
        recursive: true,
      });
    for (const name of [
      'README.md',
      'AGENTS.md',
      'CLAUDE.md',
      'HARNESS.md',
      'CHANGELOG.md',
      'package.json',
      '.nvmrc',
      '.env.example',
      'playwright.config.ts',
    ])
      fs.copyFileSync(name, path.join(root, name));
    // References outside the fixture are included so this starts from a valid baseline.
    fs.cpSync('.github', path.join(root, '.github'), { recursive: true });
    fs.cpSync('ref', path.join(root, 'ref'), { recursive: true });
    fs.cpSync('contracts', path.join(root, 'contracts'), { recursive: true });
    syncSkills(root);
    assert.deepEqual(checkHarness(root), []);
    const skill = path.join(root, 'harness/skills/prepare-task/SKILL.md');
    fs.writeFileSync(skill, '---\nname: wrong\ndescription: []\n---\n');
    fs.appendFileSync(
      path.join(root, 'AGENTS.md'),
      '\n[Broken](missing.md)\npnpm missing:command\n',
    );
    fs.writeFileSync(
      path.join(root, 'harness/state/active-task.md'),
      'no specification',
    );
    fs.writeFileSync(path.join(root, '.claude/settings.local.json'), '{}');
    fs.mkdirSync(path.join(root, 'harness/skills/extra'), { recursive: true });
    fs.writeFileSync(
      path.join(root, 'harness/skills/extra/SKILL.md'),
      '---\nname: mismatched\ndescription: Extra test skill\n---\n',
    );
    fs.appendFileSync(
      path.join(root, 'specs/SPEC-000B-crud-patterns/tasks.md'),
      '\n| ID | 状态 |\n|---|---|\n| BAD-001 | SUCCESSISH |\n',
    );
    const errors = checkHarness(root);
    for (const id of [
      'HC-003',
      'HC-004',
      'HC-005',
      'HC-007',
      'HC-008',
      'HC-010',
    ])
      assert.ok(
        errors.some((e) => e.includes(id)),
        id,
      );
    assert.ok(errors.some((error) => error.includes('extra/SKILL.md')));
    assert.ok(errors.some((error) => error.includes('SUCCESSISH')));
    assert.ok(compareSkills(root).length);
    syncSkills(root);
    assert.deepEqual(compareSkills(root), []);
    fs.writeFileSync(path.join(root, '.agents/skills/stale.md'), 'stale');
    assert.ok(compareSkills(root).length);
    syncSkills(root);
    assert.deepEqual(compareSkills(root), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
