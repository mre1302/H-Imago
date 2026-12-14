'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { serializarCuaderno, parsearCuaderno } = require('../lib/cuadernos-md');

test('Cuadernos Markdown: ida y vuelta sin alterar el contenido', () => {
  const original = {
    titulo: 'Libro de actas',
    signatura: 'AMS-1',
    fojas: [12, 2, 12, 0, '30'],
    contenido: '\nPrimera línea\n\nSegunda línea\n',
  };
  const texto = serializarCuaderno(original);
  assert.match(texto, /^<!-- H-IMAGO-CUADERNO v1/);
  assert.match(texto, /^### FOLIO 2$/m);
  assert.match(texto, /F2 · 1 │ Primera línea/);
  const leido = parsearCuaderno(texto);
  assert.equal(leido.titulo, 'Libro de actas');
  assert.equal(leido.signatura, 'AMS-1');
  assert.deepEqual(leido.fojas, [2, 12, 30]);
  assert.equal(leido.contenido, original.contenido);
  assert.equal(leido.numerada, true);
  assert.equal(leido.entidades, false);
});

test('Cuadernos Markdown: respeta el modo plano y las banderas de lectura', () => {
  const plano = serializarCuaderno({
    titulo: 'Plano',
    signatura: 'S-1',
    fojas: [2],
    numerada: false,
    entidades: true,
    contenido: 'Primera línea\nSegunda línea',
  });
  assert.doesNotMatch(plano, /### FOLIO/);
  assert.match(plano, /Primera línea\nSegunda línea/);
  const leido = parsearCuaderno(plano);
  assert.equal(leido.numerada, false);
  assert.equal(leido.entidades, true);
  assert.equal(leido.contenido, 'Primera línea\nSegunda línea');

  const numerado = serializarCuaderno({
    titulo: 'Numerado',
    fojas: [2],
    numerada: true,
    entidades: true,
    contenido: 'Primera línea\nSegunda línea',
  });
  assert.match(numerado, /^### FOLIO 2$/m);
  assert.match(numerado, /F2 · 1 │ Segunda línea/);
  assert.equal(parsearCuaderno(numerado).numerada, true);
  assert.equal(parsearCuaderno(numerado).entidades, true);

  /* La base de datos entrega 0/1, no booleanos. */
  const planoBase = serializarCuaderno({
    titulo: 'Plano de base',
    fojas: [2],
    numerada: 0,
    contenido: 'Primera línea\nSegunda línea',
  });
  assert.doesNotMatch(planoBase, /### FOLIO/);
  const numeradoBase = serializarCuaderno({
    titulo: 'Numerado de base',
    fojas: [2],
    numerada: 1,
    contenido: 'Primera línea\nSegunda línea',
  });
  assert.match(numeradoBase, /^### FOLIO 2$/m);
});

test('Cuadernos Markdown: reduce folios consecutivos sobre líneas vacías', () => {
  const contenido = 'Línea 1\n\n\n\nTexto del folio\nSiguiente';
  const texto = serializarCuaderno({
    titulo: 'Folios consecutivos',
    fojas: [3, 4, 5],
    numerada: true,
    contenido,
  });
  assert.equal((texto.match(/^### FOLIO /gm) || []).length, 1);
  assert.match(texto, /^### FOLIO 2$/m);
  assert.match(texto, /F2 · 1 │ Texto del folio/);
  assert.doesNotMatch(texto, /F3|F4/);
  assert.equal(parsearCuaderno(texto).contenido, contenido);
});

test('Cuadernos Markdown: acepta la cabecera antigua de FOJA', () => {
  const texto = '<!-- H-IMAGO-CUADERNO v1\n'
    + '{"formato":"h-imago-cuaderno","titulo":"Antiguo","fojas":[2],"numerada":true}\n'
    + '-->\n### FOJA 2\n1 │ Primera\nF2 · 1 │ Segunda';
  const leido = parsearCuaderno(texto);
  assert.equal(leido.titulo, 'Antiguo');
  assert.deepEqual(leido.fojas, [2]);
  assert.equal(leido.contenido, 'Primera\nSegunda');
});

test('Cuadernos Markdown: acepta exportaciones antiguas sin numeración', () => {
  const texto = '<!-- H-IMAGO-CUADERNO v1\n'
    + '{"formato":"h-imago-cuaderno","titulo":"T","signatura":"S","fojas":[]}\n'
    + '-->\nContenido sin numerar';
  const leido = parsearCuaderno(texto);
  assert.equal(leido.titulo, 'T');
  assert.equal(leido.signatura, 'S');
  assert.equal(leido.contenido, 'Contenido sin numerar');
});

test('Cuadernos Markdown: rechaza archivos que no creó H-IMAGO', () => {
  assert.throws(
    () => parsearCuaderno('# Un Markdown cualquiera\n\nTexto'),
    /no es un cuaderno exportado por H-IMAGO/
  );
  assert.throws(
    () => parsearCuaderno('<!-- H-IMAGO-CUADERNO v1\n{"formato":"otro"}\n-->\nTexto'),
    /no es un cuaderno exportado por H-IMAGO/
  );
  assert.throws(
    () => parsearCuaderno('<!-- H-IMAGO-CUADERNO v1\n{json roto}\n-->\nTexto'),
    /no contiene datos válidos/
  );
  assert.throws(
    () => parsearCuaderno(
      '<!-- H-IMAGO-CUADERNO v9\n{"formato":"h-imago-cuaderno"}\n-->\nTexto'
    ),
    /Versión de cuaderno no soportada/
  );
});
