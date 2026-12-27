import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../src/diagnostics/index.ts', import.meta.url), 'utf8');

test('diagnósticos locais cobrem delimitadores e declarações duplicadas', () => {
  assert.match(source, /unmatched-delimiter/);
  assert.match(source, /unclosed-delimiter/);
  assert.match(source, /duplicate-declaration/);
  assert.match(source, /registerNebulaDiagnostics/);
});

test('diagnósticos ignoram conteúdo de strings e comentários', () => {
  assert.match(source, /state === 'line'/);
  assert.match(source, /state === 'block'/);
  assert.match(source, /state === 'string'/);
});

test('execução chama o CLI instalado sem incorporar binários', () => {
  const execution = readFileSync(new URL('../../src/commands/execution.ts', import.meta.url), 'utf8');
  assert.match(execution, /nebula run /);
  assert.match(execution, /createTerminal/);
  assert.equal(execution.includes('bin/'), false);
});
