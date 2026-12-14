'use strict';

/* H-IMAGO · Coincidencias
   Vista de todas las posibles coincidencias registradas en las fichas de
   entidades, agrupadas por tipo y ordenadas alfabéticamente dentro de cada
   grupo. */

MODULOS.coincidencias = (() => {
  const TIPOS = [
    { clave: 'persona', etiqueta: 'Personas' },
    { clave: 'institucion', etiqueta: 'Instituciones' },
    { clave: 'lugar', etiqueta: 'Lugares' },
    { clave: 'patrimonio', etiqueta: 'Patrimonios' },
  ];
  const TIPO_POR_CLAVE = Object.fromEntries(TIPOS.map((tipo) => [tipo.clave, tipo]));

  let cont = null;
  let proyecto = null;
  let generacion = 0;

  function nombreVisible(tipo, fila, id) {
    if (!fila) return `Ficha eliminada #${id}`;
    if (tipo === 'persona') {
      return [fila.nombre, fila.apellidos].filter(Boolean).join(' ')
        || fila.identificador || `#${fila.id}`;
    }
    return fila.nombre || fila.identificador || `#${fila.id}`;
  }

  function claveAlfabetica(tipo, fila, id) {
    if (!fila) return `\uffff${id}`;
    if (tipo === 'persona') {
      return [fila.apellidos, fila.nombre].filter(Boolean).join(', ')
        || fila.identificador || '';
    }
    return fila.nombre || fila.identificador || '';
  }

  function claveCaso(tipo, caso) {
    const a = claveAlfabetica(tipo, caso.a, caso.entidad_a);
    const b = claveAlfabetica(tipo, caso.b, caso.entidad_b);
    return a.localeCompare(b, 'es', { sensitivity: 'base' }) <= 0 ? a : b;
  }

  function actualizarCuenta(total) {
    const cuenta = document.querySelector('[data-cuenta="coincidencias"]');
    if (!cuenta) return;
    cuenta.textContent = total ? String(total) : '';
    cuenta.title = total === 1
      ? '1 coincidencia registrada'
      : `${total} coincidencias registradas`;
  }

  function crearEntidadBoton(tipo, fila, id) {
    const boton = el('button', 'coincidencia-entidad', nombreVisible(tipo, fila, id));
    boton.type = 'button';
    boton.title = fila ? 'Abrir la ficha' : 'La ficha ya no existe';
    boton.disabled = !fila;
    boton.addEventListener('click', () => {
      if (fila && typeof navegarARegistro === 'function') navegarARegistro(tipo, id);
    });
    return boton;
  }

  function crearCaso(caso) {
    const item = el('article', 'coincidencia-caso');
    const cab = el('div', 'coincidencia-caso-cab');
    cab.append(
      crearEntidadBoton(caso.tipo, caso.a, caso.entidad_a),
      el('span', 'coincidencia-separador', '↔'),
      crearEntidadBoton(caso.tipo, caso.b, caso.entidad_b)
    );
    item.appendChild(cab);

    const ids = [caso.a?.identificador, caso.b?.identificador].filter(Boolean);
    if (ids.length) {
      item.appendChild(el('div', 'coincidencia-identificadores', ids.join(' · ')));
    }
    if (caso.notas) {
      item.appendChild(el('p', 'coincidencia-notas', caso.notas));
    }
    const fecha = caso.fecha_creacion ? formatearFecha(caso.fecha_creacion) : '';
    item.appendChild(el('div', 'coincidencia-meta', fecha
      ? `Registrada el ${fecha}`
      : 'Coincidencia registrada'));
    return item;
  }

  async function cargar() {
    const filas = await llamar(api.coincidenciaListar(proyecto.id));
    const tipos = [...new Set(filas.map((coincidencia) => coincidencia.tipo))]
      .filter((tipo) => TIPO_POR_CLAVE[tipo]);
    const mapas = {};
    await Promise.all(tipos.map(async (tipo) => {
      const entidades = await llamar(api.entidadListarResumen(tipo, proyecto.id));
      mapas[tipo] = new Map(entidades.map((fila) => [Number(fila.id), fila]));
    }));
    return filas
      .filter((coincidencia) => TIPO_POR_CLAVE[coincidencia.tipo])
      .map((coincidencia) => ({
        ...coincidencia,
        a: mapas[coincidencia.tipo]?.get(Number(coincidencia.entidad_a)) || null,
        b: mapas[coincidencia.tipo]?.get(Number(coincidencia.entidad_b)) || null,
      }));
  }

  function agrupar(casos) {
    return TIPOS.map((tipo) => {
      const delTipo = casos
        .filter((caso) => caso.tipo === tipo.clave)
        .sort((x, y) => {
          const cmp = claveCaso(tipo.clave, x)
            .localeCompare(claveCaso(tipo.clave, y), 'es', { sensitivity: 'base' });
          if (cmp) return cmp;
          const aX = claveAlfabetica(tipo.clave, x.a, x.entidad_a);
          const aY = claveAlfabetica(tipo.clave, y.a, y.entidad_a);
          const cmpA = aX.localeCompare(aY, 'es', { sensitivity: 'base' });
          if (cmpA) return cmpA;
          return claveAlfabetica(tipo.clave, x.b, x.entidad_b)
            .localeCompare(claveAlfabetica(tipo.clave, y.b, y.entidad_b), 'es', {
              sensitivity: 'base',
            });
        });
      return { ...tipo, casos: delTipo };
    }).filter((grupo) => grupo.casos.length);
  }

  function render(casos) {
    cont.innerHTML = '';
    const pagina = el('div', 'coincidencias-pagina');
    const cabecera = el('header', 'coincidencias-cabecera');
    const titulos = el('div', 'coincidencias-titulos');
    titulos.appendChild(el('h2', 'coincidencias-titulo', 'Coincidencias'));
    titulos.appendChild(el('p', 'coincidencias-subtitulo',
      'Posibles coincidencias registradas en las fichas, agrupadas por tipo de entidad y ordenadas alfabéticamente.'));
    cabecera.appendChild(titulos);
    const btnActualizar = el('button', 'btn btn-mini', '↻ Actualizar');
    btnActualizar.type = 'button';
    btnActualizar.title = 'Volver a cargar las coincidencias';
    btnActualizar.addEventListener('click', () => cargarYRenderizar(generacion));
    cabecera.appendChild(btnActualizar);
    pagina.appendChild(cabecera);

    const total = casos.length;
    const grupos = agrupar(casos);
    const resumen = el('div', 'coincidencias-resumen');
    resumen.appendChild(el('span', 'coincidencias-total',
      total === 1 ? '1 coincidencia' : `${total} coincidencias`));
    if (grupos.length) {
      resumen.appendChild(el('span', 'coincidencias-reparto',
        grupos.map((grupo) => `${grupo.etiqueta}: ${grupo.casos.length}`).join(' · ')));
    }
    pagina.appendChild(resumen);

    if (!total) {
      pagina.appendChild(el('div', 'vacio', 'No hay coincidencias registradas en las fichas.'));
    } else {
      const contenedorGrupos = el('div', 'coincidencias-grupos');
      for (const grupo of grupos) {
        const seccion = el('section', 'coincidencias-grupo');
        const cab = el('div', 'coincidencias-grupo-cab');
        cab.appendChild(el('h3', 'coincidencias-grupo-titulo', grupo.etiqueta));
        cab.appendChild(el('span', 'coincidencias-grupo-cuenta',
          grupo.casos.length === 1 ? '1 caso' : `${grupo.casos.length} casos`));
        seccion.appendChild(cab);
        for (const caso of grupo.casos) seccion.appendChild(crearCaso(caso));
        contenedorGrupos.appendChild(seccion);
      }
      pagina.appendChild(contenedorGrupos);
    }
    cont.appendChild(pagina);
    actualizarCuenta(total);
  }

  async function cargarYRenderizar(miGeneracion) {
    if (!cont) return;
    cont.innerHTML = '';
    cont.appendChild(el('div', 'pista', 'Cargando coincidencias…'));
    try {
      const casos = await cargar();
      if (miGeneracion !== generacion || !cont) return;
      render(casos);
    } catch (err) {
      if (miGeneracion !== generacion || !cont) return;
      cont.innerHTML = '';
      const fallo = el('div', 'vacio error',
        `No se pudieron cargar las coincidencias: ${err.message}`);
      const btnReintentar = el('button', 'btn btn-mini', 'Reintentar');
      btnReintentar.type = 'button';
      btnReintentar.addEventListener('click', () => cargarYRenderizar(generacion));
      fallo.appendChild(btnReintentar);
      cont.appendChild(fallo);
    }
  }

  async function montar(contenedor, proy) {
    const miGeneracion = ++generacion;
    cont = contenedor;
    proyecto = proy;
    await cargarYRenderizar(miGeneracion);
  }

  function desmontar() {
    generacion++;
    cont = null;
    proyecto = null;
  }

  return { montar, desmontar };
})();
