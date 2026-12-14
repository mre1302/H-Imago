'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const db = require('../db/database');
const { extraerTokensEntidades } = require('../lib/tokens-entidades');

function rutaTemporal(nombre) {
  return path.join(os.tmpdir(), `himago-cuadernos-${process.pid}-${Date.now()}-${nombre}.db`);
}

async function limpiar(ruta) {
  try { await db.pool?.end(); } catch { /* ya cerrada */ }
  for (const sufijo of ['', '-wal', '-shm']) {
    try { fs.rmSync(`${ruta}${sufijo}`, { force: true }); } catch { /* nada */ }
  }
}

test('Cuadernos y bloques: TÍTULO y SIGNATURA se guardan y se listan sin cargar el contenido', async () => {
  const ruta = rutaTemporal('identidad');
  try {
    await db.conectar({ motor: 'sqlite', ruta });
    const proyecto = await db.crearProyecto({ nombre: 'Identidad' });
    const fuente = await db.crearEntidad('fuente', proyecto.id, { titulo: 'Fuente' });

    const cuaderno = await db.crearCuaderno(fuente.id);
    await db.actualizarCuaderno(cuaderno.id, {
      contenido: 'Texto del cuaderno',
      fojas: [2],
      titulo: 'Cuaderno de actas',
      signatura: 'AMS-7',
    });
    /* Actualizar solo el título no debe borrar la transcripción ni las fojas. */
    await db.actualizarCuaderno(cuaderno.id, { titulo: 'Cuaderno de actas II' });
    await db.actualizarCuaderno(cuaderno.id, { numerada: true, entidades: true });
    await db.actualizarCuaderno(cuaderno.id, { numerada: false });

    const [resumenCuaderno] = await db.listarCuadernosResumen(fuente.id);
    assert.equal(resumenCuaderno.titulo, 'Cuaderno de actas II');
    assert.equal(resumenCuaderno.signatura, 'AMS-7');
    assert.equal(Boolean(resumenCuaderno.numerada), false);
    assert.equal(Boolean(resumenCuaderno.entidades), true);
    await db.actualizarCuaderno(cuaderno.id, { numerada: true });
    const cuadernoCompleto = await db.obtenerCuaderno(cuaderno.id);
    assert.equal(cuadernoCompleto.contenido, 'Texto del cuaderno');
    assert.deepEqual(cuadernoCompleto.fojas, [2]);

    const bloque = await db.crearBloqueRegistro(fuente.id, {
      tipo: 'Actas, acuerdos y resoluciones',
    });
    await db.actualizarBloqueRegistro(bloque.id, {
      valores: { f1: 'Acta del cabildo', f8: 'AMS-9' },
    });

    const [resumenBloque] = await db.listarBloquesResumen(fuente.id);
    assert.equal(resumenBloque.titulo, 'Acta del cabildo');
    assert.equal(resumenBloque.signatura, 'AMS-9');
    assert.equal('datos' in resumenBloque, false, 'el listado ligero no envía el JSON completo');

    const exportado = await db.exportarProyecto(proyecto.id);
    const importado = await db.importarProyecto(JSON.parse(JSON.stringify(exportado)));
    const fuentesImportadas = await db.listarEntidades('fuente', importado.id);
    const [cuadernoImportado] = await db.listarCuadernosResumen(fuentesImportadas[0].id);
    assert.equal(cuadernoImportado.titulo, 'Cuaderno de actas II');
    assert.equal(cuadernoImportado.signatura, 'AMS-7');
    assert.equal(Boolean(cuadernoImportado.numerada), true);
    assert.equal(Boolean(cuadernoImportado.entidades), true);
    const [bloqueImportado] = await db.listarBloquesResumen(fuentesImportadas[0].id);
    assert.equal(bloqueImportado.titulo, 'Acta del cabildo');
    assert.equal(bloqueImportado.signatura, 'AMS-9');
  } finally {
    await limpiar(ruta);
  }
});

test('Cuadernos: crea entidades desde tokens y reutiliza las existentes', async () => {
  const ruta = rutaTemporal('tokens');
  try {
    await db.conectar({ motor: 'sqlite', ruta });
    const proyecto = await db.crearProyecto({ nombre: 'Tokens' });
    const fuente = await db.crearEntidad('fuente', proyecto.id, { titulo: 'Fuente' });
    await db.crearCuaderno(fuente.id);

    const texto = 'En [[LU:Cádiz]], [[PE:Novoa, José]] y [[PE:Puga, Mariana]] '
      + 'ante el [[IN:Consulado de comercio]], con [[PA:San Javier]] y [[PA:La Rosa]].';
    const { tokens, invalidos } = extraerTokensEntidades(texto);
    assert.equal(invalidos.length, 0);
    assert.equal(tokens.length, 6);

    const primero = await db.crearEntidadesDesdeTokens(proyecto.id, tokens);
    assert.equal(primero.creadas.persona, 2);
    assert.equal(primero.creadas.institucion, 1);
    assert.equal(primero.creadas.lugar, 1);
    assert.equal(primero.creadas.patrimonio, 2);
    assert.equal(primero.total, 6);

    const personas = await db.listarEntidades('persona', proyecto.id);
    const novoa = personas.find((persona) => persona.apellidos === 'Novoa');
    assert.ok(novoa);
    assert.equal(novoa.nombre, 'José');
    assert.equal((await db.listarEntidades('lugar', proyecto.id))[0].nombre, 'Cádiz');
    assert.equal(
      (await db.listarEntidades('institucion', proyecto.id))[0].nombre,
      'Consulado de comercio'
    );
    assert.equal((await db.listarEntidades('patrimonio', proyecto.id)).length, 2);

    const segundo = await db.crearEntidadesDesdeTokens(proyecto.id, tokens);
    assert.equal(segundo.creadas.persona, 0);
    assert.equal(segundo.creadas.institucion, 0);
    assert.equal(segundo.creadas.lugar, 0);
    assert.equal(segundo.creadas.patrimonio, 0);
    assert.equal(segundo.existentes.persona, 2);
    assert.equal(segundo.existentes.institucion, 1);
    assert.equal(segundo.existentes.lugar, 1);
    assert.equal(segundo.existentes.patrimonio, 2);
    assert.equal(segundo.total, 6);
  } finally {
    await limpiar(ruta);
  }
});

test('Cuadernos: no elige entre homónimos al crear entidades desde tokens', async () => {
  const ruta = rutaTemporal('tokens-ambiguos');
  try {
    await db.conectar({ motor: 'sqlite', ruta });
    const proyecto = await db.crearProyecto({ nombre: 'Homónimos' });
    await db.crearEntidad('persona', proyecto.id, {
      nombre: 'Juan',
      apellidos: 'Pérez',
    });
    await db.crearEntidad('persona', proyecto.id, {
      nombre: 'Juan',
      apellidos: 'Pérez',
    });

    const { tokens } = extraerTokensEntidades('[[PE:Pérez, Juan]]');
    const resultado = await db.crearEntidadesDesdeTokens(proyecto.id, tokens);
    assert.equal(resultado.creadas.persona, 0);
    assert.equal(resultado.existentes.persona, 0);
    assert.equal(resultado.ambiguos.length, 1);
    assert.equal(resultado.ambiguos[0].tipo, 'persona');
    assert.equal(resultado.ambiguos[0].candidatos.length, 2);
    assert.equal(resultado.total, 1);
    assert.equal((await db.listarEntidades('persona', proyecto.id)).length, 2);
  } finally {
    await limpiar(ruta);
  }
});

test('Migración V12: rellena el resumen de bloques creados en una base V11', async () => {
  const ruta = rutaTemporal('migracion-v11');
  try {
    await db.conectar({ motor: 'sqlite', ruta });
    const proyecto = await db.crearProyecto({ nombre: 'Migración V11' });
    const fuente = await db.crearEntidad('fuente', proyecto.id, { titulo: 'Fuente' });
    const bloque = await db.crearBloqueRegistro(fuente.id, {
      tipo: 'Actas, acuerdos y resoluciones',
    });
    await db.actualizarBloqueRegistro(bloque.id, {
      valores: { f1: 'Acta pendiente', f8: 'SIG-V11' },
    });
    await db.pool.query(
      'UPDATE bloques_registro SET titulo = NULL, signatura = NULL WHERE id = ?',
      [bloque.id]
    );
    await db.pool.query('PRAGMA user_version = 11');

    await db.conectar({ motor: 'sqlite', ruta });
    const [resumen] = await db.listarBloquesResumen(fuente.id);
    assert.equal(resumen.titulo, 'Acta pendiente');
    assert.equal(resumen.signatura, 'SIG-V11');
  } finally {
    await limpiar(ruta);
  }
});
