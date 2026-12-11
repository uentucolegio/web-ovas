/* =========================================================
   Chrome sin ventana, para los scripts que lo necesitan
   (revisar-ova.mjs y reducir-imagenes.mjs).

   Busca Google Chrome o Microsoft Edge, lo abre sin ventana y se conecta
   a una pestaña por el protocolo de DevTools con el WebSocket que trae
   Node 22. No usa dependencias externas.
   ========================================================= */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const espera = ms => new Promise(r => setTimeout(r, ms));

export function comprobarNode() {
    if (typeof WebSocket === 'undefined') {
        console.error('Este script necesita Node 22 o superior (usa el WebSocket que trae Node). Tienes ' + process.version + '.');
        process.exit(2);
    }
}

export function rutaChrome(pedida) {
    if (pedida) return pedida;
    const candidatos = process.platform === 'win32' ? [
        join(process.env.ProgramFiles || '', 'Google/Chrome/Application/chrome.exe'),
        join(process.env['ProgramFiles(x86)'] || '', 'Google/Chrome/Application/chrome.exe'),
        join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
        join(process.env['ProgramFiles(x86)'] || '', 'Microsoft/Edge/Application/msedge.exe'),
        join(process.env.ProgramFiles || '', 'Microsoft/Edge/Application/msedge.exe')
    ] : process.platform === 'darwin' ? [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    ] : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
    return candidatos.find(existsSync);
}

export const puertoLibre = () => new Promise(r => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });

export async function esperarHttp(url, intentos = 60) {
    for (let i = 0; i < intentos; i++) {
        try { const r = await fetch(url); if (r.ok) return r; } catch { /* aún no responde */ }
        await espera(150);
    }
    throw new Error('No respondió ' + url);
}

/* Conexión mínima al protocolo de DevTools de una pestaña */
export function conectar(wsUrl) {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pendientes = new Map(), oyentes = [];
    ws.onmessage = e => {
        const m = JSON.parse(e.data);
        if (m.id && pendientes.has(m.id)) {
            const { ok, mal } = pendientes.get(m.id); pendientes.delete(m.id);
            m.error ? mal(new Error(m.error.message)) : ok(m.result);
        } else if (m.method) oyentes.forEach(f => f(m.method, m.params));
    };
    const listo = new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal; });
    return listo.then(() => ({
        enviar: (method, params = {}) => new Promise((ok, mal) => { pendientes.set(++id, { ok, mal }); ws.send(JSON.stringify({ id, method, params })); }),
        escuchar: f => oyentes.push(f),
        cerrar: () => ws.close()
    }));
}

/* Abre Chrome sin ventana y devuelve una pestaña conectada.
   cerrar() apaga Chrome y borra su perfil temporal. */
export async function abrirChrome(ruta) {
    const perfil = mkdtempSync(join(tmpdir(), 'ova-chrome-'));
    const puerto = await puertoLibre();
    const proceso = spawn(ruta, ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, '--no-first-run',
        '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
    const cerrar = () => { try { proceso.kill(); } catch { } setTimeout(() => { try { rmSync(perfil, { recursive: true, force: true }); } catch { } }, 500); };
    try {
        await esperarHttp(`http://127.0.0.1:${puerto}/json/version`);
        const nueva = await (await fetch(`http://127.0.0.1:${puerto}/json/new?about:blank`, { method: 'PUT' })).json();
        const cdp = await conectar(nueva.webSocketDebuggerUrl);
        return { cdp, cerrar };
    } catch (e) { cerrar(); throw e; }
}
