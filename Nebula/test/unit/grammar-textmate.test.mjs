import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import textmate from 'vscode-textmate';
const { Registry, parseRawGrammar } = textmate;
import oniguruma from 'vscode-oniguruma';

const require = createRequire(import.meta.url);
const grammarSource = await readFile(new URL('../../syntaxes/nebula.tmLanguage.json', import.meta.url), 'utf8');
const wasmBuffer = await readFile(require.resolve('vscode-oniguruma/release/onig.wasm'));
await oniguruma.loadWASM(wasmBuffer.buffer.slice(wasmBuffer.byteOffset, wasmBuffer.byteOffset + wasmBuffer.byteLength));
const registry = new Registry({
  onigLib: Promise.resolve({
    createOnigScanner: sources => new oniguruma.OnigScanner(sources),
    createOnigString: value => new oniguruma.OnigString(value)
  }),
  loadGrammar: async scopeName => {
    assert.equal(scopeName, 'source.nebula');
    return parseRawGrammar(grammarSource, 'nebula.tmLanguage.json');
  }
});
const grammar = await registry.loadGrammar('source.nebula');
function scopesAt(line, fragment) {
  const index = line.indexOf(fragment);
  assert.notEqual(index, -1, `Trecho não encontrado: ${fragment}`);
  const result = grammar.tokenizeLine(line);
  const token = result.tokens.find(item => item.startIndex <= index && item.endIndex > index);
  assert.ok(token, `Token não encontrado para: ${fragment}`);
  return token.scopes;
}

test('declarações, nomes, tipos e literais usam escopos distintos', () => {
  const line = 'variavel nome: i32 = verdadeiro';
  assert.ok(scopesAt(line, 'variavel').includes('storage.type.variable.nebula'));
  assert.ok(scopesAt(line, 'nome').includes('variable.other.declaration.nebula'));
  assert.ok(scopesAt(line, 'i32').includes('storage.type.primitive.nebula'));
  assert.ok(scopesAt(line, 'verdadeiro').includes('constant.language.boolean.nebula'));
});

test('palavras de controle, ownership e baixo nível são reconhecidas', () => {
  for (const word of ['se','senao','para','enquanto','combinar','caso','padrao','parar','continuar','retornar','tentar','capturar','lancar','bloco_baixo_nivel','sem_runtime']) {
    const scopes = scopesAt(`${word} valor`, word);
    assert.ok(scopes.some(scope => scope.startsWith('keyword.') || scope.startsWith('storage.modifier.')), `Palavra não colorida: ${word}`);
  }
  assert.ok(!scopesAt('fim = 1', 'fim').includes('keyword.control.nebula'), 'fim deve ser identificador comum');
  assert.ok(!scopesAt('quando = 1', 'quando').includes('keyword.control.nebula'), 'quando deve ser identificador comum');
});

test('funções, classes, estruturas, interfaces e enumerações são reconhecidas', () => {
  assert.ok(scopesAt('funcao principal() -> vazio: {', 'principal').includes('entity.name.function.nebula'));
  assert.ok(scopesAt('classe Pessoa: {', 'Pessoa').includes('entity.name.type.class.nebula'));
  assert.ok(scopesAt('estrutura Cabecalho: {', 'Cabecalho').includes('entity.name.type.structure.nebula'));
  assert.ok(scopesAt('interface Leitor: {', 'Leitor').includes('entity.name.type.interface.nebula'));
  assert.ok(scopesAt('sin Estado: {', 'Estado').includes('entity.name.type.enum.nebula'));
});

test('funções nativas e módulos são diferenciados', () => {
  assert.ok(scopesAt('exibir("Olá")', 'exibir').includes('support.function.builtin.nebula'));
  assert.ok(scopesAt('memoria.alocar()', 'memoria').includes('support.module.nebula'));
});

test('campos, argumentos nomeados, operadores e pontuação são reconhecidos', () => {
  assert.ok(scopesAt('pessoa.nome', 'nome').includes('variable.other.member.nebula'));
  assert.ok(scopesAt('Pessoa(nome = "Ana")', 'nome').includes('variable.parameter.argument.nebula'));
  assert.ok(scopesAt('x = 1', '=').includes('keyword.operator.assignment.nebula'));
  assert.ok(scopesAt('a << 2', '<<').includes('keyword.operator.bitwise.nebula'));
  assert.ok(scopesAt('a != b', '!=').includes('keyword.operator.comparison.nebula'));
  assert.ok(scopesAt('a & b', '&').includes('keyword.operator.pointer.nebula') || scopesAt('a & b', '&').includes('keyword.operator.bitwise.nebula'));
  assert.ok(scopesAt('funcao f() -> i32: {', '->').includes('keyword.operator.arrow.nebula'));
  assert.ok(scopesAt('variavel x: i32 = 1;', ';').includes('punctuation.terminator.statement.nebula'));
});

test('comentários, strings, escapes e números são reconhecidos', () => {
  assert.ok(scopesAt('// comentario', 'comentario').includes('comment.line.double-slash.nebula'));
  assert.ok(scopesAt('/* comentario */', 'comentario').includes('comment.block.nebula'));
  assert.ok(scopesAt('"texto"', 'texto').includes('string.quoted.double.nebula'));
  assert.ok(scopesAt("'A'", 'A').includes('string.quoted.single.nebula'));
  assert.ok(scopesAt('0x2A', '0x2A').includes('constant.numeric.hex.nebula'));
});
