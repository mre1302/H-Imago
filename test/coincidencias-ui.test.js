'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

function cargarCoincidencias({ coincidencias = [], entidades = {} } = {}) {
  const dom = new JSDOM(`<!doctype html><html><body>
    <nav id="menu">
      <button class="item-menu" data-seccion="coincidencias" type="button">
        <span class="cuenta" data-cuenta="coincidencias"></span>
      </button>
    </nav>
    <div id="contenido"></div>
    <div id="capa-modales"></div>
    <div id="avisos"></div>
  </body></html>`, { runScripts: 'dangerously', url: 'http://localhost/' });
  const { window } = dom;
  const ok = (datos) => Promise.resolve({ ok: true, datos });
  window.api = {
    coincidenciaListar: async () => ok(coincidencias),
    entidadListarResumen: async (tipo) => ok(entidades[tipo] || []),
  };
  const navegaciones = [];
  window.navegarARegistro = (tipo, id) => { navegaciones.push([tipo, id]); };
  const raiz = path.join(__dirname, '..', 'src', 'js');
  for (const archivo of ['comun.js', 'modulos/coincidencias.js']) {
    const script = window.document.createElement('script');
    script.textContent = fs.readFileSync(path.join(raiz, archivo), 'utf8');
    window.document.head.appendChild(script);
  }
  return { window, navegaciones };
}

test('UI de coincidencias: agrupa por tipo y ordena alfabéticamente', async () => {
  const { window, navegaciones } = cargarCoincidencias({
    coincidencias: [
      {
        id: 1,
        tipo: 'persona',
        entidad_a: 1,
        entidad_b: 2,
        notas: 'Mismos apellidos',
        fecha_creacion: '2026-01-02 10:30:00',
      },
      {
        id: 2,
        tipo: 'persona',
        entidad_a: 3,
        entidad_b: 1,
        notas: '',
        fecha_creacion: '2026-01-03 11:00:00',
      },
      {
        id: 3,
        tipo: 'institucion',
        entidad_a: 2,
        entidad_b: 1,
        notas: 'Posible sede compartida',
        fecha_creacion: '2026-01-04 12:00:00',
      },
    ],
    entidades: {
      persona: [
        { id: 1, identificador: 'PE00001', nombre: 'Ana', apellidos: 'Pérez' },
        { id: 2, identificador: 'PE00002', nombre: 'Beatriz', apellidos: 'Álvarez' },
        { id: 3, identificador: 'PE00003', nombre: 'Carla', apellidos: 'Ruiz' },
      ],
      institucion: [
        { id: 1, identificador: 'IN00001', nombre: 'Cabildo' },
        { id: 2, identificador: 'IN00002', nombre: 'Consejo' },
      ],
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.coincidencias.montar(cont, { id: 1, nombre: 'Proyecto' });

  const grupos = [...cont.querySelectorAll('.coincidencias-grupo')];
  assert.deepEqual(
    grupos.map((grupo) => grupo.querySelector('.coincidencias-grupo-titulo').textContent),
    ['Personas', 'Instituciones']
  );

  const personas = [...grupos[0].querySelectorAll('.coincidencia-caso')];
  assert.equal(personas.length, 2);
  assert.match(personas[0].textContent, /Ana Pérez/);
  assert.match(personas[0].textContent, /Beatriz Álvarez/);
  assert.match(personas[0].textContent, /Mismos apellidos/);
  assert.match(personas[1].textContent, /Carla Ruiz/);
  assert.match(personas[1].textContent, /PE00003 · PE00001/);

  const instituciones = [...grupos[1].querySelectorAll('.coincidencia-caso')];
  assert.equal(instituciones.length, 1);
  assert.match(instituciones[0].textContent, /Consejo/);
  assert.match(instituciones[0].textContent, /Cabildo/);
  assert.match(instituciones[0].textContent, /Posible sede compartida/);

  assert.equal(
    window.document.querySelector('[data-cuenta="coincidencias"]').textContent,
    '3'
  );

  personas[0].querySelector('.coincidencia-entidad').click();
  assert.deepEqual(navegaciones, [['persona', 1]]);
  window.MODULOS.coincidencias.desmontar();
});

test('UI de coincidencias: muestra un estado vacío y limpia el contador', async () => {
  const { window } = cargarCoincidencias({ coincidencias: [] });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.coincidencias.montar(cont, { id: 1, nombre: 'Proyecto' });

  assert.equal(cont.querySelectorAll('.coincidencias-grupo').length, 0);
  assert.match(cont.textContent, /No hay coincidencias registradas en las fichas/);
  assert.equal(
    window.document.querySelector('[data-cuenta="coincidencias"]').textContent,
    ''
  );
  window.MODULOS.coincidencias.desmontar();
});
