import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const grammar = JSON.parse(readFileSync(new URL('../../syntaxes/nebula.tmLanguage.json', import.meta.url), 'utf8'));
const manifest = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));

function collectPatterns(value, result = []) {
  if (!value || typeof value !== 'object') return result;
  if (Array.isArray(value)) { for (const item of value) collectPatterns(item, result); return result; }
  for (const key of ['match', 'begin', 'end']) if (typeof value[key] === 'string') result.push({ kind: key, value: value[key] });
  for (const child of Object.values(value)) collectPatterns(child, result);
  return result;
}

test('a gramática registra as categorias da linguagem Nebula', () => {
  assert.equal(grammar.scopeName, 'source.nebula');
  for (const section of ['comments','strings','numbers','constants','declarations','keywords','modifiers','builtins','types','typeAnnotations','functionCalls','namedArguments','operators','punctuation','identifiers']) {
    assert.ok(grammar.repository[section], `Seção ausente: ${section}`);
  }
});

test('as expressões TextMate são válidas e não vazias', () => {
  const patterns = collectPatterns(grammar);
  assert.ok(patterns.length >= 35);
  assert.ok(patterns.every(pattern => pattern.value.length > 0));
});

test('palavras reservadas da Fase 1 e Fase 2 estão cobertas', () => {
  const source = grammar.repository.keywords.patterns.map(pattern => pattern.match).join('|') + grammar.repository.modifiers.patterns.map(pattern => pattern.match).join('|');
  const words = [
    'variavel','var','constante','const','global','publico','pub','privado','priv',
    'modulo','importar','estrutura','interface','implementar','novo','proprio','uniao',
    'apelido_tipo','bit','byte','volatil','interrupcao','sem_runtime','bloco_baixo_nivel',
    'sinonimo','sin','funcao','se','senao','enquanto','para','em','parar','pare',
    'continuar','continue','continua','prossiga','combinar','caso','padrao','retornar',
    'retorne','volte','voltar','tentar','capturar','lancar','e','ou','nao','exibir',
    'mostrar','escrever','emitir','saida','leitura','escrita','argumentos_cli'
  ];
  for (const word of words) assert.ok(source.includes(word), `Palavra reservada ausente: ${word}`);
  assert.ok(!source.includes('quando'), 'Aliases que não existem no Lexer não devem ser reservados');
  assert.ok(!source.includes('fim'), 'fim não é palavra reservada');
});

test('tipos primitivos e listas tipadas atuais estão cobertos', () => {
  const types = grammar.repository.types.patterns.map(pattern => pattern.match).join('|');
  for (const word of ['i8','i16','i32','i64','u8','u16','u32','u64','d32','d64','booleano','caractere','car','texto','vazio','ponteiro','lista_']) {
    assert.ok(types.includes(word), `Tipo ausente: ${word}`);
  }
});

test('funções nativas atuais recebem escopo de função', () => {
  const builtins = grammar.repository.builtins.patterns[0].match;
  for (const word of ['exibir','mostrar','escrever','argumentos_cli','alocar','realocar','liberar','tamanho_de','alinhar','emprestar','emprestar_mutavel','mover','clonar','destrutor','propagar','converter_erro']) {
    assert.ok(builtins.includes(word), `Função nativa ausente: ${word}`);
  }
});

test('operadores aritméticos, relacionais, lógicos, bitwise e ponteiros estão separados', () => {
  const operators = grammar.repository.operators.patterns;
  for (const name of ['keyword.operator.assignment.nebula','keyword.operator.comparison.nebula','keyword.operator.bitwise.nebula','keyword.operator.logical.nebula','keyword.operator.pointer.nebula']) {
    assert.ok(operators.some(pattern => pattern.name === name), `Categoria ausente: ${name}`);
  }
  const punctuation = grammar.repository.punctuation.patterns;
  assert.ok(punctuation.some(pattern => pattern.match.includes('{')));
  assert.ok(punctuation.some(pattern => pattern.match.includes('[')));
  assert.ok(punctuation.some(pattern => pattern.match.includes('(')));
  assert.ok(!punctuation.some(pattern => pattern.match.includes('<')));
  assert.ok(!punctuation.some(pattern => pattern.match.includes('>')));
});

test('os três temas continuam registrados e cobrem os escopos principais', () => {
  assert.equal(manifest.contributes.themes.length, 3);
  const categories = ['keyword.control.nebula','storage.type.function.nebula','entity.name.function.call.nebula','constant.numeric.decimal.nebula','storage.type.primitive.nebula','variable.other.nebula','string.quoted.double.nebula'];
  for (const theme of manifest.contributes.themes) {
    const data = JSON.parse(readFileSync(new URL('../../' + theme.path.replace(/^\.\//, ''), import.meta.url), 'utf8'));
    const entries = data.tokenColors.flatMap(token => Array.isArray(token.scope) ? token.scope : [token.scope]);
    for (const category of categories) assert.ok(entries.includes(category), `Escopo ${category} ausente no tema ${theme.label}`);
  }
});
