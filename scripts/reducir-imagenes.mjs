#!/usr/bin/env node
/* =========================================================
   Reduce las imágenes pesadas de un OVA del formato nuevo.

   Una foto de 7 MB tarda en cargar en el celular de un estudiante. Este
   script toma cada imagen de img/ que pase del límite (500 KB por omisión),
   la achica a 1600 px por el lado más largo y la guarda en WebP. Después
   cambia el nombre en index.html, ova.js y ova.css, y borra el archivo
   original. Si el resultado no pesa menos, deja la imagen como estaba.

   No toca los códigos QR (img/qr-*), que deben quedar nítidos, ni las
   imágenes que el OVA no usa: esas las señala para que se borren.

   Uso:
     node scripts/reducir-imagenes.mjs <carpeta del OVA> [más carpetas…]
   Opciones:
     --probar           solo dice qué haría, sin cambiar nada
     --limite <KB>      peso desde el que se reduce (500 por omisión)
     --chrome <ruta>    si Chrome o Edge no están en el lugar de siempre

   Usa Google Chrome (o Microsoft Edge) sin ventana para convertir las
   imágenes, así que no hay que instalar nada más. Necesita Node 22.
   ========================================================= */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirChrome, comprobarNode, esperarHttp, puertoLibre, rutaChrome } from './chrome.mjs';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);
const valor = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const carpetas = args.filter((a, i) => !a.startsWith('--') && !['--chrome', '--limite'].includes(args[i - 1]));
const PROBAR = args.includes('--probar');
const LIMITE = Number(valor('--limite') || 500) * 1024;
const LADO_MAX = 1600, CALIDAD = 0.82;
const TIPOS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const ARCHIVOS_OVA = ['index.html', 'ova.js', 'ova.css'];
const kb = n => Math.round(n / 1024).toLocaleString('es-CO') + ' KB';

comprobarNode();
if (!carpetas.length) {
    console.error('Indica la carpeta del OVA. Ejemplo: node scripts/reducir-imagenes.mjs tecnico/semestre-2/estadistica-y-probabilidad/unidad-2/conceptos-reglas-probabilidad');
    process.exit(2);
}

/* ---------- OVAs del formato nuevo dentro de las carpetas pedidas ---------- */
const esNuevo = d => existsSync(join(d, 'index.html')) && /comun\/motor\.js/.test(readFileSync(join(d, 'index.html'), 'utf8'));
function buscar(dir, acc = []) {
    if (esNuevo(dir)) return acc.push(dir), acc;
    for (const n of readdirSync(dir)) {
        const d = join(dir, n);
        if (!n.startsWith('.') && !['img', 'js', '_capturas', 'node_modules'].includes(n) && statSync(d).isDirectory()) buscar(d, acc);
    }
    return acc;
}
const ovas = carpetas.flatMap(c => {
    const d = resolve(RAIZ, c);
    if (!existsSync(d)) { console.error(`No existe la carpeta ${c}`); return []; }
    return buscar(d);
});
if (!ovas.length) { console.error('No hay OVAs del formato nuevo en esas carpetas. Este script trabaja sobre OVAs ya migrados o creados.'); process.exit(2); }

/* ---------- Qué hay que reducir ---------- */
const trabajo = [];
for (const dir of ovas) {
    const rel = relative(RAIZ, dir).split(sep).join('/');
    const carpetaImg = join(dir, 'img');
    if (!existsSync(carpetaImg)) continue;
    const codigo = ARCHIVOS_OVA.map(f => existsSync(join(dir, f)) ? readFileSync(join(dir, f), 'utf8') : '').join('\n');
    for (const nombre of readdirSync(carpetaImg)) {
        const ruta = join(carpetaImg, nombre);
        if (!statSync(ruta).isFile() || !TIPOS.has(extname(nombre).toLowerCase())) continue;
        const peso = statSync(ruta).size;
        if (!codigo.includes('img/' + nombre)) { console.log(`⚠️  ${rel}/img/${nombre} (${kb(peso)}): el OVA no la usa. Si no hace falta, bórrala.`); continue; }
        if (nombre.startsWith('qr-') || peso <= LIMITE) continue;
        trabajo.push({ dir, rel, nombre, peso });
    }
}
if (!trabajo.length) { console.log(`✅ No hay imágenes en uso de más de ${kb(LIMITE)}.`); process.exit(0); }
if (PROBAR) {
    trabajo.forEach(t => console.log(`• ${t.rel}/img/${t.nombre} (${kb(t.peso)}) se reduciría a WebP de ${LADO_MAX} px como máximo.`));
    console.log('\n(Modo --probar: no se cambió nada.)');
    process.exit(0);
}

/* ---------- Conversión en Chrome ---------- */
const chrome = rutaChrome(valor('--chrome'));
if (!chrome) { console.error('No encontré Google Chrome ni Microsoft Edge. Indica la ruta con --chrome <ruta>.'); process.exit(2); }
const puerto = await puertoLibre();
const servidor = spawn(process.execPath, [join(RAIZ, 'scripts', 'servir.mjs'), String(puerto)], { stdio: 'ignore' });
const base = `http://127.0.0.1:${puerto}`;
let cerrarChrome = () => { }, codigoSalida = 0, ahorro = 0;

try {
    await esperarHttp(base + '/');
    const { cdp, cerrar } = await abrirChrome(chrome);
    cerrarChrome = cerrar;
    await cdp.enviar('Page.enable');
    await cdp.enviar('Page.navigate', { url: base + '/' });
    await new Promise(r => setTimeout(r, 800));

    for (const t of trabajo) {
        const nuevo = t.nombre.replace(/\.[^.]+$/, '.webp');
        const destino = join(t.dir, 'img', nuevo);
        if (nuevo !== t.nombre && existsSync(destino)) { console.log(`⚠️  ${t.rel}/img/${t.nombre}: ya existe ${nuevo}, la dejo como está.`); continue; }
        const url = `${base}/${t.rel}/img/${encodeURIComponent(t.nombre)}`;
        const expr = `(async () => {
            const img = new Image(); img.src = ${JSON.stringify(url)}; await img.decode();
            const k = Math.min(1, ${LADO_MAX} / Math.max(img.naturalWidth, img.naturalHeight));
            const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
            const c = document.createElement('canvas'); c.width = w; c.height = h;
            c.getContext('2d').drawImage(img, 0, 0, w, h);
            return { w0: img.naturalWidth, h0: img.naturalHeight, w, h, datos: c.toDataURL('image/webp', ${CALIDAD}).split(',')[1] };
        })()`;
        const r = await cdp.enviar('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) { console.log(`❌ ${t.rel}/img/${t.nombre}: no se pudo abrir la imagen.`); codigoSalida = 1; continue; }
        const { w0, h0, w, h, datos } = r.result.value;
        const bytes = Buffer.from(datos, 'base64');
        if (bytes.length >= t.peso) { console.log(`• ${t.rel}/img/${t.nombre}: en WebP no pesa menos, la dejo como está.`); continue; }

        writeFileSync(destino, bytes);
        if (nuevo !== t.nombre) {
            for (const f of ARCHIVOS_OVA) {
                const ruta = join(t.dir, f);
                if (!existsSync(ruta)) continue;
                const texto = readFileSync(ruta, 'utf8');
                const cambiado = texto.split('img/' + t.nombre).join('img/' + nuevo);
                if (cambiado !== texto) writeFileSync(ruta, cambiado);
            }
            unlinkSync(join(t.dir, 'img', t.nombre));
        }
        ahorro += t.peso - bytes.length;
        console.log(`✅ ${t.rel}/img/${t.nombre} → ${nuevo}: ${kb(t.peso)} → ${kb(bytes.length)}` + (w !== w0 ? ` (${w0}×${h0} → ${w}×${h} px)` : ''));
    }
    console.log(`\nAhorro total: ${kb(ahorro)}. Vuelve a correr la revisión visual para ver que las imágenes se vean bien.`);
    cdp.cerrar();
} catch (e) {
    console.error('No se pudieron reducir las imágenes: ' + e.message);
    codigoSalida = 2;
} finally {
    cerrarChrome();
    try { servidor.kill(); } catch { }
}
setTimeout(() => process.exit(codigoSalida), 700);
