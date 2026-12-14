'use strict';

/* H-IMAGO · Comparación de versiones para la comprobación manual de
   actualizaciones. Acepta versiones tipo «0.0.30», «v0.0.30» y las variantes
   experimentales «0.0.30-p», «0.0.31-x». Una versión estable es posterior a
   sus variantes experimentales con el mismo número base. */

function analizarVersion(valor) {
  const texto = String(valor == null ? '' : valor).trim().replace(/^v/i, '');
  const coincidencia = /^(\d+)\.(\d+)\.(\d+)(?:[._-]([0-9A-Za-z.-]+))?$/.exec(texto);
  if (!coincidencia) return null;
  return {
    base: [Number(coincidencia[1]), Number(coincidencia[2]), Number(coincidencia[3])],
    pre: coincidencia[4]
      ? coincidencia[4].split(/[.-]/).filter(Boolean)
      : [],
  };
}

function compararSegmento(a, b) {
  const na = /^\d+$/.test(a);
  const nb = /^\d+$/.test(b);
  if (na && nb) {
    const diferencia = Number(a) - Number(b);
    return diferencia === 0 ? 0 : (diferencia > 0 ? 1 : -1);
  }
  if (na !== nb) return na ? -1 : 1;
  const diferencia = String(a).localeCompare(String(b), 'en', { sensitivity: 'base' });
  return diferencia === 0 ? 0 : (diferencia > 0 ? 1 : -1);
}

function compararVersiones(a, b) {
  const va = analizarVersion(a);
  const vb = analizarVersion(b);
  if (!va || !vb) return 0;
  for (let i = 0; i < 3; i++) {
    if (va.base[i] !== vb.base[i]) return va.base[i] > vb.base[i] ? 1 : -1;
  }
  if (!va.pre.length && !vb.pre.length) return 0;
  if (!va.pre.length) return 1;
  if (!vb.pre.length) return -1;
  const total = Math.max(va.pre.length, vb.pre.length);
  for (let i = 0; i < total; i++) {
    if (va.pre[i] === undefined) return -1;
    if (vb.pre[i] === undefined) return 1;
    const comparacion = compararSegmento(va.pre[i], vb.pre[i]);
    if (comparacion) return comparacion;
  }
  return 0;
}

module.exports = { compararVersiones, analizarVersion };
