'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { extraerTokensEntidades } = require('../lib/tokens-entidades');

test('Tokens de entidad: persona con apellidos y nombres', () => {
  const { tokens, invalidos } = extraerTokensEntidades(
    'El lunes pasado, [[PE:Novoa, José]] pagó 500 pesos a [[PE:Puga, Mariana]].'
  );
  assert.equal(invalidos.length, 0);
  assert.equal(tokens.length, 2);
  assert.deepEqual(
    tokens.map((token) => [token.tipo, token.apellidos, token.nombre]),
    [
      ['persona', 'Novoa', 'José'],
      ['persona', 'Puga', 'Mariana'],
    ]
  );
});

test('Tokens de entidad: institución, lugar y patrimonio', () => {
  const { tokens, invalidos } = extraerTokensEntidades(
    'En [[LU:Cádiz]] se fundó el [[IN:Consulado de comercio]], '
    + 'a partir de las haciendas [[PA:San Javier]] y [[PA:La Rosa]].'
  );
  assert.equal(invalidos.length, 0);
  assert.deepEqual(
    tokens.map((token) => [token.tipo, token.nombre]),
    [
      ['lugar', 'Cádiz'],
      ['institucion', 'Consulado de comercio'],
      ['patrimonio', 'San Javier'],
      ['patrimonio', 'La Rosa'],
    ]
  );
});

test('Tokens de entidad: deduplica sin distinguir mayúsculas ni tildes', () => {
  const { tokens } = extraerTokensEntidades(
    '[[PE:Novoa, José]] y [[PE:novoa, jose]]; [[LU:Cadiz]] y [[LU:Cádiz]].'
  );
  assert.equal(tokens.length, 2);
  assert.equal(tokens[0].apellidos, 'Novoa');
  assert.equal(tokens[1].nombre, 'Cadiz');
});

test('Tokens de entidad: acepta persona sin coma y descarta tokens ajenos', () => {
  const { tokens, invalidos } = extraerTokensEntidades(
    '[[PE:Novoa]] [[XX:Ignorado]] [[IN:]] texto normal'
  );
  assert.equal(invalidos.length, 0);
  assert.deepEqual(tokens, [{
    tipo: 'persona',
    etiqueta: 'PE',
    apellidos: '',
    nombre: 'Novoa',
    bruto: '[[PE:Novoa]]',
    posicion: 0,
  }]);
});

test('Tokens de entidad: conserva posiciones y normaliza espacios', () => {
  const { tokens } = extraerTokensEntidades('Antes [[IN:  Consulado   de comercio ]] después');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0].nombre, 'Consulado de comercio');
  assert.equal(tokens[0].posicion, 6);
});

test('Tokens de entidad: puede conservar todas las apariciones para lectura', () => {
  const texto = '[[LU:Cádiz]] y de nuevo [[LU:Cádiz]]';
  assert.equal(extraerTokensEntidades(texto).tokens.length, 1);
  const { tokens } = extraerTokensEntidades(texto, { deduplicar: false });
  assert.equal(tokens.length, 2);
  assert.deepEqual(tokens.map((token) => token.posicion), [0, 24]);
});
