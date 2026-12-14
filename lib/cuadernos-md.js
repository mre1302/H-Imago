'use strict';

/* H-IMAGO · Formato Markdown de los cuadernos de transcripción.
   La cabecera es un comentario HTML con JSON para no alterar el contenido:
   solo los archivos creados por H-IMAGO llevan esta marca. El cuerpo se
   exporta con la misma numeración de líneas y los mismos cortes de folio
   que se ven en el editor. */

const MARCA = 'H-IMAGO-CUADERNO';
const VERSION = 1;
const CABECERA = /^<!--\s*H-IMAGO-CUADERNO\s+v(\d+)\s*\r?\n([\s\S]*?)\r?\n-->\r?\n?/;
const MAX_TITULO = 400;
const MAX_SIGNATURA = 255;
const LINEA_NUMERADA = /^\s*(?:F\d+ · )?\d+\s*│\s?(.*)$/;
const CABECERA_FOJA = /^### (?:FOJA|FOLIO) \d+\s*$/;

function normalizarFojas(valor) {
  if (!Array.isArray(valor)) return [];
  return [...new Set(
    valor
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 1)
  )].sort((a, b) => a - b);
}

/** Desplaza cada corte a la primera línea con contenido desde el corte.
    Así los folios consecutivos separados solo por líneas vacías se reducen
    a uno y la etiqueta cae sobre el texto, no sobre el separador vacío. */
function cortesFolioEfectivos(contenido, fojas) {
  const lineas = String(contenido ?? '').split('\n');
  const solicitados = normalizarFojas(fojas)
    .filter((n) => n >= 1 && n <= lineas.length);
  const efectivos = new Set();
  for (const corte of solicitados) {
    let indice = Math.max(1, corte) - 1;
    while (indice < lineas.length && String(lineas[indice]).trim() === '') indice++;
    if (indice >= lineas.length) indice = lineas.length - 1;
    const numero = indice + 1;
    if (numero > 1) efectivos.add(numero);
  }
  return [...efectivos].sort((a, b) => a - b);
}

/** Etiquetas de numeración de cada línea lógica del cuaderno. */
function etiquetasLineas(contenido, fojas) {
  const lineas = String(contenido ?? '').split('\n');
  const cortes = new Set(cortesFolioEfectivos(contenido, fojas));
  let foja = 1;
  let linea = 0;
  const etiquetas = [];
  for (let i = 1; i <= lineas.length; i++) {
    const corte = i !== 1 && cortes.has(i);
    if (corte) { foja++; linea = 0; }
    linea++;
    etiquetas.push({
      etiqueta: foja > 1 && corte ? `F${foja} · ${linea}` : String(linea),
      foja,
      corte,
    });
  }
  return etiquetas;
}

function cuerpoNumerado(contenido, fojas) {
  const lineas = String(contenido ?? '').split('\n');
  const etiquetas = etiquetasLineas(contenido, fojas);
  const ancho = Math.max(1, ...etiquetas.map((item) => item.etiqueta.length));
  const salida = [];
  let fojaActual = 1;
  etiquetas.forEach((item, i) => {
    if (item.foja !== fojaActual) {
      salida.push(`### FOLIO ${item.foja}`);
      fojaActual = item.foja;
    }
    salida.push(`${item.etiqueta.padStart(ancho)} │ ${lineas[i]}`);
  });
  return salida.join('\n');
}

function desnumerarContenido(texto) {
  if (texto === '') return '';
  const salida = [];
  for (const linea of String(texto).split('\n')) {
    if (CABECERA_FOJA.test(linea)) continue;
    const coincidencia = LINEA_NUMERADA.exec(linea);
    if (!coincidencia) {
      throw new Error('El cuaderno numerado no tiene un formato válido.');
    }
    salida.push(coincidencia[1]);
  }
  return salida.join('\n');
}

function serializarCuaderno(cuaderno) {
  const datos = cuaderno || {};
  /* La base devuelve 0/1; la UI usa booleanos. Sin dato, se conserva el
     comportamiento histórico numerado. */
  const numerada = datos.numerada == null
    ? true
    : Boolean(Number(datos.numerada));
  const meta = {
    formato: 'h-imago-cuaderno',
    version: VERSION,
    titulo: String(datos.titulo || '').trim(),
    signatura: String(datos.signatura || '').trim(),
    fojas: normalizarFojas(datos.fojas),
    numerada,
    entidades: Boolean(datos.entidades),
  };
  const cabecera = `<!-- ${MARCA} v${VERSION}\n${JSON.stringify(meta)}\n-->`;
  const cuerpo = numerada
    ? cuerpoNumerado(datos.contenido, meta.fojas)
    : String(datos.contenido == null ? '' : datos.contenido);
  return `${cabecera}\n${cuerpo}`;
}

function parsearCuaderno(texto) {
  const limpio = String(texto ?? '').replace(/^\uFEFF/, '');
  const coincidencia = CABECERA.exec(limpio);
  if (!coincidencia) {
    throw new Error('El archivo no es un cuaderno exportado por H-IMAGO.');
  }
  const version = Number(coincidencia[1]);
  if (version !== VERSION) {
    throw new Error(`Versión de cuaderno no soportada: ${coincidencia[1]}.`);
  }
  let meta;
  try {
    meta = JSON.parse(coincidencia[2]);
  } catch {
    throw new Error('La cabecera del cuaderno no contiene datos válidos.');
  }
  if (!meta || meta.formato !== 'h-imago-cuaderno') {
    throw new Error('El archivo no es un cuaderno exportado por H-IMAGO.');
  }
  const titulo = String(meta.titulo ?? '').trim();
  const signatura = String(meta.signatura ?? '').trim();
  if (titulo.length > MAX_TITULO) {
    throw new Error(`El título del cuaderno es demasiado largo (máximo ${MAX_TITULO} caracteres).`);
  }
  if (signatura.length > MAX_SIGNATURA) {
    throw new Error(`La signatura del cuaderno es demasiado larga (máximo ${MAX_SIGNATURA} caracteres).`);
  }
  const cuerpo = limpio.slice(coincidencia[0].length);
  const numerada = meta.numerada === true || Number(meta.numerada) === 1;
  return {
    titulo,
    signatura,
    fojas: normalizarFojas(meta.fojas),
    numerada,
    entidades: meta.entidades === true || Number(meta.entidades) === 1,
    contenido: numerada ? desnumerarContenido(cuerpo) : cuerpo,
  };
}

module.exports = {
  serializarCuaderno,
  parsearCuaderno,
  normalizarFojas,
  etiquetasLineas,
  cuerpoNumerado,
};
