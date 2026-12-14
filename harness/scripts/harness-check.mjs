import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { compareSkills, filesUnder } from './sync-skills.mjs';

export function checkHarness(root) {
  const errors = [],
    read = (name) =>
      fs.existsSync(path.join(root, name))
        ? fs.readFileSync(path.join(root, name), 'utf8')
        : '';
  const required = [
    'AGENTS.md',
    'CLAUDE.md',
    'docs/index.md',
    'docs/engineering/standards.md',
    'docs/engineering/api-standards.md',
    'contracts/openapi.yaml',
    'contracts/generated/api.d.ts',
    'harness/workflows/api-development.md',
    'harness/templates/api-change.md',
    'harness/workflows/development.md',
    'harness/state/active-task.md',
    'harness/state/project-status.md',
    'harness/state/handoff.md',
    'harness/state/issues.md',
    ...[
      'requirement',
      'spec',
      'technical-plan',
      'tasks',
      'acceptance',
      'verification',
      'handoff',
    ].map((n) => `harness/templates/${n}.md`),
  ];
  for (const name of required)
    if (!read(name).trim()) errors.push(`HC-001/009: missing or empty ${name}`);
  if (!/^@AGENTS\.md\s*$/m.test(read('CLAUDE.md')))
    errors.push('HC-002: CLAUDE.md must import @AGENTS.md');
  const pkg = JSON.parse(read('package.json') || '{}');
  for (const file of [
    'AGENTS.md',
    'HARNESS.md',
    'harness/workflows/development.md',
  ]) {
    const body = read(file);
    for (const match of body.matchAll(/\bpnpm ([a-z][a-z0-9:-]*)/g))
      if (!['install', 'exec'].includes(match[1]) && !pkg.scripts?.[match[1]])
        errors.push(
          `HC-007: ${file} references unavailable command ${match[1]}`,
        );
  }
  const docs = [
    'README.md',
    'AGENTS.md',
    'CLAUDE.md',
    'HARNESS.md',
    ...['docs', 'specs', 'harness'].flatMap((dir) =>
      filesUnder(path.join(root, dir))
        .filter((f) => f.endsWith('.md'))
        .map((f) => `${dir}/${f}`),
    ),
  ];
  for (const file of docs) {
    const body = read(file).replace(/```[^\n]*\n[\s\S]*?```/g, '');
    for (const match of body.matchAll(/\]\(([^)]+)\)/g)) {
      const target = match[1].split('#')[0];
      if (!target || /^(https?:|mailto:)/.test(target)) continue;
      if (!fs.existsSync(path.resolve(root, path.dirname(file), target)))
        errors.push(`HC-003/006: broken link ${file} -> ${target}`);
    }
  }
  const requiredSkills = [
    'prepare-task',
    'verify-delivery',
    'design-api-contract',
    'create-crud-feature',
    'create-spec',
    'write-tests',
    'review-code',
  ];
  const discoveredSkills = filesUnder(path.join(root, 'harness/skills'))
    .filter((file) => file.endsWith('/SKILL.md'))
    .map((file) => file.split('/')[0]);
  for (const name of new Set([...requiredSkills, ...discoveredSkills])) {
    const file = `harness/skills/${name}/SKILL.md`,
      body = read(file);
    try {
      const front = body.match(/^---\n([\s\S]*?)\n---/);
      const data = front && parse(front[1]);
      if (
        !data ||
        data.name !== name ||
        typeof data.description !== 'string' ||
        !data.description.trim()
      )
        throw new Error('invalid name/description');
    } catch {
      errors.push(`HC-004: invalid frontmatter ${file}`);
    }
  }
  const allowedStates = new Set([
    'BACKLOG',
    'READY',
    'IN_PROGRESS',
    'VERIFYING',
    'IN_REVIEW',
    'DONE',
    'BLOCKED',
  ]);
  for (const relative of filesUnder(path.join(root, 'specs')).filter((file) =>
    file.endsWith('/tasks.md'),
  )) {
    let statusColumn = -1;
    for (const line of read(`specs/${relative}`).split('\n')) {
      if (!line.trim().startsWith('|')) {
        statusColumn = -1;
        continue;
      }
      const cells = line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim());
      const header = cells.findIndex(
        (cell) => cell === '状态' || cell.toLowerCase() === 'status',
      );
      if (header >= 0) {
        statusColumn = header;
        continue;
      }
      if (statusColumn < 0 || cells.every((cell) => /^:?-+:?$/.test(cell)))
        continue;
      if (!allowedStates.has(cells[statusColumn]))
        errors.push(
          `HC-008: invalid task status specs/${relative}: ${cells[statusColumn]}`,
        );
    }
  }
  errors.push(...compareSkills(root));
  const task = read('harness/state/active-task.md');
  const active = task.match(/specs\/SPEC-[a-zA-Z0-9-]+/);
  if (!active || !fs.existsSync(path.join(root, active[0], 'tasks.md')))
    errors.push('HC-008: active specification/tasks missing');
  const banned = [
    '.env',
    '.env.local',
    '.claude/settings.local.json',
    '.codex/auth.json',
    '.codex/sessions',
  ];
  for (const name of banned)
    if (fs.existsSync(path.join(root, name)))
      errors.push(
        `HC-010: local sensitive asset ${name}; keep it outside the shareable project baseline`,
      );
  return errors;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const errors = checkHarness(path.resolve(process.argv[2] ?? '.'));
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  } else
    console.log(
      'Harness consistency HC-001—010 passed (basic policy check, not secret scanning).',
    );
}
