'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

function cargarEntidades(overrides = {}) {
  const dom = new JSDOM(`<!doctype html><html><body>
    <div id="contenido"></div><div id="capa-modales"></div><div id="avisos"></div>
    <div id="zona-impresion"></div>
  </body></html>`, { runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true });
  const { window } = dom;
  const datos = {
    persona: [{ id: 1, identificador: 'PE00001', nombre: 'Ana', apellidos: 'Pérez', alias: '', genero: 'Femenino', anio_nacimiento: 1500, anio_defuncion: 1560, lugar_nacimiento: 'Sevilla', tratamiento: '', ocupacion: 'Escribana', notas: 'Nota', institucion_id: 1, fecha_exacta_nacimiento: '', fecha_exacta_nacimiento_meta: '', fecha_exacta_defuncion: '', fecha_exacta_defuncion_meta: '', lugar_defuncion: '' },
      { id: 2, identificador: 'PE00002', nombre: 'Bernardo', apellidos: 'Gil', alias: '', genero: 'Masculino', anio_nacimiento: 1490, anio_defuncion: 1550, lugar_nacimiento: 'Sevilla', tratamiento: '', ocupacion: '', notas: '', institucion_id: '', fecha_exacta_nacimiento: '', fecha_exacta_nacimiento_meta: '', fecha_exacta_defuncion: '', fecha_exacta_defuncion_meta: '', lugar_defuncion: '' }],
    institucion: [
      { id: 1, identificador: 'IN00001', nombre: 'Cabildo' },
      { id: 2, identificador: 'IN00002', nombre: 'Consejo' },
    ],
    lugar: [{ id: 1, identificador: 'LU00001', nombre: 'Sevilla' }],
    patrimonio: [{ id: 1, identificador: 'PA00001', nombre: 'Casa' }],
    fuente: [{ id: 1, titulo: 'Fuente' }],
  };
  const ok = (valor) => Promise.resolve({ ok: true, datos: valor });
  window.api = {
    entidadListarResumen: async (tipo) => ok(datos[tipo] || []),
    entidadListar: async (tipo) => ok(datos[tipo] || []),
    entidadObtener: async (tipo, id) => ok((datos[tipo] || []).find((x) => x.id === id)),
    entidadCrear: async (tipo, p, d) => ok({ id: 99, identificador: 'X', ...d }),
    entidadActualizar: async (tipo, id, d) => ok({ ...(datos[tipo] || []).find((x) => x.id === id), ...d, id }),
    entidadEliminar: async () => ok(true),
    entidadFusionar: async () => ok({ id: 1 }),
    relacionListarDeEntidad: async () => ok([]),
    relacionCrear: async () => ok(1),
    relacionActualizar: async () => ok(true),
    relacionEliminar: async () => ok(true),
    coincidenciaListar: async () => ok([]),
    coincidenciaCrear: async () => ok(1),
    coincidenciaEliminar: async () => ok(true),
    cuadernoListar: async () => ok([]),
    cuadernoObtener: async (id) => ok({ id, contenido: '', fojas: [] }),
    cuadernoCrear: async () => ok({ id: 1, fojas: [] }),
    cuadernoActualizar: async () => ok(true),
    cuadernoCrearEntidades: async () => ok({
      creadas: { persona: 0, institucion: 0, lugar: 0, patrimonio: 0 },
      existentes: { persona: 0, institucion: 0, lugar: 0, patrimonio: 0 },
      total: 0,
      invalidos: 0,
    }),
    cuadernoEliminar: async () => ok(true),
    cuadernoExportar: async () => ok({ cancelado: true }),
    cuadernoImportar: async () => ok({ cancelado: true }),
    bloqueListar: async () => ok([]),
    bloqueObtener: async (id) => ok({ id, datos: {} }),
    bloqueCrear: async () => ok({ id: 1 }),
    bloqueActualizar: async () => ok(true),
    bloqueEliminar: async () => ok(true),
    bloqueExportar: async () => ok({}),
    bloqueImportar: async () => ok({}),
    bloqueImportarNuevo: async () => ok({ cancelado: true }),
    bloqueImportarLote: async () => ok({ cancelado: true }),
  };
  Object.assign(window.api, overrides);
  const raiz = path.join(__dirname, '..', 'src', 'js');
  const scriptTokens = window.document.createElement('script');
  scriptTokens.textContent = fs.readFileSync(
    path.join(__dirname, '..', 'lib', 'tokens-entidades.js'), 'utf8'
  );
  window.document.head.appendChild(scriptTokens);
  for (const archivo of [
    'comun.js',
    'modulos/taxonomia-relaciones.js',
    'modulos/taxonomia-fuentes.js',
    'modulos/taxonomia-bloques.js',
    'modulos/fecha-historica.js',
    'modulos/formularios-bloques.js',
    'modulos/ajustes-bloques.js',
    'modulos/bloques-registro.js',
    'modulos/entidades.js',
  ]) {
    const script = window.document.createElement('script');
    script.textContent = fs.readFileSync(path.join(raiz, archivo), 'utf8');
    window.document.head.appendChild(script);
  }
  return window;
}

test('UI de entidades: + Nueva pide confirmación antes de descartar una ficha editada', async () => {
  const window = cargarEntidades();
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.persona.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const itemAna = [...cont.querySelectorAll('.ent-item')]
    .find((it) => it.querySelector('.ent-item-titulo')?.textContent === 'Ana Pérez');
  assert.ok(itemAna);
  itemAna.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(cont.querySelector('.detalle-titulo').textContent, 'Ana Pérez');

  const nombre = cont.querySelector('.campos-grid input');
  nombre.value = 'Editado sin guardar';
  nombre.dispatchEvent(new window.Event('input', { bubbles: true }));
  cont.querySelector('.ent-barra .btn-primario').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 30));

  const modal = window.document.querySelector('.modal');
  assert.ok(modal, 'debe aparecer el diálogo de confirmación');
  assert.equal(cont.querySelector('.detalle-titulo').textContent, 'Ana Pérez');
  const cancelar = [...modal.querySelectorAll('.modal-acciones .btn')].find((b) => b.textContent === 'Cancelar');
  cancelar.click();
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(window.document.querySelector('.modal'), null);
  assert.equal(cont.querySelector('.detalle-titulo').textContent, 'Ana Pérez');
  window.MODULOS.persona.desmontar();
});

test('UI de entidades: añadir una relación no borra el estado sucio de la ficha', async () => {
  const window = cargarEntidades();
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.persona.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const itemAna = [...cont.querySelectorAll('.ent-item')]
    .find((it) => it.querySelector('.ent-item-titulo')?.textContent === 'Ana Pérez');
  assert.ok(itemAna);
  itemAna.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 60));

  const nombre = cont.querySelector('.campos-grid input');
  nombre.value = 'Ana editada';
  nombre.dispatchEvent(new window.Event('input', { bubbles: true }));

  const selects = [...cont.querySelectorAll('.form-relacion select')];
  const selEntidad = selects[1];
  const selVocab = selects[2];
  selEntidad.value = '2';
  selVocab.value = 'Miembro';
  const btnAnadir = [...cont.querySelectorAll('.form-relacion button')]
    .find((b) => b.textContent === 'Añadir relación');
  btnAnadir.click();
  await new Promise((r) => setTimeout(r, 60));

  assert.equal(window.MODULOS.persona.hayCambios(), true, 'los cambios de la ficha siguen pendientes');
  window.MODULOS.persona.desmontar();
});

test('UI de entidades: un cuaderno objetivo se abre al llegar desde la búsqueda', async () => {
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [
        { id: 10, fuente_id: 1, posicion: 0, contenido: 'Primer cuaderno', fojas: [] },
        { id: 11, fuente_id: 1, posicion: 1, contenido: 'Segundo cuaderno', fojas: [] },
      ],
    }),
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
    cuadernoId: 11,
  });
  await new Promise((r) => setTimeout(r, 160));

  const cuadernos = [...cont.querySelectorAll('.cuaderno')];
  assert.equal(cuadernos.length, 2);
  assert.equal(cuadernos[0].classList.contains('en-edicion'), false);
  assert.equal(cuadernos[1].classList.contains('en-edicion'), true);
  assert.equal(cuadernos[1].querySelector('textarea').readOnly, false);
  window.MODULOS.fuente.desmontar();
});

test('UI de relaciones: el origen persona limita los tipos y ajusta el destino', async () => {
  const window = cargarEntidades();
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.persona.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const itemAna = [...cont.querySelectorAll('.ent-item')]
    .find((it) => it.querySelector('.ent-item-titulo')?.textContent === 'Ana Pérez');
  itemAna.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));

  const [selTipo, , selVocab] = [...cont.querySelectorAll('.form-relacion select')];
  const tipos = [...selVocab.options].map((o) => o.value);
  assert.ok(tipos.includes('Señor – Súbdito'));
  assert.ok(tipos.includes('Hermanos'));
  assert.ok(tipos.includes('Propietario'));
  assert.ok(!tipos.includes('Sede'));
  assert.ok(!tipos.includes('Adscripción'));
  assert.ok(!tipos.includes('Jurisdicción'));

  selVocab.value = 'Vecino';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual([...selTipo.options].map((o) => o.value), ['lugar']);

  selVocab.value = 'Propietario';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual([...selTipo.options].map((o) => o.value), ['patrimonio']);
  window.MODULOS.persona.desmontar();
});

test('UI de relaciones: elegir el tipo de relación conserva la entidad destino', async () => {
  let creada = null;
  const window = cargarEntidades({
    relacionCrear: async (datos) => { creada = datos; return { ok: true, datos: 1 }; },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.persona.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const itemAna = [...cont.querySelectorAll('.ent-item')]
    .find((it) => it.querySelector('.ent-item-titulo')?.textContent === 'Ana Pérez');
  itemAna.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));

  const [selTipo, selEntidad, selVocab] = [...cont.querySelectorAll('.form-relacion select')];
  selTipo.value = 'institucion';
  selTipo.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual([...selEntidad.options].map((o) => o.value), ['1', '2']);
  selEntidad.value = '2';

  selVocab.value = 'Miembro';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(selTipo.value, 'institucion');
  assert.equal(selEntidad.value, '2');

  const btnAnadir = [...cont.querySelectorAll('.form-relacion-botones button')]
    .find((b) => b.textContent === 'Añadir relación');
  btnAnadir.click();
  await new Promise((r) => setTimeout(r, 40));
  assert.ok(creada);
  assert.equal(creada.destino_tipo, 'institucion');
  assert.equal(creada.destino_id, 2);
  window.MODULOS.persona.desmontar();
});

test('UI de relaciones: se puede cambiar el otro extremo al editar', async () => {
  let actualizada = null;
  const relacion = {
    id: 50,
    origen_tipo: 'persona',
    origen_id: 1,
    destino_tipo: 'institucion',
    destino_id: 1,
    tipo: 'Miembro',
    procedencia: 'MANUAL',
    origen_nombre: 'Ana Pérez',
    destino_nombre: 'Cabildo',
    anio_inicio: 1500,
    fecha_exacta_inicio: '',
    anio_fin: null,
    fecha_exacta_fin: '',
    lugar_inicio: null,
    lugar_fin: null,
    notas: '',
    fuentes: [],
  };
  const window = cargarEntidades({
    relacionListarDeEntidad: async () => ({ ok: true, datos: [relacion] }),
    relacionActualizar: async (id, datos) => {
      actualizada = { id, datos };
      return { ok: true, datos: true };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.persona.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const itemAna = [...cont.querySelectorAll('.ent-item')]
    .find((it) => it.querySelector('.ent-item-titulo')?.textContent === 'Ana Pérez');
  itemAna.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));

  const itemRelacion = cont.querySelector('.relacion-item');
  assert.ok(itemRelacion);
  itemRelacion.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 40));

  const [selTipo, selEntidad, selVocab] = [...cont.querySelectorAll('.form-relacion select')];
  assert.equal(selTipo.disabled, false);
  assert.equal(selEntidad.disabled, false);
  assert.equal(selTipo.value, 'institucion');
  assert.equal(selEntidad.value, '1');

  selTipo.value = 'lugar';
  selTipo.dispatchEvent(new window.Event('change', { bubbles: true }));
  selEntidad.value = '1';
  selVocab.value = 'Vecino';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));

  const btnGuardar = [...cont.querySelectorAll('.form-relacion-botones button')]
    .find((b) => b.textContent === 'Guardar relación');
  btnGuardar.click();
  await new Promise((r) => setTimeout(r, 40));

  assert.ok(actualizada);
  assert.equal(actualizada.datos.origen_tipo, 'persona');
  assert.equal(actualizada.datos.origen_id, 1);
  assert.equal(actualizada.datos.destino_tipo, 'lugar');
  assert.equal(actualizada.datos.destino_id, 1);
  assert.equal(actualizada.datos.tipo, 'Vecino');
  window.MODULOS.persona.desmontar();
});

test('UI de relaciones: el origen lugar solo ofrece Sede y destinos institucionales', async () => {
  const window = cargarEntidades();
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.lugar.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const item = cont.querySelector('.ent-item');
  item.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));

  const [selTipo, , selVocab] = [...cont.querySelectorAll('.form-relacion select')];
  const tipos = [...selVocab.options].map((o) => o.value);
  assert.ok(tipos.includes('Sede'));
  assert.ok(!tipos.includes('Hermanos'));
  assert.ok(!tipos.includes('Miembro'));

  selVocab.value = 'Sede';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual([...selTipo.options].map((o) => o.value), ['institucion', 'patrimonio']);
  assert.match(cont.querySelector('.form-relacion-pista').textContent, /origen Lugar → destino Institución o Patrimonio/);
  window.MODULOS.lugar.desmontar();
});

test('UI de relaciones: Patrimonio puede originar compras, proveeduría y retención', async () => {
  const window = cargarEntidades();
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.patrimonio.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const item = cont.querySelector('.ent-item');
  item.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));

  const [selTipo, , selVocab] = [...cont.querySelectorAll('.form-relacion select')];
  const tipos = [...selVocab.options].map((o) => o.value).filter(Boolean);
  assert.ok(tipos.includes('Apresado/retenido'));
  assert.ok(tipos.includes('Comprador – Vendedor'));
  assert.ok(tipos.includes('Proveedor – Receptador'));
  assert.ok(!tipos.includes('Financista/Inversor'));
  assert.ok(tipos.includes('__otro__'));
  assert.match(cont.querySelector('.form-relacion-pista').textContent, /Elige un tipo de relación/);

  selVocab.value = 'Apresado/retenido';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual([...selTipo.options].map((o) => o.value), ['persona', 'institucion', 'patrimonio']);
  assert.match(
    cont.querySelector('.form-relacion-pista').textContent,
    /origen Patrimonio → destino Persona o Institución o Patrimonio/
  );
  window.MODULOS.patrimonio.desmontar();
});

test('UI de relaciones: el origen institución permite Adscripción y Propietario', async () => {
  const window = cargarEntidades();
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.institucion.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const item = cont.querySelector('.ent-item');
  item.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));

  const [selTipo, , selVocab] = [...cont.querySelectorAll('.form-relacion select')];
  const tipos = [...selVocab.options].map((o) => o.value);
  assert.ok(tipos.includes('Adscripción'));
  assert.ok(tipos.includes('Jurisdicción'));
  assert.ok(tipos.includes('Propietario'));
  assert.ok(!tipos.includes('Miembro'));
  assert.ok(!tipos.includes('Hermanos'));

  selVocab.value = 'Adscripción';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual([...selTipo.options].map((o) => o.value), ['institucion']);

  selVocab.value = 'Jurisdicción';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual([...selTipo.options].map((o) => o.value), ['lugar', 'patrimonio']);

  selVocab.value = 'Propietario';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual([...selTipo.options].map((o) => o.value), ['patrimonio']);
  window.MODULOS.institucion.desmontar();
});

test('UI de relaciones: una relación heredada fuera de la taxonomía se marca con aviso', async () => {
  const window = cargarEntidades({
    relacionListarDeEntidad: async () => ({
      ok: true,
      datos: [{
        id: 99,
        origen_tipo: 'persona',
        origen_id: 1,
        destino_tipo: 'institucion',
        destino_id: 1,
        tipo: 'Hermanos',
        origen_nombre: 'Ana Pérez',
        destino_nombre: 'Cabildo',
        procedencia: 'MANUAL',
        fuentes: [],
      }],
    }),
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.persona.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const item = [...cont.querySelectorAll('.ent-item')]
    .find((it) => it.querySelector('.ent-item-titulo')?.textContent === 'Ana Pérez');
  item.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));

  const relacion = cont.querySelector('.relacion-item');
  assert.ok(relacion.classList.contains('relacion-fuera-taxonomia'));
  assert.ok(relacion.querySelector('.rel-aviso'));
  assert.match(relacion.querySelector('.relacion-tipo-texto').textContent, /↔/);

  relacion.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 20));
  const selVocab = cont.querySelectorAll('.form-relacion select')[2];
  assert.equal(selVocab.value, 'Hermanos');
  assert.ok([...selVocab.options].some((o) => o.value === 'Hermanos' && o.textContent.startsWith('⚠')));
  assert.match(cont.querySelector('.form-relacion-pista').textContent, /no cumple esta restricción/);
  window.MODULOS.persona.desmontar();
});

test('Fecha histórica: la precisión aproximada sobrevive al formateo', () => {
  const window = cargarEntidades();
  const meta = { sistema: '', precision: 'aproximada', anio: 1520, mes: null, dia: null };
  const texto = window.FechaHistorica.formatear(meta);
  assert.equal(texto, 'c. 1520');
  assert.equal(window.FechaHistorica.parsear(texto).precision, 'aproximada');
});

test('UI de entidades: un cuaderno guardado se puede editar', async () => {
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{ id: 10, fuente_id: 1, posicion: 0, contenido: 'Texto guardado', fojas: [] }],
    }),
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  assert.ok(tarjeta);
  assert.equal(tarjeta.querySelector('textarea').readOnly, true);
  const btnEditar = [...tarjeta.querySelectorAll('.cuaderno-acciones .btn')]
    .find((b) => b.textContent === 'EDITAR');
  btnEditar.click();
  assert.equal(tarjeta.querySelector('textarea').readOnly, false, 'EDITAR debe permitir escribir');
  window.MODULOS.fuente.desmontar();
});

test('UI de entidades: los cuadernos muestran y guardan TÍTULO y SIGNATURA', async () => {
  let guardado = null;
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10, fuente_id: 1, posicion: 0, contenido: 'Texto', fojas: [],
        titulo: 'Libro de actas', signatura: 'AMS-1',
      }],
    }),
    cuadernoActualizar: async (id, datos) => {
      guardado = { id, ...datos };
      return { ok: true, datos: true };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const identidadTexto = tarjeta.querySelector('.cuaderno-identidad-texto');
  const identidadEdicion = tarjeta.querySelector('.cuaderno-campos-identidad');
  assert.ok(identidadEdicion.classList.contains('campos-grid'));
  const camposFormulario = [...identidadEdicion.querySelectorAll('.campo')];
  assert.equal(camposFormulario.length, 2);
  assert.ok(camposFormulario[0].classList.contains('campo-10'));
  assert.ok(camposFormulario[1].classList.contains('campo-2'));
  assert.deepEqual(
    camposFormulario.map((campo) => campo.querySelector('label')?.textContent),
    ['TÍTULO', 'SIGNATURA']
  );
  assert.equal(identidadTexto.hidden, false);
  assert.equal(identidadEdicion.hidden, true);
  assert.equal(
    tarjeta.querySelector('.cuaderno-resumen-titulo')?.textContent,
    'Libro de actas'
  );
  assert.equal(
    tarjeta.querySelector('.cuaderno-resumen-signatura')?.textContent,
    'SIGNATURA · AMS-1'
  );
  const campos = [...tarjeta.querySelectorAll('.cuaderno-campo-entrada')];
  assert.deepEqual(campos.map((c) => c.value), ['Libro de actas', 'AMS-1']);
  assert.equal(campos[0].readOnly, true, 'fuera de edición solo se visualiza');
  assert.equal(campos[1].readOnly, true);

  const btnEditar = [...tarjeta.querySelectorAll('.cuaderno-acciones .btn')]
    .find((b) => b.textContent === 'EDITAR');
  btnEditar.click();
  assert.equal(identidadTexto.hidden, true);
  assert.equal(identidadEdicion.hidden, false);
  assert.equal(campos[0].readOnly, false);
  campos[0].value = 'Libro de actas II';
  campos[0].dispatchEvent(new window.Event('input', { bubbles: true }));
  const btnGuardar = [...tarjeta.querySelectorAll('.cuaderno-acciones .btn')]
    .find((b) => b.textContent === 'GUARDAR');
  btnGuardar.click();
  await new Promise((r) => setTimeout(r, 30));

  assert.ok(guardado);
  assert.equal(guardado.titulo, 'Libro de actas II');
  assert.equal(guardado.signatura, 'AMS-1');
  assert.equal(guardado.contenido, 'Texto');

  const btnCerrar = [...tarjeta.querySelectorAll('.cuaderno-acciones .btn')]
    .find((b) => b.textContent === 'CERRAR');
  btnCerrar.click();
  assert.equal(identidadTexto.hidden, false);
  assert.equal(
    tarjeta.querySelector('.cuaderno-resumen-titulo')?.textContent,
    'Libro de actas II'
  );
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: ENTIDADES activa los tokens y crea al guardar', async () => {
  let llamadas = 0;
  let textoEnviado = null;
  let contadores = 0;
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10, fuente_id: 1, posicion: 0, contenido: 'Texto', fojas: [],
        titulo: 'Cuaderno', signatura: 'SIG-1',
      }],
    }),
    cuadernoCrearEntidades: async (id, proyectoId, texto) => {
      llamadas++;
      textoEnviado = texto;
      return {
        ok: true,
        datos: {
          creadas: { persona: 1, institucion: 0, lugar: 0, patrimonio: 0 },
          existentes: { persona: 0, institucion: 0, lugar: 0, patrimonio: 0 },
          total: 1,
          invalidos: 0,
        },
      };
    },
  });
  window.document.addEventListener('himago:contadores', () => { contadores++; });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const acciones = tarjeta.querySelector('.cuaderno-acciones');
  [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'EDITAR')
    .click();
  await new Promise((r) => setTimeout(r, 20));

  const herramientas = tarjeta.querySelector('.cuaderno-herramientas');
  assert.deepEqual(
    [...herramientas.querySelectorAll('.btn')].map((b) => b.textContent),
    ['ENTIDADES', 'NUMERAR LÍNEAS', 'INSERTAR FOLIO']
  );
  const btnEntidades = [...herramientas.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'ENTIDADES');
  const leyenda = tarjeta.querySelector('.cuaderno-leyenda-entidades');
  assert.equal(leyenda.hidden, true);
  btnEntidades.click();
  assert.equal(leyenda.hidden, false);
  assert.equal(leyenda.querySelectorAll('.cuaderno-leyenda-token').length, 4);
  assert.equal(btnEntidades.getAttribute('aria-pressed'), 'true');

  const area = tarjeta.querySelector('textarea');
  area.value = 'El lunes [[PE:Novoa, José]] pagó 500 pesos.';
  area.dispatchEvent(new window.Event('input', { bubbles: true }));
  const btnGuardar = [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'GUARDAR');
  btnGuardar.click();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(llamadas, 1);
  assert.equal(textoEnviado, area.value);
  assert.ok(contadores > 0, 'guardar el cuaderno debe refrescar los contadores');

  btnEntidades.click();
  assert.equal(leyenda.hidden, true);
  area.value += ' [[LU:Cádiz]]';
  area.dispatchEvent(new window.Event('input', { bubbles: true }));
  btnGuardar.click();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(llamadas, 1, 'sin ENTIDADES activo no debe crear entidades');
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: un fallo al crear entidades no muestra un éxito completo', async () => {
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10, fuente_id: 1, posicion: 0, contenido: 'Texto', fojas: [],
        titulo: 'Cuaderno', signatura: 'SIG-1',
      }],
    }),
    cuadernoCrearEntidades: async () => {
      throw new Error('fallo simulado de entidades');
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const acciones = tarjeta.querySelector('.cuaderno-acciones');
  [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'EDITAR')
    .click();
  await new Promise((r) => setTimeout(r, 20));
  [...tarjeta.querySelectorAll('.cuaderno-herramientas .btn')]
    .find((b) => b.textContent === 'ENTIDADES')
    .click();
  [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'GUARDAR')
    .click();
  await new Promise((r) => setTimeout(r, 60));

  const toasts = [...window.document.querySelectorAll('#avisos .toast')]
    .map((toast) => toast.textContent);
  assert.ok(toasts.some((texto) => /no se pudieron crear las entidades/.test(texto)));
  assert.ok(!toasts.some((texto) => texto === 'Cuaderno guardado'));
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: los tokens de la leyenda insertan la plantilla en el cursor', async () => {
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10,
        fuente_id: 1,
        posicion: 0,
        contenido: 'Texto inicial',
        fojas: [],
        titulo: 'Cuaderno',
        signatura: 'SIG-1',
      }],
    }),
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const acciones = tarjeta.querySelector('.cuaderno-acciones');
  [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'EDITAR')
    .click();
  await new Promise((r) => setTimeout(r, 20));

  const herramientas = tarjeta.querySelector('.cuaderno-herramientas');
  [...herramientas.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'ENTIDADES')
    .click();
  const leyenda = tarjeta.querySelector('.cuaderno-leyenda-entidades');
  assert.equal(leyenda.hidden, false);
  const botones = [...leyenda.querySelectorAll('button.cuaderno-leyenda-token')];
  assert.equal(botones.length, 4);

  const area = tarjeta.querySelector('textarea');
  area.focus();
  area.selectionStart = area.selectionEnd = area.value.length;
  botones.find((boton) => boton.textContent.includes('PERSONA')).click();
  assert.equal(area.value, 'Texto inicial[[PE:Apellidos, Nombres]]');
  assert.equal(
    area.value.slice(area.selectionStart, area.selectionEnd),
    'Apellidos, Nombres'
  );
  assert.equal(window.MODULOS.fuente.hayCambios(), true);

  area.selectionStart = area.selectionEnd = area.value.length;
  botones.find((boton) => boton.textContent.includes('LUGAR')).click();
  assert.match(area.value, /\[\[LU:Nombre\]\]$/);
  assert.equal(area.value.slice(area.selectionStart, area.selectionEnd), 'Nombre');
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: el título abre la lectura con tokens enlazados e impresión', async () => {
  let impreso = false;
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10,
        fuente_id: 1,
        posicion: 0,
        titulo: 'Libro de actas',
        signatura: 'AMS-1',
        fojas: [2],
        numerada: true,
        entidades: true,
        contenido: 'El lunes [[PE:Pérez, Ana]] pagó a [[LU:Sevilla]] '
          + 'ante el [[IN:Cabildo]] por [[PA:Casa]].\n'
          + 'También [[LU:Sevilla]].',
      }],
    }),
  });
  window.print = () => { impreso = true; };
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const lectura = tarjeta.querySelector('.cuaderno-lectura');
  assert.equal(lectura.hidden, true);

  tarjeta.querySelector('.cuaderno-titulo').click();
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(lectura.hidden, false);
  const filas = [...lectura.querySelectorAll('.cuaderno-lectura-linea')];
  assert.deepEqual(
    filas.map((fila) => fila.querySelector('.cuaderno-lectura-numero')?.textContent),
    ['1', 'F2 · 1']
  );
  const tokens = [...lectura.querySelectorAll('.cuaderno-token')];
  assert.equal(tokens.length, 5);
  assert.deepEqual(tokens.map((token) => token.textContent), [
    'Pérez, Ana', 'Sevilla', 'Cabildo', 'Casa', 'Sevilla',
  ]);
  assert.equal(tokens.filter((token) => token.tagName === 'A').length, 5);
  assert.ok(tokens[0].classList.contains('cuaderno-token-persona'));
  assert.ok(tokens[1].classList.contains('cuaderno-token-lugar'));
  assert.ok(tokens[2].classList.contains('cuaderno-token-institucion'));
  assert.ok(tokens[3].classList.contains('cuaderno-token-patrimonio'));

  lectura.querySelector('.btn-imprimir').click();
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(impreso, true);
  assert.ok(window.document.querySelector('.impresion-cuaderno-texto'));

  tarjeta.querySelector('.cuaderno-titulo').click();
  assert.equal(lectura.hidden, true);
  window.MODULOS.fuente.desmontar();
});

test('UI de entidades: el cuaderno replica las acciones de bloque y deja las herramientas al pie', async () => {
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{ id: 10, fuente_id: 1, posicion: 0, contenido: 'Texto', fojas: [] }],
    }),
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const acciones = tarjeta.querySelector('.cuaderno-cabecera .cuaderno-acciones');
  assert.ok(acciones, 'las acciones deben estar en la cabecera');
  const visibles = () => [...acciones.querySelectorAll('.btn')]
    .filter((b) => !b.hidden)
    .map((b) => b.textContent);
  assert.deepEqual(visibles(), ['EDITAR', 'IMPORTAR', 'DESCARGAR', 'ELIMINAR']);

  const herramientas = tarjeta.querySelector('.cuaderno-herramientas');
  assert.equal(herramientas.hidden, true);
  const editor = tarjeta.querySelector('.cuaderno-editor');
  const hijos = [...tarjeta.children];
  assert.ok(
    hijos.indexOf(herramientas) > hijos.indexOf(editor),
    'ENTIDADES, NUMERAR LÍNEAS e INSERTAR FOLIO deben quedar debajo del editor'
  );

  const btnEditar = [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'EDITAR');
  btnEditar.click();
  assert.deepEqual(visibles(), ['GUARDAR', 'CANCELAR', 'CERRAR']);
  assert.equal(herramientas.hidden, false);

  const btnNumerar = [...herramientas.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'NUMERAR LÍNEAS');
  const btnFolio = [...herramientas.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'INSERTAR FOLIO');
  assert.ok(btnFolio, 'el botón debe llamarse INSERTAR FOLIO');
  btnNumerar.click();
  const area = tarjeta.querySelector('textarea');
  assert.equal(area.wrap, 'off');
  assert.ok(area.classList.contains('numerando'));
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: sin ENTIDADES ni numeración la lectura es texto plano', async () => {
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10,
        fuente_id: 1,
        posicion: 0,
        contenido: 'Texto plano [[LU:Sevilla]]',
        fojas: [],
        numerada: false,
        entidades: false,
      }],
    }),
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  tarjeta.querySelector('.cuaderno-titulo').click();
  await new Promise((r) => setTimeout(r, 60));
  const lectura = tarjeta.querySelector('.cuaderno-lectura');
  assert.equal(lectura.hidden, false);
  assert.equal(lectura.querySelectorAll('.cuaderno-token').length, 0);
  assert.equal(lectura.querySelectorAll('.cuaderno-lectura-linea').length, 0);
  assert.match(lectura.textContent, /\[\[LU:Sevilla\]\]/);
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: apagar y encender NUMERAR LÍNEAS cambia lectura y guardado', async () => {
  let actualizado = null;
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10,
        fuente_id: 1,
        posicion: 0,
        titulo: 'Cuaderno',
        signatura: 'SIG-1',
        contenido: 'Primera línea\nSegunda línea',
        fojas: [2],
        numerada: true,
        entidades: false,
      }],
    }),
    cuadernoActualizar: async (id, datos) => {
      actualizado = datos;
      return { ok: true, datos: true };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const acciones = tarjeta.querySelector('.cuaderno-acciones');
  const boton = (texto) => [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === texto);
  const herramientas = tarjeta.querySelector('.cuaderno-herramientas');
  const btnNumerar = [...herramientas.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'NUMERAR LÍNEAS');

  boton('EDITAR').click();
  await new Promise((r) => setTimeout(r, 20));
  const area = tarjeta.querySelector('textarea');
  assert.equal(area.wrap, 'off');
  btnNumerar.click();
  assert.equal(area.wrap, 'soft');
  boton('GUARDAR').click();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(actualizado.numerada, false, 'el modo apagado debe persistirse');
  assert.deepEqual([...actualizado.fojas], [], 'al apagar se borran los folios');

  boton('CERRAR').click();
  await new Promise((r) => setTimeout(r, 20));
  tarjeta.querySelector('.cuaderno-titulo').click();
  await new Promise((r) => setTimeout(r, 60));
  const lectura = tarjeta.querySelector('.cuaderno-lectura');
  assert.equal(lectura.hidden, false);
  assert.equal(lectura.querySelectorAll('.cuaderno-lectura-linea').length, 0);
  assert.doesNotMatch(lectura.textContent, /F2/);
  assert.match(lectura.textContent, /Primera línea\nSegunda línea/);

  tarjeta.querySelector('.cuaderno-titulo').click();
  await new Promise((r) => setTimeout(r, 20));
  boton('EDITAR').click();
  await new Promise((r) => setTimeout(r, 20));
  btnNumerar.click();
  assert.equal(area.wrap, 'off');
  boton('GUARDAR').click();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(actualizado.numerada, true, 'el modo encendido debe persistirse');
  assert.deepEqual([...actualizado.fojas], [], 'al reactivar se empieza sin folios');
  boton('CERRAR').click();
  await new Promise((r) => setTimeout(r, 20));
  tarjeta.querySelector('.cuaderno-titulo').click();
  await new Promise((r) => setTimeout(r, 60));
  assert.deepEqual(
    [...lectura.querySelectorAll('.cuaderno-lectura-linea')]
      .map((fila) => fila.querySelector('.cuaderno-lectura-numero')?.textContent),
    ['1', '2']
  );
  assert.doesNotMatch(lectura.textContent, /F2/);
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: al cargar sin numeración se descartan folios guardados', async () => {
  let actualizado = null;
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10,
        fuente_id: 1,
        posicion: 0,
        contenido: 'Primera línea\nSegunda línea',
        fojas: [2],
        numerada: false,
        entidades: false,
      }],
    }),
    cuadernoActualizar: async (id, datos) => {
      actualizado = datos;
      return { ok: true, datos: true };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const acciones = tarjeta.querySelector('.cuaderno-acciones');
  const boton = (texto) => [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === texto);
  boton('EDITAR').click();
  await new Promise((r) => setTimeout(r, 20));
  boton('GUARDAR').click();
  await new Promise((r) => setTimeout(r, 60));
  assert.deepEqual([...actualizado.fojas], []);
  assert.equal(actualizado.numerada, false);
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: INSERTAR FOLIO produce un solo salto de folio', async () => {
  let actualizado = null;
  const contenido = Array.from({ length: 17 }, (_, indice) => `L${indice + 1}`).join('\n')
    + '\nContenido del folio\nSiguiente';
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10,
        fuente_id: 1,
        posicion: 0,
        contenido,
        fojas: [],
        numerada: true,
        entidades: false,
      }],
    }),
    cuadernoActualizar: async (id, datos) => {
      actualizado = datos;
      return { ok: true, datos: true };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const acciones = tarjeta.querySelector('.cuaderno-acciones');
  const boton = (texto) => [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === texto);
  boton('EDITAR').click();
  await new Promise((r) => setTimeout(r, 20));

  const area = tarjeta.querySelector('textarea');
  area.selectionStart = area.selectionEnd = area.value.indexOf('\nContenido del folio');
  const herramientas = tarjeta.querySelector('.cuaderno-herramientas');
  [...herramientas.querySelectorAll('.btn')]
    .find((b) => b.textContent === 'INSERTAR FOLIO')
    .click();

  const numeros = tarjeta.querySelector('.cuaderno-numeros');
  const etiquetas = numeros.textContent.split('\n');
  assert.equal(
    etiquetas.filter((etiqueta) => /^F\d+ · 1$/.test(etiqueta)).length,
    1,
    'un solo salto de folio'
  );
  const posicionFolio = etiquetas.indexOf('F2 · 1');
  assert.ok(posicionFolio > 0);
  assert.equal(etiquetas[posicionFolio + 1], '2');
  assert.ok(!etiquetas.some((etiqueta) => etiqueta.startsWith('F3')));

  /* ENTER no debe crear ni mover folios. */
  for (let i = 0; i < 3; i++) {
    const pos = area.selectionStart;
    area.value = area.value.slice(0, pos) + '\n' + area.value.slice(pos);
    area.selectionStart = area.selectionEnd = pos + 1;
    area.dispatchEvent(new window.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 20));
  }
  const trasEnter = numeros.textContent.split('\n');
  assert.equal(
    trasEnter.filter((etiqueta) => /^F\d+ · 1$/.test(etiqueta)).length,
    1,
    'ENTER no debe crear folios'
  );
  assert.ok(!trasEnter.some((etiqueta) => etiqueta.startsWith('F3')));

  boton('GUARDAR').click();
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(actualizado.fojas.length, 1);
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: BACKSPACE al inicio del folio lo elimina', async () => {
  let actualizado = null;
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10,
        fuente_id: 1,
        posicion: 0,
        contenido: 'Línea 1\nLínea 2\nContenido del folio\nSiguiente',
        fojas: [3],
        numerada: true,
        entidades: false,
      }],
    }),
    cuadernoActualizar: async (id, datos) => {
      actualizado = datos;
      return { ok: true, datos: true };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const acciones = tarjeta.querySelector('.cuaderno-acciones');
  const boton = (texto) => [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === texto);
  boton('EDITAR').click();
  await new Promise((r) => setTimeout(r, 20));

  const area = tarjeta.querySelector('textarea');
  area.selectionStart = area.selectionEnd = area.value.indexOf('Contenido del folio');
  area.dispatchEvent(new window.KeyboardEvent('keydown', {
    key: 'Backspace',
    bubbles: true,
    cancelable: true,
  }));
  await new Promise((r) => setTimeout(r, 20));

  const numeros = tarjeta.querySelector('.cuaderno-numeros');
  assert.doesNotMatch(numeros.textContent, /F\d/);
  assert.equal(area.value, 'Línea 1\nLínea 2Contenido del folio\nSiguiente');

  boton('GUARDAR').click();
  await new Promise((r) => setTimeout(r, 60));
  assert.deepEqual([...actualizado.fojas], []);
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: la lectura reduce folios consecutivos heredados', async () => {
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10,
        fuente_id: 1,
        posicion: 0,
        contenido: 'Línea 1\n\n\n\nContenido del folio\nSiguiente',
        fojas: [3, 4, 5],
        numerada: true,
        entidades: false,
      }],
    }),
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  tarjeta.querySelector('.cuaderno-titulo').click();
  await new Promise((r) => setTimeout(r, 60));
  const etiquetas = [...tarjeta.querySelectorAll('.cuaderno-lectura-numero')]
    .map((numero) => numero.textContent);
  assert.equal(etiquetas.filter((etiqueta) => /^F\d+ · 1$/.test(etiqueta)).length, 1);
  const posicionFolio = etiquetas.indexOf('F2 · 1');
  assert.ok(posicionFolio > 0);
  assert.equal(etiquetas[posicionFolio + 1], '2');
  assert.ok(!etiquetas.some((etiqueta) => etiqueta.startsWith('F3')));
  window.MODULOS.fuente.desmontar();
});

test('UI de entidades: un cuaderno se puede descargar e importar desde Markdown de H-IMAGO', async () => {
  let exportados = 0;
  let importados = 0;
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10, fuente_id: 1, posicion: 0, contenido: 'Texto original', fojas: [],
        titulo: 'Original', signatura: 'SIG-1',
      }],
    }),
    cuadernoExportar: async () => {
      exportados++;
      return { ok: true, datos: { cancelado: false, ruta: 'C:\\cuaderno.md' } };
    },
    cuadernoImportar: async () => {
      importados++;
      return {
        ok: true,
        datos: {
          cancelado: false,
          cuaderno: {
            titulo: 'Cuaderno importado',
            signatura: 'SIG-9',
            fojas: [2],
            contenido: 'Contenido importado',
          },
        },
      };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const acciones = tarjeta.querySelector('.cuaderno-acciones');
  const buscarBoton = (texto) => [...acciones.querySelectorAll('.btn')]
    .find((b) => b.textContent === texto);

  buscarBoton('DESCARGAR').click();
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(exportados, 1);

  buscarBoton('IMPORTAR').click();
  await new Promise((r) => setTimeout(r, 20));
  const modal = window.document.querySelector('.modal');
  assert.ok(modal);
  [...modal.querySelectorAll('.modal-acciones .btn')]
    .find((b) => b.textContent === 'Aceptar')
    .click();
  await new Promise((r) => setTimeout(r, 40));

  assert.equal(importados, 1);
  assert.equal(
    tarjeta.querySelector('.cuaderno-resumen-titulo')?.textContent,
    'Cuaderno importado'
  );
  assert.equal(
    tarjeta.querySelector('.cuaderno-resumen-signatura')?.textContent,
    'SIGNATURA · SIG-9'
  );
  assert.equal(tarjeta.querySelector('textarea').value, 'Contenido importado');
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: importar en vista de lectura refresca el texto', async () => {
  let importados = 0;
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10, fuente_id: 1, posicion: 0, contenido: 'Texto original', fojas: [],
        titulo: 'Original', signatura: 'SIG-1',
      }],
    }),
    cuadernoImportar: async () => {
      importados++;
      return {
        ok: true,
        datos: {
          cancelado: false,
          cuaderno: {
            titulo: 'Importado',
            signatura: 'SIG-9',
            fojas: [],
            contenido: 'Contenido importado en lectura',
          },
        },
      };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  tarjeta.querySelector('.cuaderno-titulo').click();
  await new Promise((r) => setTimeout(r, 80));
  const lectura = tarjeta.querySelector('.cuaderno-lectura');
  assert.match(lectura.textContent, /Texto original/);

  [...tarjeta.querySelectorAll('.cuaderno-acciones .btn')]
    .find((b) => b.textContent === 'IMPORTAR')
    .click();
  await new Promise((r) => setTimeout(r, 20));
  [...window.document.querySelectorAll('.modal .modal-acciones .btn')]
    .find((b) => b.textContent === 'Aceptar')
    .click();
  await new Promise((r) => setTimeout(r, 60));

  assert.equal(importados, 1);
  assert.match(lectura.textContent, /Contenido importado en lectura/);
  assert.doesNotMatch(lectura.textContent, /Texto original/);
  window.MODULOS.fuente.desmontar();
});

test('UI de cuadernos: un token ambiguo no elige ficha y se marca', async () => {
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{
        id: 10,
        fuente_id: 1,
        posicion: 0,
        titulo: 'Ambiguo',
        signatura: 'SIG-2',
        fojas: [],
        entidades: true,
        contenido: 'Ante [[PE:Pérez, Ana]].',
      }],
    }),
    entidadListarResumen: async (tipo) => {
      if (tipo === 'fuente') return { ok: true, datos: [{ id: 1, titulo: 'Fuente' }] };
      if (tipo !== 'persona') return { ok: true, datos: [] };
      return {
        ok: true,
        datos: [
          { id: 1, identificador: 'PE00001', nombre: 'Ana', apellidos: 'Pérez' },
          { id: 2, identificador: 'PE00002', nombre: 'Ana', apellidos: 'Pérez' },
        ],
      };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  tarjeta.querySelector('.cuaderno-titulo').click();
  await new Promise((r) => setTimeout(r, 80));
  const token = tarjeta.querySelector('.cuaderno-token');
  assert.equal(token.tagName, 'SPAN');
  assert.ok(token.classList.contains('cuaderno-token-ambiguo'));
  assert.match(token.title, /PE00001/);
  assert.match(token.title, /PE00002/);
  window.MODULOS.fuente.desmontar();
});

test('UI de bloques: ofrece importar un bloque y un lote junto a añadir bloque', async () => {
  let importadosNuevo = 0;
  let importadosLote = 0;
  let listados = 0;
  let contadores = 0;
  const window = cargarEntidades({
    bloqueListar: async () => {
      listados++;
      return { ok: true, datos: [] };
    },
    bloqueImportarNuevo: async () => {
      importadosNuevo++;
      return {
        ok: true,
        datos: { cancelado: false, creadas: { persona: 1 }, reutilizadas: {} },
      };
    },
    bloqueImportarLote: async () => {
      importadosLote++;
      return {
        ok: true,
        datos: { cancelado: false, importados: 2, creadas: { persona: 1 }, reutilizadas: {} },
      };
    },
  });
  window.document.addEventListener('himago:contadores', () => { contadores++; });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 120));

  const barra = cont.querySelector('.cuadernos-barra');
  const textos = [...barra.querySelectorAll('button')]
    .filter((b) => !b.hidden)
    .map((b) => b.textContent);
  assert.deepEqual(textos.slice(0, 4), [
    '+ Añadir cuaderno',
    '+ Añadir bloque de registro',
    '+ Importar bloque',
    '+ Importar lote de bloques',
  ]);

  const btnNuevo = textos.find((t) => t === '+ Importar bloque');
  const botonNuevo = [...barra.querySelectorAll('button')]
    .find((b) => b.textContent === btnNuevo);
  assert.ok(botonNuevo);
  botonNuevo.click();
  await new Promise((r) => setTimeout(r, 60));

  const botonLote = [...barra.querySelectorAll('button')]
    .find((b) => b.textContent === '+ Importar lote de bloques');
  assert.ok(botonLote);
  botonLote.click();
  await new Promise((r) => setTimeout(r, 60));

  assert.equal(importadosNuevo, 1);
  assert.equal(importadosLote, 1);
  assert.ok(listados >= 3, 'el listado debe refrescarse después de importar');
  assert.ok(contadores >= 2, 'cada importación debe refrescar los contadores');
  window.MODULOS.fuente.desmontar();
});

test('UI de entidades: un bloque resumen muestra TÍTULO y SIGNATURA sin cargar el JSON', async () => {
  let obtenidos = 0;
  const window = cargarEntidades({
    bloqueListar: async () => ({
      ok: true,
      datos: [{
        id: 50,
        fuente_id: 1,
        tipo: 'Actas, acuerdos y resoluciones',
        categoria: 'Registros institucionales',
        periodo: 'siglos-xviii-xix',
        region: 'hispanoamerica',
        titulo: 'Acta del cabildo',
        signatura: 'AMS-4',
        _resumen: true,
      }],
    }),
    bloqueObtener: async (id) => {
      obtenidos++;
      return { ok: true, datos: { id, datos: { valores: {} } } };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 160));

  const tarjeta = cont.querySelector('.bloque-registrado');
  assert.ok(tarjeta);
  assert.equal(tarjeta.querySelector('.bloque-resumen-titulo')?.textContent, 'Acta del cabildo');
  assert.equal(
    tarjeta.querySelector('.bloque-resumen-signatura')?.textContent,
    'SIGNATURA · AMS-4'
  );
  assert.equal(obtenidos, 0, 'el resumen no debe pedir el JSON completo');
  window.MODULOS.fuente.desmontar();
});

test('UI de bloques: el TÍTULO abre el documento y el tipo de bloque no', async () => {
  let impresiones = 0;
  let datosBloque = { valores: {} };
  const window = cargarEntidades({
    bloqueListar: async () => ({
      ok: true,
      datos: [{
        id: 50,
        fuente_id: 1,
        tipo: 'Actas, acuerdos y resoluciones',
        categoria: 'Registros institucionales',
        periodo: 'siglos-xviii-xix',
        region: 'hispanoamerica',
        titulo: 'Acta del cabildo',
        signatura: 'AMS-4',
        _resumen: true,
      }],
    }),
    bloqueObtener: async (id) => ({ ok: true, datos: { id, datos: datosBloque } }),
  });
  const esquema = window.FORMULARIOS_BLOQUES['Actas, acuerdos y resoluciones'];
  const campos = [];
  const recorrer = (bloques) => {
    for (const bloque of bloques || []) {
      if (bloque.tipo === 'campos') campos.push(...(bloque.campos || []));
      if (bloque.bloques) recorrer(bloque.bloques);
    }
  };
  recorrer(esquema.bloques);
  const idDe = (nombre) => campos.find((campo) => campo.nombre === nombre).id;
  datosBloque = {
    valores: {
      [idDe('TÍTULO')]: 'Acta del cabildo',
      [idDe('SIGNATURA')]: 'AMS-4',
      [idDe('LUGAR')]: '1',
      [idDe('INSTITUCIÓN')]: '1',
    },
  };
  window.print = () => { impresiones++; };
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 160));

  const tarjeta = cont.querySelector('.bloque-registrado');
  const acciones = tarjeta.querySelector('.bloque-registrado-acciones');
  const btnVer = [...acciones.querySelectorAll('.btn')]
    .find((boton) => boton.textContent === 'VER');
  assert.ok(btnVer, 'el bloque debe ofrecer una vista documental');

  tarjeta.querySelector('.bloque-tipo').click();
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(
    tarjeta.querySelector('.documento-bloque'),
    null,
    'el tipo de bloque no debe abrir la visualización'
  );

  const tituloResumen = tarjeta.querySelector('.bloque-resumen-titulo');
  assert.ok(tituloResumen, 'el TÍTULO del bloque debe estar visible en el resumen');
  assert.equal(tituloResumen.getAttribute('role'), 'button');
  tituloResumen.click();
  await new Promise((r) => setTimeout(r, 120));

  const documento = tarjeta.querySelector('.documento-bloque');
  assert.ok(documento, 'la vista debe ser un documento, no un formulario');
  assert.equal(tarjeta.querySelectorAll('input, select, textarea').length, 0);
  assert.match(documento.textContent, /Acta del cabildo/);
  assert.match(documento.textContent, /SIGNATURA · AMS-4/);
  assert.match(documento.textContent, /Sevilla/);
  assert.match(documento.textContent, /Cabildo/);

  const btnImprimir = [...acciones.querySelectorAll('.btn')]
    .filter((boton) => !boton.hidden)
    .find((boton) => boton.textContent === 'IMPRIMIR');
  assert.ok(btnImprimir, 'la vista documental debe permitir imprimir');
  btnImprimir.click();
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(impresiones, 1);
  const impreso = window.document.querySelector('#zona-impresion .impresion-bloque');
  assert.ok(impreso, 'la zona de impresión debe contener el documento');
  assert.match(impreso.textContent, /Acta del cabildo/);
  assert.equal(impreso.querySelectorAll('input, select, textarea').length, 0);
  window.MODULOS.fuente.desmontar();
});

test('UI de bloques: guardar restaura las acciones de la tarjeta', async () => {
  let datosBloque = { valores: {} };
  const window = cargarEntidades({
    bloqueListar: async () => ({
      ok: true,
      datos: [{
        id: 50,
        fuente_id: 1,
        tipo: 'Actas, acuerdos y resoluciones',
        categoria: 'Registros institucionales',
        periodo: 'siglos-xviii-xix',
        region: 'hispanoamerica',
        titulo: 'Acta del cabildo',
        signatura: 'AMS-4',
        _resumen: true,
      }],
    }),
    bloqueObtener: async (id) => ({ ok: true, datos: { id, datos: datosBloque } }),
    bloqueActualizar: async () => ({ ok: true, datos: true }),
  });
  const esquema = window.FORMULARIOS_BLOQUES['Actas, acuerdos y resoluciones'];
  const campos = [];
  const recorrer = (bloques) => {
    for (const bloque of bloques || []) {
      if (bloque.tipo === 'campos') campos.push(...(bloque.campos || []));
      if (bloque.bloques) recorrer(bloque.bloques);
    }
  };
  recorrer(esquema.bloques);
  const idDe = (nombre) => campos.find((campo) => campo.nombre === nombre).id;
  datosBloque = {
    valores: {
      [idDe('TÍTULO')]: 'Acta del cabildo',
      [idDe('SIGNATURA')]: 'AMS-4',
    },
  };
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 160));

  const tarjeta = cont.querySelector('.bloque-registrado');
  const acciones = tarjeta.querySelector('.bloque-registrado-acciones');
  const visibles = () => [...acciones.querySelectorAll('.btn')]
    .filter((boton) => !boton.hidden)
    .map((boton) => boton.textContent);
  assert.deepEqual(visibles(), ['VER', 'EDITAR', 'IMPRIMIR', 'IMPORTAR', 'DESCARGAR', 'ELIMINAR']);

  [...acciones.querySelectorAll('.btn')]
    .find((boton) => boton.textContent === 'EDITAR')
    .click();
  await new Promise((r) => setTimeout(r, 160));
  assert.deepEqual(visibles(), ['GUARDAR', 'CANCELAR', 'CERRAR']);

  tarjeta.querySelector('.bloque-registrado-acciones .btn-primario').click();
  await new Promise((r) => setTimeout(r, 160));
  assert.deepEqual(
    visibles(),
    ['VER', 'EDITAR', 'IMPRIMIR', 'IMPORTAR', 'DESCARGAR', 'ELIMINAR'],
    'al guardar deben reaparecer las acciones del bloque'
  );
  assert.equal(tarjeta.querySelector('.bloque-resumen-titulo')?.textContent, 'Acta del cabildo');
  window.MODULOS.fuente.desmontar();
});

test('UI de entidades: un cuaderno resumen carga la transcripción bajo demanda', async () => {
  let obtenidos = 0;
  const window = cargarEntidades({
    cuadernoListar: async () => ({
      ok: true,
      datos: [{ id: 10, fuente_id: 1, posicion: 0, fojas: [], _resumen: true }],
    }),
    cuadernoObtener: async (id) => {
      obtenidos++;
      return { ok: true, datos: { id, contenido: 'Texto completo', fojas: [] } };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.fuente.montar(cont, { id: 1, nombre: 'Proyecto' }, {
    seleccionar: { tipo: 'fuente', id: 1 },
  });
  await new Promise((r) => setTimeout(r, 80));
  const tarjeta = cont.querySelector('.cuaderno');
  const area = tarjeta.querySelector('textarea');
  assert.equal(obtenidos, 0, 'el listado no debe traer la transcripción completa');
  assert.equal(area.value, '');
  assert.equal(area.readOnly, true);
  const btnEditar = [...tarjeta.querySelectorAll('.cuaderno-acciones .btn')]
    .find((b) => b.textContent === 'EDITAR');
  btnEditar.click();
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(obtenidos, 1);
  assert.equal(area.value, 'Texto completo');
  assert.equal(area.readOnly, false);
  window.MODULOS.fuente.desmontar();
});

test('Sugerencias de bloques: se extraen sin enviar el JSON completo', () => {
  const { recolectarSugerenciasBloques } = require('../lib/sugerencias-bloques');
  const mapa = recolectarSugerenciasBloques([
    { nombres: 'Ana', institucion_texto: 'Cabildo', anio: 1520 },
    '{"lugar":"Sevilla","titulo":"Acta"}',
    '{json roto',
  ]);
  assert.ok(mapa.NOMBRES.includes('Ana'));
  assert.ok(mapa['INSTITUCIÓN'].includes('Cabildo'));
  assert.ok(mapa.LUGAR.includes('Sevilla'));
  assert.ok(mapa['*'].includes('Acta'));
  assert.ok(mapa.ANIO.includes('1520'));
});

test('UI de relaciones: el descriptor usa la etiqueta del lado de la ficha', async () => {
  const relacion = (id, extra) => ({
    id,
    proyecto_id: 1,
    origen_tipo: 'persona',
    origen_id: 1,
    destino_tipo: 'persona',
    destino_id: 2,
    tipo: 'Jefe – Secretario',
    anio_inicio: null,
    fecha_exacta_inicio: '',
    anio_fin: null,
    fecha_exacta_fin: '',
    lugar_inicio: null,
    lugar_fin: null,
    procedencia: 'MANUAL',
    notas: '',
    fuentes: [],
    origen_nombre: 'Ana Pérez',
    destino_nombre: 'Bernardo Gil',
    ...extra,
  });
  const relaciones = [
    relacion(1),
    relacion(2, {
      origen_id: 2,
      destino_id: 1,
      origen_nombre: 'Bernardo Gil',
      destino_nombre: 'Ana Pérez',
    }),
  ];
  const window = cargarEntidades({
    relacionListarDeEntidad: async () => ({ ok: true, datos: relaciones }),
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.persona.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const itemAna = [...cont.querySelectorAll('.ent-item')]
    .find((it) => it.querySelector('.ent-item-titulo')?.textContent === 'Ana Pérez');
  itemAna.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 100));

  const origen = cont.querySelector('.relacion-item[data-relacion-id="1"]');
  assert.ok(origen);
  assert.equal(origen.querySelector('.rel-etiqueta').textContent, 'Jefe');
  assert.equal(origen.querySelector('.rel-etiqueta').title, 'Jefe – Secretario');
  assert.match(origen.querySelector('.relacion-tipo-texto').textContent,
    /Ana Pérez → Bernardo Gil/);

  const destino = cont.querySelector('.relacion-item[data-relacion-id="2"]');
  assert.ok(destino);
  assert.equal(destino.querySelector('.rel-etiqueta').textContent, 'Secretario');
  assert.match(destino.querySelector('.relacion-tipo-texto').textContent,
    /Ana Pérez → Bernardo Gil/);
  assert.ok(!origen.querySelector('.relacion-tipo').textContent.includes('Jefe – Secretario'));
  window.MODULOS.persona.desmontar();
});

test('UI de relaciones: ordena por fecha y, sin fecha, por tipo y nombre', async () => {
  const relacion = (id, extra) => ({
    id,
    proyecto_id: 1,
    origen_tipo: 'persona',
    origen_id: 1,
    destino_tipo: 'persona',
    destino_id: 2,
    tipo: 'Hermanos',
    anio_inicio: null,
    fecha_exacta_inicio: '',
    anio_fin: null,
    fecha_exacta_fin: '',
    lugar_inicio: null,
    lugar_fin: null,
    procedencia: 'MANUAL',
    notas: '',
    fuentes: [],
    origen_nombre: 'Ana Pérez',
    destino_nombre: 'Bernardo Gil',
    ...extra,
  });
  const relaciones = [
    relacion(10, { fecha_exacta_inicio: '1 de enero de 1800' }),
    relacion(11, { tipo: 'Amigos', anio_inicio: 1790 }),
    relacion(12, {
      tipo: 'Socios',
      fecha_exacta_fin: '31 de diciembre de 1810',
      destino_tipo: 'institucion',
      destino_id: 1,
      destino_nombre: 'Cabildo',
    }),
    relacion(13, {
      tipo: 'Sancionado',
      destino_tipo: 'institucion',
      destino_id: 1,
      destino_nombre: 'Cabildo',
    }),
    relacion(14, {
      tipo: 'Miembro',
      destino_tipo: 'institucion',
      destino_id: 2,
      destino_nombre: 'Consejo',
    }),
    relacion(15, {
      tipo: 'Miembro',
      destino_tipo: 'institucion',
      destino_id: 1,
      destino_nombre: 'Cabildo',
    }),
  ];
  const window = cargarEntidades({
    relacionListarDeEntidad: async () => ({ ok: true, datos: relaciones }),
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.persona.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const itemAna = [...cont.querySelectorAll('.ent-item')]
    .find((it) => it.querySelector('.ent-item-titulo')?.textContent === 'Ana Pérez');
  itemAna.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 100));

  const ids = [...cont.querySelectorAll('.relacion-item')]
    .map((item) => item.dataset.relacionId);
  assert.deepEqual(ids, ['12', '10', '11', '13', '14', '15']);
  window.MODULOS.persona.desmontar();
});

test('UI de relaciones: un doble clic no duplica la relación', async () => {
  let llamadas = 0;
  const window = cargarEntidades({
    relacionCrear: async () => {
      llamadas++;
      await new Promise((r) => setTimeout(r, 40));
      return { ok: true, datos: 1 };
    },
  });
  const cont = window.document.getElementById('contenido');
  await window.MODULOS.persona.montar(cont, { id: 1, nombre: 'Proyecto' }, {});
  const item = [...cont.querySelectorAll('.ent-item')]
    .find((it) => it.querySelector('.ent-item-titulo')?.textContent === 'Ana Pérez');
  item.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 60));
  const [selTipo, selEntidad, selVocab] = [...cont.querySelectorAll('.form-relacion select')];
  selTipo.value = 'institucion';
  selTipo.dispatchEvent(new window.Event('change', { bubbles: true }));
  selEntidad.value = '1';
  selVocab.value = 'Miembro';
  selVocab.dispatchEvent(new window.Event('change', { bubbles: true }));
  const btn = [...cont.querySelectorAll('.form-relacion-botones button')]
    .find((b) => b.textContent === 'Añadir relación');
  btn.click();
  btn.click();
  await new Promise((r) => setTimeout(r, 160));
  assert.equal(llamadas, 1);
  window.MODULOS.persona.desmontar();
});
