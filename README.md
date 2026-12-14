# H-IMAGO · Sitio web

Esta carpeta contiene **solo** el sitio web público de H-IMAGO. La aplicación de
escritorio se mantiene en su propio directorio y repositorio (`H-IMAGO`).

## Contenido

- `index.html`: portada del sitio.
- `contenido.html`: aviso de contenido y derechos.
- `assets/`: estilos, JavaScript, logotipos y favicons.
- `capturas/`: capturas utilizadas por la portada.
- `NRELACIONES.md`: matriz de relaciones enlazada desde la portada.
- `CONTENT-LICENSE.md`: licencia del contenido editorial del sitio.
- `LICENSE`: licencia MIT del código de la aplicación.
- `README.md`: esta guía del sitio.
- `.nojekyll`: evita el procesamiento de Jekyll en GitHub Pages.

## Vista local

Desde esta carpeta:

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000/`.

## Publicación

El contenido está preparado para publicarse como raíz de un repositorio de
GitHub Pages. Las rutas internas son relativas (`assets/`, `capturas/`,
`contenido.html`, `NRELACIONES.md`).

Las direcciones canónicas y de redes sociales de `index.html` conservan por
ahora el dominio actual:

`https://mre1302.github.io/H-Imago/`

Si el sitio cambia de repositorio o dominio, deben actualizarse esas URLs y las
imágenes absolutas del README de la aplicación.

## Separación respecto de la aplicación

Este directorio no contiene código de la aplicación, base de datos, pruebas ni
scripts de empaquetado. La documentación técnica de H-IMAGO permanece en
`H-IMAGO/docs/`.
