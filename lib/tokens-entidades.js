'use strict';

/* H-IMAGO · Tokens de entidades dentro de los cuadernos de transcripción.
   Sintaxis:
     [[PE:Apellidos, Nombres]]
     [[IN:Nombre]]
     [[LU:Nombre]]
     [[PA:Nombre]]
   El parser es puro y compartido por el proceso principal y la capa de datos. */

const TIPOS_TOKEN = Object.freeze({
  PE: 'persona',
  IN: 'institucion',
  LU: 'lugar',
  PA: 'patrimonio',
});

const MAX_TOKENS = 500;
const MAX_NOMBRE = 255;
const PATRON = /\[\[(PE|IN|LU|PA):([^[\]\r\n]{1,300})\]\]/g;

function normalizarTexto(valor) {
  return String(valor == null ? '' : valor).replace(/\s+/g, ' ').trim();
}

/** Clave de comparación sin distinguir mayúsculas ni tildes. */
function normalizarClave(valor) {
  return normalizarTexto(valor)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function dividirPersona(texto) {
  const contenido = normalizarTexto(texto);
  const coma = contenido.indexOf(',');
  if (coma === -1) return { apellidos: '', nombre: contenido };
  return {
    apellidos: contenido.slice(0, coma).trim(),
    nombre: contenido.slice(coma + 1).trim(),
  };
}

/**
 * Extrae los tokens válidos de un texto.
 * Devuelve { tokens, invalidos }; los tokens repetidos se deduplican.
 */
function extraerTokensEntidades(texto, opciones = {}) {
  const fuente = String(texto == null ? '' : texto);
  const deduplicar = opciones.deduplicar !== false;
  const tokens = [];
  const invalidos = [];
  const vistos = new Set();
  PATRON.lastIndex = 0;

  let coincidencia;
  while ((coincidencia = PATRON.exec(fuente))) {
    const tipo = TIPOS_TOKEN[coincidencia[1]];
    const contenido = normalizarTexto(coincidencia[2]);

    if (!contenido) {
      invalidos.push({ tipo, bruto: coincidencia[0], motivo: 'vacío' });
      continue;
    }

    let apellidos = '';
    let nombre = '';
    if (tipo === 'persona') {
      ({ apellidos, nombre } = dividirPersona(contenido));
    } else {
      nombre = contenido;
    }

    if (!apellidos && !nombre) {
      invalidos.push({ tipo, bruto: coincidencia[0], motivo: 'sin nombre' });
      continue;
    }
    if (apellidos.length > MAX_NOMBRE || nombre.length > MAX_NOMBRE) {
      invalidos.push({ tipo, bruto: coincidencia[0], motivo: 'nombre demasiado largo' });
      continue;
    }

    const clave = `${tipo}\u0000${normalizarClave(apellidos)}\u0000${normalizarClave(nombre)}`;
    if (deduplicar && vistos.has(clave)) continue;
    vistos.add(clave);
    tokens.push({
      tipo,
      etiqueta: coincidencia[1],
      apellidos,
      nombre,
      bruto: coincidencia[0],
      posicion: coincidencia.index,
    });
  }

  return { tokens, invalidos };
}

const API_TOKENS_ENTIDADES = {
  TIPOS_TOKEN,
  MAX_TOKENS,
  MAX_NOMBRE,
  normalizarTexto,
  normalizarClave,
  dividirPersona,
  extraerTokensEntidades,
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = API_TOKENS_ENTIDADES;
}
if (typeof globalThis !== 'undefined' && globalThis.window) {
  globalThis.window.TokensEntidades = API_TOKENS_ENTIDADES;
}
