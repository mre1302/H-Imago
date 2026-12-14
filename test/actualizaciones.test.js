'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { compararVersiones, analizarVersion } = require('../lib/actualizaciones');

test('Actualizaciones: compara versiones estables y experimentales', () => {
  assert.equal(compararVersiones('0.0.30', '0.0.29'), 1);
  assert.equal(compararVersiones('v0.0.30', '0.0.30'), 0);
  assert.equal(compararVersiones('0.0.30-p', '0.0.30-o'), 1);
  assert.equal(compararVersiones('0.0.30', '0.0.30-p'), 1);
  assert.equal(compararVersiones('0.0.30-p', '0.0.30'), -1);
  assert.equal(compararVersiones('0.0.31-x', '0.0.30'), 1);
  assert.equal(compararVersiones('sin-version', '0.0.30'), 0);
});

test('Actualizaciones: analiza la parte numérica y el sufijo', () => {
  assert.deepEqual(analizarVersion('v0.0.30-p'), { base: [0, 0, 30], pre: ['p'] });
  assert.deepEqual(analizarVersion('0.0.30'), { base: [0, 0, 30], pre: [] });
  assert.equal(analizarVersion('0.0'), null);
});
