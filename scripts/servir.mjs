#!/usr/bin/env node
/* =========================================================
   Servidor local para ver los OVAs mientras se trabaja en ellos.

   Uso:
     node scripts/servir.mjs            → http://localhost:8732
     node scripts/servir.mjs 9000       → otro puerto

   Sirve la raíz del repositorio tal como la publica GitHub Pages y le
   dice al navegador que no guarde copias (Cache-Control: no-store):
   así siempre se ve la última versión de cada archivo, sin tener que
   vaciar la caché. Solo escucha en este computador (127.0.0.1).
   ========================================================= */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, readdirSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PUERTO = Number(process.argv[2]) || 8732;
const TIPOS = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
    '.woff2': 'font/woff2', '.woff': 'font/woff', '.pdf': 'application/pdf', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4'
};

function listado(dir, url) {
    const filas = readdirSync(dir, { withFileTypes: true })
        .filter(d => !d.name.startsWith('.'))
        .sort((a, b) => (b.isDirectory() - a.isDirectory()) || a.name.localeCompare(b.name))
        .map(d => `<li><a href="${encodeURI(url + d.name + (d.isDirectory() ? '/' : ''))}">${d.name}${d.isDirectory() ? '/' : ''}</a></li>`);
    return `<!DOCTYPE html><meta charset="utf-8"><title>${url}</title><style>body{font:16px system-ui;margin:2rem}li{margin:.2rem 0}</style><h1>${url}</h1><ul>${filas.join('')}</ul>`;
}

createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const ruta = normalize(join(RAIZ, url));
    // Nada fuera del repositorio ni archivos ocultos (.git, .env…)
    if (!(ruta === RAIZ || ruta.startsWith(RAIZ + sep)) || /[\\/]\./.test(ruta.slice(RAIZ.length))) { res.writeHead(403).end('Prohibido'); return; }
    if (!existsSync(ruta)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No existe: ' + url); return; }
    let archivo = ruta;
    if (statSync(ruta).isDirectory()) {
        if (!url.endsWith('/')) { res.writeHead(301, { Location: url + '/' }).end(); return; }
        archivo = join(ruta, 'index.html');
        if (!existsSync(archivo)) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(listado(ruta, url)); return; }
    }
    res.writeHead(200, { 'Content-Type': TIPOS[extname(archivo).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    createReadStream(archivo).pipe(res);
}).listen(PUERTO, '127.0.0.1', () => console.log(`OVAs en http://localhost:${PUERTO}/  (Ctrl+C para detener)`));
