import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('manifesto registra linguagem, publisher e recursos', () => {
  assert.equal(manifest.contributes.languages[0].extensions[0], '.nml');
  assert.equal(manifest.publisher, 'KorczakTechnologiesBR');
  assert.ok(fs.existsSync(path.join(root, manifest.contributes.grammars[0].path)));
  assert.ok(fs.existsSync(path.join(root, manifest.contributes.snippets[0].path)));
});

test('gramática e snippets são JSON válidos', () => {
  const grammar = JSON.parse(fs.readFileSync(path.join(root, manifest.contributes.grammars[0].path), 'utf8'));
  const snippets = JSON.parse(fs.readFileSync(path.join(root, manifest.contributes.snippets[0].path), 'utf8'));
  assert.ok(grammar.repository);
  assert.ok(Object.keys(snippets).length >= 5);
});

test('runtime JavaScript passa na verificação sintática do Node', () => {
  execFileSync(process.execPath, ['--check', path.join(root, 'src/extension.js')]);
});
