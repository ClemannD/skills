#!/usr/bin/env node
// Claude Code loads `.md` rules from `.claude/rules/` and ignores Cursor's `.mdc` files, even through
// a symlink. This generates the Claude copies from `.agents/rules/*.mdc`.
//
//   node sync-claude-rules.mjs [project]           write the Claude copies
//   node sync-claude-rules.mjs [project] --check   fail if they are out of date

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const project = args.find((arg) => !arg.startsWith('--')) ?? '.';
const sourceDir = path.join(project, '.agents/rules');
const targetDir = path.join(project, '.claude/rules');
const GENERATED = '<!-- Generated from .agents/rules/';

function toClaudeRule(fileName, text) {
  const [, frontmatter, body] =
    text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  if (frontmatter === undefined)
    throw new Error(`${fileName} has no frontmatter`);

  const alwaysApply = /^alwaysApply:\s*true\s*$/m.test(frontmatter);
  const globs =
    frontmatter.match(/^globs:\s*(.+)$/m)?.[1].replace(/^["']|["']$/g, '') ??
    '';
  const paths = globs
    .split(',')
    .map((glob) => glob.trim())
    .filter(Boolean);
  // Cursor picks a rule with neither setting by its description. Claude has no such mode, so load it.
  const scope =
    alwaysApply || paths.length === 0
      ? ''
      : `---\npaths:\n${paths.map((glob) => `  - '${glob}'\n`).join('')}---\n\n`;
  const note = `${GENERATED}${fileName} by sync-claude-rules.mjs. Edit that file instead. -->\n\n`;
  return scope + note + body.trimStart().replaceAll('.mdc', '.md');
}

const expected = new Map(
  readdirSync(sourceDir)
    .filter((name) => name.endsWith('.mdc'))
    .map((name) => [
      name.replace(/\.mdc$/, '.md'),
      toClaudeRule(name, readFileSync(path.join(sourceDir, name), 'utf8')),
    ]),
);

const read = (name) => readFileSync(path.join(targetDir, name), 'utf8');
const existing = existsSync(targetDir)
  ? readdirSync(targetDir).filter((name) => name.endsWith('.md'))
  : [];
const stale = [...expected.keys()].filter(
  (name) => !existing.includes(name) || read(name) !== expected.get(name),
);
const orphaned = existing.filter(
  (name) => !expected.has(name) && read(name).includes(GENERATED),
);

if (checkOnly) {
  if (stale.length + orphaned.length > 0) {
    console.error(
      `Out of date in .claude/rules: ${[...stale, ...orphaned].join(', ')}`,
    );
    console.error(
      'Edit the rule in .agents/rules, then run this script without --check.',
    );
    process.exit(1);
  }
} else {
  mkdirSync(targetDir, { recursive: true });
  for (const name of stale)
    writeFileSync(path.join(targetDir, name), expected.get(name));
  for (const name of orphaned) rmSync(path.join(targetDir, name));
  console.log(
    `Updated ${stale.length}, removed ${orphaned.length} in .claude/rules`,
  );
}
