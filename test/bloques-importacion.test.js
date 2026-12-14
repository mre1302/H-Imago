'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const db = require('../db/database');

function rutaTemporal(nombre) {
  return path.join(os.tmpdir(), `himago-bloques-${process.pid}-${Date.now()}-${nombre}.db`);
}

async function limpiar(ruta) {
  try { await db.pool?.end(); } catch { /* ya cerrada */ }
  for (const sufijo of ['', '-wal', '-shm']) {
    try { fs.rmSync(`${ruta}${sufijo}`, { force: true }); } catch { /* nada */ }
  }
}

async function crearBloqueConReferencias(fuenteId, { titulo, lugarId, institucionId, personaId }) {
  const bloque = await db.crearBloqueRegistro(fuenteId, {
    tipo: 'Actas, acuerdos y resoluciones',
  });
  await db.actualizarBloqueRegistro(bloque.id, {
    valores: {
      f1: titulo,
      f2: lugarId,
      f3: institucionId,
      f4: 1500,
      f5: '1 de enero de 1500',
    },
    personas: { p1: [{ persona_id: personaId, institucion_id: institucionId }] },
  });
  return bloque;
}

test('Bloques: importar uno o varios como tarjetas nuevas y remapear entidades', async () => {
  const ruta = rutaTemporal('importar-nuevo');
  try {
    await db.conectar({ motor: 'sqlite', ruta });
    const origen = await db.crearProyecto({ nombre: 'Origen' });
    const fuenteOrigen = await db.crearEntidad('fuente', origen.id, { titulo: 'Fuente origen' });
    const lugar = await db.crearEntidad('lugar', origen.id, { nombre: 'Sevilla' });
    const institucion = await db.crearEntidad('institucion', origen.id, { nombre: 'Cabildo' });
    const persona = await db.crearEntidad('persona', origen.id, { nombre: 'Ana', apellidos: 'Pérez' });
    const bloque = await crearBloqueConReferencias(fuenteOrigen.id, {
      titulo: 'Acta de prueba',
      lugarId: lugar.id,
      institucionId: institucion.id,
      personaId: persona.id,
    });
    const exportado = JSON.parse(JSON.stringify(await db.exportarBloqueRegistro(bloque.id)));

    const destino = await db.crearProyecto({ nombre: 'Destino' });
    const fuenteDestino = await db.crearEntidad('fuente', destino.id, { titulo: 'Fuente destino' });
    const resultado = await db.importarBloqueRegistroNuevo(fuenteDestino.id, exportado);

    assert.notEqual(resultado.bloque.id, bloque.id);
    assert.equal(Number(resultado.bloque.fuente_id), Number(fuenteDestino.id));
    assert.equal(resultado.bloque.tipo, 'Actas, acuerdos y resoluciones');
    assert.equal(resultado.bloque.titulo, 'Acta de prueba');
    assert.ok(resultado.creadas.lugar >= 1);
    assert.ok(resultado.creadas.institucion >= 1);
    assert.ok(resultado.creadas.persona >= 1);

    const nuevo = await db.obtenerBloqueRegistro(resultado.bloque.id);
    assert.equal(nuevo.datos.valores.f1, 'Acta de prueba');
    assert.notEqual(Number(nuevo.datos.valores.f2), Number(lugar.id));
    const lugaresDestino = await db.listarEntidadesResumen('lugar', destino.id);
    assert.equal(lugaresDestino.length, 1);
    assert.equal(Number(nuevo.datos.valores.f2), Number(lugaresDestino[0].id));

    const lote = await db.importarBloquesRegistroNuevo(fuenteDestino.id, [
      JSON.parse(JSON.stringify(exportado)),
      JSON.parse(JSON.stringify(exportado)),
    ]);
    assert.equal(lote.importados, 2);
    assert.equal(lote.bloques.length, 2);
    const resumen = await db.listarBloquesResumen(fuenteDestino.id);
    assert.equal(resumen.length, 3);
  } finally {
    await limpiar(ruta);
  }
});

test('Bloques: un lote inválido no deja bloques a medias', async () => {
  const ruta = rutaTemporal('lote-rollback');
  try {
    await db.conectar({ motor: 'sqlite', ruta });
    const proyecto = await db.crearProyecto({ nombre: 'Rollback' });
    const fuente = await db.crearEntidad('fuente', proyecto.id, { titulo: 'Fuente' });
    const lugar = await db.crearEntidad('lugar', proyecto.id, { nombre: 'Sevilla' });
    const institucion = await db.crearEntidad('institucion', proyecto.id, { nombre: 'Cabildo' });
    const persona = await db.crearEntidad('persona', proyecto.id, { nombre: 'Ana', apellidos: 'Pérez' });
    const bloque = await crearBloqueConReferencias(fuente.id, {
      titulo: 'Acta válida',
      lugarId: lugar.id,
      institucionId: institucion.id,
      personaId: persona.id,
    });
    const exportado = JSON.parse(JSON.stringify(await db.exportarBloqueRegistro(bloque.id)));

    const invalido = JSON.parse(JSON.stringify(exportado));
    invalido.datosInvalidos = true;
    await assert.rejects(
      () => db.importarBloquesRegistroNuevo(fuente.id, [exportado, invalido]),
      /datos dañados/i
    );
    assert.equal((await db.listarBloquesResumen(fuente.id)).length, 1);
  } finally {
    await limpiar(ruta);
  }
});
