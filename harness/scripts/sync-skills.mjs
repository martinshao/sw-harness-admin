import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function filesUnder(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? filesUnder(path.join(dir, e.name)).map((p) => path.join(e.name, p))
        : e.name === '.gitkeep'
          ? []
          : [e.name],
    )
    .sort();
}
export function compareSkills(root) {
  const source = path.join(root, 'harness/skills');
  const names = filesUnder(source);
  if (!names.length) return ['HC-005: skill source is empty'];
  const errors = [];
  for (const target of ['.claude/skills', '.agents/skills']) {
    const dir = path.join(root, target),
      actual = filesUnder(dir);
    if (JSON.stringify(names) !== JSON.stringify(actual))
      errors.push(`HC-005: file set mismatch in ${target}`);
    for (const name of names)
      if (
        !fs.existsSync(path.join(dir, name)) ||
        !fs
          .readFileSync(path.join(source, name))
          .equals(fs.readFileSync(path.join(dir, name)))
      )
        errors.push(`HC-005: content mismatch ${target}/${name}`);
  }
  return errors;
}
export function syncSkills(root) {
  const source = path.join(root, 'harness/skills');
  const names = filesUnder(source);
  if (!names.some((n) => n.endsWith('SKILL.md')))
    throw new Error('Refusing to sync empty skill source');
  for (const target of ['.claude/skills', '.agents/skills']) {
    const dir = path.join(root, target);
    fs.mkdirSync(dir, { recursive: true });
    for (const old of filesUnder(dir))
      if (!names.includes(old)) fs.unlinkSync(path.join(dir, old));
    for (const name of names) {
      fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
      fs.copyFileSync(path.join(source, name), path.join(dir, name));
    }
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  syncSkills(path.resolve(process.argv[2] ?? '.'));
  console.log('Synchronized shared skills and references to both adapters.');
}
