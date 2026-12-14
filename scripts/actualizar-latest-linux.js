'use strict';

/* Actualiza dist/latest-linux.yml después de reempaquetar el AppImage.
   El AppImage final cambia de tamaño y hash respecto al generado por
   electron-builder, pero el .deb no se modifica. */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const dist = path.join(raiz, 'dist');
const pkg = require(path.join(raiz, 'package.json'));
const version = pkg.version;
const appimage = path.join(dist, `H-IMAGO-${version}.AppImage`);
const deb = path.join(dist, `h-imago_${version}_amd64.deb`);
const salida = path.join(dist, 'latest-linux.yml');

if (!fs.existsSync(appimage)) {
  throw new Error(`No existe ${appimage}`);
}
if (!fs.existsSync(deb)) {
  throw new Error(`No existe ${deb}`);
}

const hash = (ruta) => crypto
  .createHash('sha512')
  .update(fs.readFileSync(ruta))
  .digest('base64');

const texto = [
  `version: ${version}`,
  'files:',
  `  - url: ${path.basename(appimage)}`,
  `    sha512: ${hash(appimage)}`,
  `    size: ${fs.statSync(appimage).size}`,
  `  - url: ${path.basename(deb)}`,
  `    sha512: ${hash(deb)}`,
  `    size: ${fs.statSync(deb).size}`,
  `path: ${path.basename(appimage)}`,
  `sha512: ${hash(appimage)}`,
  `releaseDate: '${new Date().toISOString()}'`,
  '',
].join('\n');

fs.writeFileSync(salida, texto, 'utf8');
console.log(`Actualizado ${salida}`);
