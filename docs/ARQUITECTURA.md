# Arquitectura de H-IMAGO

## Capas

| Capa | Archivos | Responsabilidad |
|---|---|---|
| Proceso principal | `main.js`, `preload.js` | Ventana, IPC seguro, configuración persistente y diálogos nativos |
| Definiciones de datos | `db/definiciones.js` | Tipos de entidad, campos, prefijos de identificador y normalización de relaciones |
| Esquema compartido | `db/columnas-nuevas.js` | Definición única de columnas de migración para SQLite y MySQL |
| Fachada de datos | `db/database.js` | CRUD, proyectos, relaciones, importación/exportación y transacciones |
| Motor SQLite | `db/sqlite.js`, `db/sqlite-worker.js` | Pool serializado con `node-sqlite3-wasm`, ejecutado en un hilo de trabajo; esquema y migraciones locales |
| Fechas legadas | `db/fechas-legadas.js` | Extracción segura de años y rangos de los campos de texto antiguos |
| Esquema MySQL | `db/mysql-esquema.js` | Esquema y migraciones de MySQL/MariaDB |
| Referencias de bloques | `db/bloques-referencias.js` | Remapeo de entidades dentro del JSON de los bloques |
| Copias de seguridad | `db/respaldo.js` | Copia previa a migraciones MySQL con `mysqldump` |
| Reglas de automatización | `db/relaciones-automaticas.js` | Generación y reconciliación de relaciones `AUTOMATIZADA`/`EDITADA` |
| Búsqueda general | `db/busqueda.js`, `src/js/modulos/busqueda.js` | Normalización, puntuación, fragmentos, índice del proyecto y filtros por tipo |
| Coincidencias | `src/js/modulos/coincidencias.js` | Todos los casos registrados, agrupados por tipo de entidad y ordenados alfabéticamente |
| Análisis RSH | `lib/analisis-rsh/`, `db/analisis-rsh-worker.js`, `src/js/modulos/analisis-rsh-ui.js` | Red analítica opcional, métricas, Leiden vendorizado, worker y panel de resultados |
| Renderer | `src/js/` y `src/js/modulos/` | Índice, fichas, relaciones, grafo, mapa, búsqueda, fechas y bloques |
| Autoprueba | `scripts/autoprueba.js` | Recorrido automatizado de la interfaz; no se empaqueta en producción |

## Flujo de los formularios de bloques

1. La fuente funcional es un ODS local que no se distribuye con el repositorio:
   en los 25 formularios, la sección REGISTRO empieza con **TÍTULO** y
   **SIGNATURA** inmediatamente a su derecha.
2. `scripts/generar-formularios-bloques.py` lee el ODS y genera
   `src/js/modulos/formularios-bloques.js`.
3. Los identificadores de campo se toman del ledger versionado
   `docs/formularios-bloques-ids.json`, incluido en el repositorio: cada clave
   `formulario::NOMBRE::ocurrencia` conserva su id aunque se reordenen o
   inserten campos en el ODS; los nombres nuevos reciben el siguiente id libre
   del formulario, de modo que los datos guardados y las reglas de
   automatización nunca pierden su referencia.
4. El generador normaliza y valida los anchos de la línea REGISTRO
   (TÍTULO 10 · SIGNATURA 2 · LUGAR 2 · INSTITUCIÓN o PARROQUIA 4).
5. El módulo generado es declarativo: secciones, campos, personas,
   patrimonios y grupos repetibles.
6. `src/js/modulos/bloques-registro.js` interpreta ese esquema y construye el
   editor; `db/relaciones-automaticas.js` aplica las reglas del bloque.

**No se debe editar `formularios-bloques.js` a mano**: cualquier cambio se hace
en el ODS local y se regenera con:

```bash
python3 scripts/generar-formularios-bloques.py
```

El generador requiere el ODS local, que no se incluye en el repositorio; el
ledger de identificadores sí se distribuye para conservar la compatibilidad de
los datos.

> **Nota de la copia experimental:** esta rama añade las migraciones v11
> (`titulo` y `signatura` en cuadernos y bloques de registro) y v12 (modos
> `numerada` y `entidades` de los cuadernos) y conserva el ledger versionado
> `docs/formularios-bloques-ids.json` para la generación de formularios. La
> fuente ODS de trabajo no se distribuye en el repositorio.

## Cuadernos y tokens de entidad

El botón **ENTIDADES** del editor de cuadernos activa un modo manual de creación
de entidades. `lib/tokens-entidades.js` extrae los tokens
`[[PE:Apellidos, Nombres]]`, `[[IN:Nombre]]`, `[[LU:Nombre]]` y
`[[PA:Nombre]]`; el proceso principal valida el texto y
`db.crearEntidadesDesdeTokens` crea las entidades que aún no existan, reutiliza
una única coincidencia por nombre normalizado y evita duplicados dentro del
mismo lote. Si el nombre coincide con varias fichas, no elige ni fusiona
ninguna: devuelve el caso como ambiguo y la interfaz avisa para resolverlo
manualmente. La leyenda de tokens se renderiza como botones: al pulsar uno se
inserta la plantilla en la posición del cursor y se selecciona el texto de
ejemplo para sustituirlo directamente. Los tokens permanecen en la
transcripción. Sin el botón activo, el texto del cuaderno no se interpreta.

La vista de lectura se abre al pulsar el título del cuaderno. Respeta los modos
persistidos del cuaderno (`numerada` y `entidades`): muestra numeración y cortes
de folio cuando `numerada` está activo, y resuelve los tokens contra las
entidades existentes, coloreándolos por tipo y enlazando cada aparición con su
ficha cuando hay una única coincidencia; si hay varias, la aparición se marca
como ambigua. Los cortes de folio se desplazan a la primera línea con
texto desde el corte; así los folios consecutivos separados solo por líneas
vacías se reducen a uno y la etiqueta cae sobre el contenido. Apagar **NUMERAR
LÍNEAS** y guardar desactiva también la numeración y los folios en la lectura y
en el Markdown exportado, y borra la configuración de folios: al reactivar el
modo la numeración empieza de cero. **BACKSPACE** al inicio de una línea con
folio elimina ese corte y desplaza los posteriores. Sin esos modos, el texto se
muestra plano. La misma vista ofrece la impresión del texto sin modificar el
cuaderno; el Markdown exportado aplica la misma decisión entre texto plano y
texto numerado.

## Bloques de registro: documento e impresión

El **TÍTULO** de cada tarjeta de BLOQUES DE REGISTRO (y la acción **VER**) carga
el bloque bajo demanda y lo representa como documento de solo lectura: cabecera
con título, signatura y contexto, secciones y campos, personas, patrimonios,
instituciones y grupos repetibles, resolviendo las referencias a entidades por
su nombre. El tipo de bloque no abre la visualización. No se crean campos de
formulario en esta vista. **IMPRIMIR** reutiliza el mismo
documento en `#zona-impresion`, de modo que la impresión conserva la estructura
documental en lugar del formulario. El editor sigue disponible con **EDITAR** y
mantiene sus acciones de guardado, importación, descarga y eliminación.

## Migraciones

`db/columnas-nuevas.js` es la fuente única de las columnas añadidas por las
migraciones. Cada entrada declara el tipo para SQLite y para MySQL/MariaDB.
Ambos motores construyen sus listas desde ahí; la prueba
`Esquema: SQLite contiene todas las columnas de la definición compartida`
verifica que la base local recibe todas las columnas declaradas.

Antes de migrar, SQLite crea una copia consistente con `VACUUM INTO` y MySQL
intenta un `mysqldump` asíncrono; si la copia falla, la migración se detiene
para no perder datos. Las copias antiguas se podan y ambas migraciones son
idempotentes: las columnas existentes se omiten.

La versión 9 añade `bloque_referencias`, un índice normalizado de las entidades
citadas por el JSON de los bloques. Se mantiene al guardar/importar/fusionar y
se usa para limpiar o remapear referencias sin escanear `LONGTEXT` con `LIKE`.

La versión 10 normaliza las coincidencias y las posiciones de los cuadernos,
elimina relaciones reflexivas derivadas y referencias a bloques inexistentes, y
crea índices únicos para el par de coincidencia y para `(fuente_id, posicion)`.
Los índices únicos se crean después de reparar UUID/exclusiones duplicados; si
no es posible, se deja un índice no único y se avisa para no impedir el arranque.

La página de FUENTES pide listados resumen de cuadernos y bloques (metadatos y
vista previa, sin transcripciones ni JSON completos). La transcripción y el
contenido editable se cargan bajo demanda con `cuaderno:obtener` y
`bloque:obtener`; los autocompletados de bloques se calculan en el proceso
principal (`bloque:sugerencias`) para no transferir todos los JSON.

## Búsqueda general

`db/database.js` construye bajo demanda un corpus por proyecto con entidades,
relaciones (con nombres y fuentes vinculadas), bloques de registro, cuadernos y
coincidencias. El corpus se normaliza sin tildes y se cachea por proyecto; cada
escritura lo invalida mediante una generación, de modo que una consulta nunca
devuelve datos anteriores a la última edición. La sección de búsqueda lo
reconstruye al entrar y cuando se pulsa «Actualizar índice». La consulta se
descompone en palabras (todas deben aparecer) y se
puntúa con más peso en el título que en el cuerpo. `db/busqueda.js` concentra
la normalización, la puntuación y la extracción de fragmentos resaltados.

Los filtros son dos: tipos de entidad (chips) y tipo de relación (selector
agrupado por categoría). Si hay un filtro activo, los resultados se limitan a
esa categoría; sin filtros, la búsqueda recorre todo el corpus. Las
transcripciones se buscan en `cuadernos.contenido`; la columna heredada
`fuentes.transcripcion` no se indexa porque el formulario ya no la usa.

## Coincidencias

La sección **Coincidencias** del menú de ANÁLISIS reúne todos los casos
registrados desde el bloque «Fusiones y coincidencias» de las fichas. Consulta
`coincidencia:listar` y carga únicamente los resúmenes de los tipos presentes
para resolver nombre e identificador de ambas fichas. Los casos se agrupan por
tipo de entidad (Personas, Instituciones, Lugares y Patrimonios) y se ordenan
alfabéticamente dentro de cada grupo por la primera ficha del par. Cada caso
enlaza con sus dos fichas, muestra las notas y la fecha de registro; el contador
del menú usa la estadística `coincidencias` del proyecto. La vista se actualiza
al entrar, con el botón «Actualizar» y cuando se registra o elimina una
coincidencia desde una ficha.

## Copias, diagnóstico, mapas y actualizaciones

`main.js` crea copias manuales de la base conectada mediante `db:respaldo`.
En SQLite la copia usa `VACUUM INTO`; en MySQL/MariaDB se usa `mysqldump`. No
hay copias automáticas, temporizadores ni tareas periódicas: la decisión de
copiar queda siempre en manos de la persona que investiga. El diagnóstico copia
al portapapeles versión, Electron, sistema, motor y ruta de la base, y sandbox.

La configuración incorpora `mapaTiles` y `mapaAtribucion`. La plantilla debe
usar HTTPS y contener `{z}`, `{x}` e `{y}`; el georreferenciador la aplica con
OpenStreetMap como valor por defecto. La CSP de `proyecto.html` permite imágenes
HTTPS para admitir proveedores de teselas alternativos.

La comprobación de actualizaciones es exclusivamente manual desde la pantalla
de inicio. Consulta la última publicación de GitHub y, si la etiqueta es
superior a la versión instalada, ofrece abrir la página de descarga. No hay
temporizador ni consulta automática al arrancar. `lib/actualizaciones.js`
compara la parte numérica y los sufijos experimentales, de modo que una versión
estable `0.0.30` es posterior a `0.0.30-p`.

Si el almacén de claves del sistema solo ofrece `basic_text`, la contraseña
MySQL no se persiste: se mantiene en memoria durante la sesión y se retira del
archivo de configuración.

## Vista de grafo

La vista combina el lienzo con una barra de estado permanente y varias capas
opcionales:

- **Articulación visual**: nodos con forma por tipo (círculo, cuadrado,
  triángulo y rombo) y flechas de dirección. Las relaciones paralelas se
  agrupan en un vínculo con grosor proporcional; el panel permite ver el
  desglose y desagregar el par en el lienzo. Las relaciones simétricas se
  dibujan con flecha en ambos sentidos según [NRELACIONES](NRELACIONES.md).
- **Filtros**: los botones **Entidades**, **Relaciones** y **Temporalidad**
  despliegan sus controles en un mismo espacio; son mutuamente excluyentes y
  se contraen al volver a pulsar el botón activo.
- **Datos de entidad**: grafo y RSH reciben solo nombre, apellidos,
  identificador, género —en personas— o tipo —en instituciones, lugares y
  patrimonios— y notas. Años, ocupación, coordenadas y propietario no se
  exponen en estas vistas; su información relacional llega por RELACIONES.
- **Inspección**: selección de nodos y vínculos; el panel muestra ID, notas,
  fuentes documentales, procedencia, tipos, dirección y periodo. El estado de
  filtros y los nodos ocultos/fijados se mantienen en la barra permanente.
- **Vecindad**: el foco ego permite mostrar solo el nodo y sus vecinos a uno o
  dos saltos; se puede volver a la red completa desde la barra de estado.
- **Temporalidad**: histograma de relaciones activas por año, rango manual y
  reproducción con ventana y velocidad. Solo se usan los años de inicio y
  término de RELACIONES; las fechas exactas no intervienen. La reproducción no
  recalienta la simulación de fuerzas.
- **Reproducibilidad**: las vistas de filtros, temporalidad, nodos
  ocultos/fijados y configuración de Análisis RSH se guardan por proyecto en
  `localStorage`; no se guardan los resultados del análisis.
- **Accesibilidad**: vista de tabla alternativa con impresión, exportación a
  CSV y hoja de cálculo (`.xls`), navegación por teclado del lienzo y
  exportación PNG con título, leyenda, resumen de filtros y una versión
  imprimible en blanco y negro.

## Análisis RSH

La capa es opcional y perezosa. La metodología y las advertencias interpretativas
están en [`ANALISIS-RSH.md`](ANALISIS-RSH.md).

1. `src/js/modulos/analisis-rsh-ui.js` crea el panel y no calcula nada al montar.
2. Al pulsar «Calcular Análisis RSH», `main.js` valida la foto de nodos/aristas
   y lanza `db/analisis-rsh-worker.js` en un `worker_threads`.
3. El worker usa los módulos puros de `lib/analisis-rsh/`:
   `red.js` construye la red analítica, `basicas.js` calcula grado/componentes/
   densidad, `centralidad.js` implementa Brandes, cercanía armónica y
   PageRank/vector propio, y `comunidades.js` envuelve Leiden.
4. `src/vendor/leiden/` contiene `leiden-ts` 0.1.0 vendorizado, con licencia y
   huellas en `PROCEDENCIA.md`. Leiden se aplica sobre una proyección no
   dirigida ponderada.
5. Los resultados se devuelven al renderer; la interfaz solo cambia tamaños o
   colores cuando el usuario activa esas representaciones.
6. La exportación CSV se escribe mediante el diálogo nativo y las rutas
   permitidas del proceso principal.

Los umbrales de intermediación exacta/aproximada se revisan con
`npm run bench:analisis`.

## Restricciones de relaciones

Cada tipo de la taxonomía declara qué tipos de entidad pueden actuar como
**origen** y como **destino** (`RESTRICCIONES_RELACION` en
`src/js/modulos/taxonomia-relaciones.js`, según la matriz
[NRELACIONES](NRELACIONES.md)). El formulario de
relaciones filtra los tipos y los destinos en ambos sentidos; el alta manual se
valida también en el proceso principal. Los tipos personalizados quedan fuera de
la taxonomía y no se restringen. Las relaciones heredadas que no cumplan la
restricción se conservan, se pueden editar en sus fechas/notas/fuentes y se
marcan con ⚠ en la lista. Las reglas automáticas generan `Sede` como
LUGAR → INSTITUCIÓN y `Apoderado – Representado` del apoderado al otorgante.

## Pruebas y CI

- `npm run lint`: ESLint sobre Node, base de datos, pruebas y renderer.
- `npm run check`: comprobación de sintaxis de los módulos principales.
- `npm test`: pruebas de auditoría, mejoras, rutas, búsqueda, UI, Análisis RSH
  y MySQL (esta última se omite si `HIMAGO_TEST_MYSQL` no vale `1`).
- `npm run bench:analisis`: benchmark sintético para revisar los umbrales de
  cálculo exacto/aproximado del Análisis RSH.
- `npm run verificar`: lint + check + test.

GitHub Actions ejecuta la suite SQLite en cada push y una integración MySQL 8.0
en un servicio aparte. Para probar MySQL en local:

```bash
HIMAGO_TEST_MYSQL=1 \
HIMAGO_MYSQL_HOST=127.0.0.1 \
HIMAGO_MYSQL_USER=root \
HIMAGO_MYSQL_PASSWORD=tu_clave \
HIMAGO_MYSQL_DATABASE=himago_test \
node --test test/mysql.test.js
```

## Deuda estructural pendiente

- `src/js/modulos/entidades.js` y `db/relaciones-automaticas.js` siguen siendo
  módulos grandes, pero cada uno responde a una responsabilidad única (fichas
  genéricas y motor de reglas, respectivamente). Se han separado las piezas
  reutilizables y se evitará fragmentarlos sin una prueba de regresión previa.
- `scripts/autoprueba.js` es un recorrido de interfaz de gran tamaño; vive en
  `scripts/` y no se empaqueta. Una futura división por secciones (índice,
  entidades, bloques, grafo) reduciría su complejidad.
- `src/js/modulos/formularios-bloques.js` es generado y no debe dividirse a
  mano: la fuente local es el ODS y el generador.
