'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Database } = require('node-sqlite3-wasm');
const db = require('../db/database');

test('SQLite: crea una copia de seguridad consistente', async () => {
  const directorio = fs.mkdtempSync(path.join(os.tmpdir(), 'himago-respaldo-'));
  const origen = path.join(directorio, 'origen.db');
  const destino = path.join(directorio, 'copia.db');
  try {
    await db.conectar({ motor: 'sqlite', ruta: origen });
    await db.crearProyecto({ nombre: 'Proyecto de prueba' });
    await db.pool.respaldo(destino);
    assert.equal(fs.existsSync(destino), true);

    const copia = new Database(destino, { fileMustExist: true, readOnly: true });
    try {
      const proyectos = copia.all('SELECT nombre FROM proyectos');
      assert.equal(proyectos.length, 1);
      assert.equal(proyectos[0].nombre, 'Proyecto de prueba');
    } finally {
      copia.close();
    }
  } finally {
    try { await db.pool?.end(); } catch { /* ya cerrada */ }
    for (const sufijo of ['', '-wal', '-shm']) {
      try { fs.rmSync(`${origen}${sufijo}`, { force: true }); } catch { /* nada */ }
      try { fs.rmSync(`${destino}${sufijo}`, { force: true }); } catch { /* nada */ }
    }
    fs.rmSync(directorio, { recursive: true, force: true });
  }
});
