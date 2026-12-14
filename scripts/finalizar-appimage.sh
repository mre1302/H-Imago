#!/usr/bin/env bash
# H-IMAGO · Compila AppImage y .deb y aplica el lanzador con detección de sandbox.
#
# Uso:
#   npm run dist
#   APPIMAGETOOL=/ruta/a/appimagetool bash scripts/finalizar-appimage.sh
#   HIMAGO_APPIMAGETOOL_URL=... HIMAGO_APPIMAGETOOL_SHA256=... \
#   HIMAGO_APPIMAGE_RUNTIME_URL=... HIMAGO_APPIMAGE_RUNTIME_SHA256=... \
#     npm run dist

set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$RAIZ"

if [ "$(uname -m)" != "x86_64" ]; then
  echo "Este empaquetado está preparado para Linux x86_64." >&2
  exit 1
fi

if [ ! -f node_modules/electron-builder/cli.js ]; then
  echo "Instalando dependencias de desarrollo…"
  npm install --no-audit --no-fund
fi

VERSION="$(node -p "require('./package.json').version")"
SALIDA="$RAIZ/dist/H-IMAGO-${VERSION}.AppImage"

echo "Compilando AppImage y .deb con electron-builder…"
node node_modules/electron-builder/cli.js --linux AppImage deb --publish never

if [ ! -f "$SALIDA" ]; then
  echo "electron-builder no generó $SALIDA" >&2
  exit 1
fi

HERRAMIENTAS="$RAIZ/.tools"
mkdir -p "$HERRAMIENTAS"

# Versiones fijadas para que el AppImage sea reproducible. Las variables
# HIMAGO_APPIMAGETOOL_* y HIMAGO_APPIMAGE_RUNTIME_* permiten probar otras
# versiones sin editar el script.
APPIMAGETOOL_URL="${HIMAGO_APPIMAGETOOL_URL:-https://github.com/AppImage/appimagetool/releases/download/1.9.1/appimagetool-x86_64.AppImage}"
APPIMAGETOOL_SHA256="${HIMAGO_APPIMAGETOOL_SHA256:-ed4ce84f0d9caff66f50bcca6ff6f35aae54ce8135408b3fa33abfc3cb384eb0}"
APPIMAGE_RUNTIME_URL="${HIMAGO_APPIMAGE_RUNTIME_URL:-https://github.com/AppImage/type2-runtime/releases/download/20251108/runtime-x86_64}"
APPIMAGE_RUNTIME_SHA256="${HIMAGO_APPIMAGE_RUNTIME_SHA256:-2fca8b443c92510f1483a883f60061ad09b46b978b2631c807cd873a47ec260d}"

APPIMAGETOOL_PERSONALIZADO=0
if [ -n "${APPIMAGETOOL:-}" ]; then
  APPIMAGETOOL_PERSONALIZADO=1
fi
APPIMAGETOOL="${APPIMAGETOOL:-$HERRAMIENTAS/appimagetool-x86_64.AppImage}"

APPIMAGE_RUNTIME_PERSONALIZADO=0
if [ -n "${APPIMAGE_RUNTIME:-}" ]; then
  APPIMAGE_RUNTIME_PERSONALIZADO=1
fi
APPIMAGE_RUNTIME="${APPIMAGE_RUNTIME:-$HERRAMIENTAS/runtime-x86_64}"

verificar_sha256() {
  local archivo="$1"
  local esperado="$2"
  local obtenido
  obtenido="$(sha256sum "$archivo" | awk '{print $1}')"
  if [ "$obtenido" != "$esperado" ]; then
    echo "SHA-256 incorrecto para $archivo" >&2
    echo "  esperado: $esperado" >&2
    echo "  obtenido: $obtenido" >&2
    rm -f "$archivo"
    exit 1
  fi
}

descargar_verificado() {
  local url="$1"
  local destino="$2"
  local hash="$3"
  local temporal="${destino}.tmp-$$"
  echo "Descargando $(basename "$destino")…"
  curl -fsSL --retry 3 --retry-delay 2 -o "$temporal" "$url"
  verificar_sha256 "$temporal" "$hash"
  mv -f "$temporal" "$destino"
}

if [ ! -x "$APPIMAGETOOL" ]; then
  descargar_verificado "$APPIMAGETOOL_URL" "$APPIMAGETOOL" "$APPIMAGETOOL_SHA256"
  chmod +x "$APPIMAGETOOL"
fi
if [ "$APPIMAGETOOL_PERSONALIZADO" -eq 0 ]; then
  verificar_sha256 "$APPIMAGETOOL" "$APPIMAGETOOL_SHA256"
fi

if [ ! -f "$APPIMAGE_RUNTIME" ]; then
  descargar_verificado "$APPIMAGE_RUNTIME_URL" "$APPIMAGE_RUNTIME" "$APPIMAGE_RUNTIME_SHA256"
fi
if [ "$APPIMAGE_RUNTIME_PERSONALIZADO" -eq 0 ]; then
  verificar_sha256 "$APPIMAGE_RUNTIME" "$APPIMAGE_RUNTIME_SHA256"
fi

TRABAJO="$(mktemp -d "$RAIZ/dist/.himago-XXXXXX")"
limpiar() { rm -rf "$TRABAJO"; }
trap limpiar EXIT

echo "Aplicando lanzador con detección de sandbox…"
cp "$SALIDA" "$TRABAJO/construido.AppImage"
( cd "$TRABAJO" && "$TRABAJO/construido.AppImage" --appimage-extract >/dev/null )

APPDIR="$TRABAJO/squashfs-root"
cp "$RAIZ/scripts/AppRun-himago" "$APPDIR/AppRun"
chmod 755 "$APPDIR/AppRun"

DESKTOP="$(find "$APPDIR" -maxdepth 1 -name '*.desktop' -type f | head -n 1)"
if [ -z "$DESKTOP" ]; then
  echo "No se encontró el archivo .desktop del AppImage." >&2
  exit 1
fi
sed -i 's|^Exec=.*|Exec=AppRun %U|' "$DESKTOP"
chmod -R a+rX "$APPDIR"

FINAL="$TRABAJO/H-IMAGO-${VERSION}.AppImage"
echo "Empaquetando AppImage final…"
ARCH=x86_64 APPIMAGE_EXTRACT_AND_RUN=1 "$APPIMAGETOOL" \
  --runtime-file "$APPIMAGE_RUNTIME" \
  --mksquashfs-opt -Xcompression-level --mksquashfs-opt 22 \
  "$APPDIR" "$FINAL" >/dev/null

mv -f "$FINAL" "$SALIDA"
chmod 755 "$SALIDA"
node "$RAIZ/scripts/actualizar-latest-linux.js"
echo "Listo: $SALIDA"
sha256sum "$SALIDA"
