'use strict';

/* H-IMAGO · Resumen identificativo de los BLOQUES DE REGISTRO.
   Extrae TÍTULO y SIGNATURA de la sección REGISTRO usando el mismo esquema
   declarativo que el editor, para poder mostrarlos en los listados ligeros
   sin enviar el JSON completo al renderer. */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const FORMULARIOS_BLOQUES = require('../src/js/modulos/formularios-bloques.js');
let esquemasAjustados = null;

/* Los formularios generados se completan en el renderer con ajustes locales
   (por ejemplo, el clon de EDICTOS). Se aplican también aquí para que el
   resumen identificativo funcione con todos los tipos visibles. */
function cargarEsquemas() {
  if (esquemasAjustados) return esquemasAjustados;
  try {
    const ruta = path.join(__dirname, '..', 'src', 'js', 'modulos', 'ajustes-bloques.js');
    const contexto = { window: { FORMULARIOS_BLOQUES } };
    vm.runInNewContext(fs.readFileSync(ruta, 'utf8'), contexto, { filename: ruta });
    esquemasAjustados = contexto.window.FORMULARIOS_BLOQUES || FORMULARIOS_BLOQUES;
  } catch (err) {
    console.warn(`[registro-bloques] No se pudieron aplicar los ajustes: ${err.message}`);
    esquemasAjustados = FORMULARIOS_BLOQUES;
  }
  return esquemasAjustados;
}

function datosRegistro(esquema, datos) {
  const valores = datos?.valores || {};
  const bloques = esquema?.bloques || [];
  const salida = { titulo: '', signatura: '' };
  const valorDe = (campo) => {
    const valor = valores[campo.id];
    return valor == null ? '' : String(valor).trim();
  };
  let enRegistro = false;
  for (const bloque of bloques) {
    if (bloque.tipo === 'seccion') {
      const nombre = String(bloque.titulo || '').trim().toUpperCase();
      if (nombre === 'REGISTRO') enRegistro = true;
      else if (enRegistro) break;
      continue;
    }
    if (!enRegistro || bloque.tipo !== 'campos') continue;
    for (const campo of bloque.campos || []) {
      const nombre = String(campo.nombre || '').trim().toUpperCase();
      if (!salida.titulo && (nombre === 'TÍTULO' || nombre === 'TITULO')) {
        salida.titulo = valorDe(campo);
      }
      if (!salida.signatura && nombre === 'SIGNATURA') {
        salida.signatura = valorDe(campo);
      }
    }
  }
  return salida;
}

/** Devuelve { titulo, signatura } de un bloque guardado. */
function resumenBloqueRegistro(tipo, datos) {
  if (!tipo || !datos || typeof datos !== 'object' || Array.isArray(datos)) {
    return { titulo: '', signatura: '' };
  }
  const esquema = cargarEsquemas()[tipo];
  if (!esquema) return { titulo: '', signatura: '' };
  return datosRegistro(esquema, datos);
}

module.exports = { datosRegistro, resumenBloqueRegistro };
