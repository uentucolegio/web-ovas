/* Menú del tema para Moodle: OVA, guía de aprendizaje y recursos.
 *
 * Parámetros de la dirección:
 *   ova   (obligatorio) ruta del OVA: tecnico/semestre-1/materia/unidad-1/carpeta
 *   guia  (opcional)    código de un flip, para usar otra guía que la de guias.csv
 *
 * guias.csv    (ruta,guia)                  la ruta puede ser de un OVA o de una unidad; gana la más específica.
 * recursos.csv (ruta,tipo,titulo,enlace)    se juntan los de la unidad y los del OVA; tipo = video o material.
 * Los dos archivos viven en el repositorio: solo el equipo los cambia, por Pull Request.
 */
(() => {
    'use strict';

    const RUTA_OVA = /^(tecnico|tecnologo)\/semestre-\d+\/[a-z0-9-]+\/unidad-\d+\/[a-z0-9-]+$/;
    const CODIGO_FLIP = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;
    const VISOR_FLIPS = 'https://view.ecodestudio.dev/flips/';

    const $ = (id) => document.getElementById(id);
    const params = new URLSearchParams(location.search);
    const ruta = (params.get('ova') || '').trim().replace(/^\/+|\/+$/g, '');
    const guiaParam = (params.get('guia') || '').trim();

    const destinos = {};   // ova, guia → { url, titulo }
    let recursos = [];     // { tipo, titulo, enlace }
    let tituloOva = '';

    function avisar(texto) {
        $('aviso').textContent = texto;
        $('aviso').hidden = false;
    }

    const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    // ---------- Datos ----------

    /** Lee un CSV (admite campos entre comillas, con comas dentro) a una lista de objetos. */
    function leerCsv(texto) {
        const filas = [];
        for (const linea of texto.replace(/^﻿/, '').split(/\r?\n/)) {
            if (!linea.trim() || linea.trimStart().startsWith('#')) continue;
            const celdas = [];
            let actual = '', comillas = false;
            for (let i = 0; i < linea.length; i++) {
                const c = linea[i];
                if (comillas) {
                    if (c === '"' && linea[i + 1] === '"') { actual += '"'; i++; }
                    else if (c === '"') comillas = false;
                    else actual += c;
                } else if (c === '"') comillas = true;
                else if (c === ',') { celdas.push(actual.trim()); actual = ''; }
                else actual += c;
            }
            celdas.push(actual.trim());
            filas.push(celdas);
        }
        const cab = filas.shift() || [];
        return filas.map((c) => Object.fromEntries(cab.map((nombre, i) => [nombre, c[i] || ''])));
    }

    async function leerArchivo(nombre) {
        try {
            const resp = await fetch(nombre, { cache: 'no-cache' });
            return resp.ok ? leerCsv(await resp.text()) : [];
        } catch {
            return [];
        }
    }

    /** Filas que aplican a este OVA: las de su unidad y las suyas, de la más general a la más específica. */
    const deEsteOva = (filas) => filas
        .filter((f) => f.ruta && (ruta === f.ruta || ruta.startsWith(f.ruta + '/')))
        .sort((a, b) => a.ruta.length - b.ruta.length);

    async function buscarGuia() {
        if (guiaParam) return CODIGO_FLIP.test(guiaParam) ? VISOR_FLIPS + guiaParam : '';
        const guia = deEsteOva(await leerArchivo('guias.csv')).pop()?.guia || '';
        return /^https:\/\//.test(guia) ? guia : '';
    }

    async function buscarRecursos() {
        return deEsteOva(await leerArchivo('recursos.csv'))
            .filter((f) => /^https:\/\//.test(f.enlace) && f.titulo && ['video', 'material'].includes(f.tipo.toLowerCase()))
            .map((f) => ({ tipo: f.tipo.toLowerCase(), titulo: f.titulo, enlace: f.enlace }));
    }

    async function leerOva() {
        const resp = await fetch(`../${ruta}/index.html`, { cache: 'no-cache' });
        if (!resp.ok) throw new Error('sin OVA');
        const doc = new DOMParser().parseFromString(await resp.text(), 'text/html');
        return (doc.title || '').replace(/^\s*OVA\s*[:\-–]\s*/i, '').trim() || ruta.split('/').pop();
    }

    /**
     * Dirección para ver un recurso dentro de la ventana, o '' si el sitio no se deja mostrar
     * en un iframe (entonces se abre en una pestaña nueva).
     */
    function direccionIncrustada(enlace) {
        let u;
        try { u = new URL(enlace); } catch { return ''; }
        const host = u.hostname.replace(/^www\./, '');
        if (host === 'drive.google.com') {
            const id = u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] || u.searchParams.get('id');
            return id ? `https://drive.google.com/file/d/${id}/preview` : '';
        }
        if (host === 'docs.google.com') {
            const m = u.pathname.match(/^\/(document|presentation|spreadsheets)\/d\/([\w-]+)/);
            return m ? `https://docs.google.com/${m[1]}/d/${m[2]}/preview` : '';
        }
        if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
            const id = host === 'youtu.be' ? u.pathname.slice(1) : (u.searchParams.get('v') || u.pathname.match(/\/(?:embed|shorts)\/([\w-]+)/)?.[1]);
            return id ? `https://www.youtube-nocookie.com/embed/${id}` : '';
        }
        if (host === 'vimeo.com') {
            const id = u.pathname.match(/^\/(\d+)/)?.[1];
            return id ? `https://player.vimeo.com/video/${id}` : '';
        }
        return '';
    }

    // ---------- Ventana ----------
    let ultimoBoton = null;

    function mostrarVentana(boton) {
        ultimoBoton = boton || ultimoBoton;
        $('ventana').hidden = false;
        document.body.classList.add('con-ventana');
        $('ventana-cerrar').focus();
    }

    function verEnMarco(url, titulo, pestana = url) {
        $('lista').hidden = true;
        $('ventana-marco').hidden = false;
        $('ventana-titulo').textContent = titulo;
        $('ventana-marco').title = titulo;
        $('ventana-marco').src = url;
        $('ventana-pestana').href = pestana;
        $('ventana-pestana').hidden = false;
    }

    function verLista() {
        $('ventana-marco').src = 'about:blank';
        $('ventana-marco').hidden = true;
        $('ventana-volver').hidden = true;
        $('ventana-pestana').hidden = true;
        $('ventana-titulo').textContent = `Recursos · ${tituloOva}`;
        $('lista').hidden = false;
    }

    function pintarLista() {
        const grupo = (tipo, titulo, icono) => {
            const items = recursos.filter((r) => r.tipo === tipo);
            if (!items.length) return '';
            return `<section><h3>${window.icono(icono)} ${titulo}</h3><ul>` + items.map((r) => {
                const i = recursos.indexOf(r);
                return direccionIncrustada(r.enlace)
                    ? `<li><button type="button" data-recurso="${i}">${window.icono(tipo === 'video' ? 'play' : 'file-text')}<span>${esc(r.titulo)}</span></button></li>`
                    : `<li><a href="${esc(r.enlace)}" target="_blank" rel="noopener">${window.icono(tipo === 'video' ? 'play' : 'file-text')}<span>${esc(r.titulo)}</span>${window.icono('external-link', 'ico-fin')}</a></li>`;
            }).join('') + '</ul></section>';
        };
        $('lista').innerHTML = grupo('video', 'Videos', 'video') + grupo('material', 'Material de estudio', 'notebook-text');
    }

    function abrir(clave, boton) {
        if (clave === 'recursos') {
            if (!recursos.length) return;
            verLista();
        } else {
            const d = destinos[clave];
            if (!d) return;
            $('ventana-volver').hidden = true;
            verEnMarco(d.url, d.titulo);
        }
        mostrarVentana(boton);
    }

    function cerrar() {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        $('ventana').hidden = true;
        $('ventana').classList.remove('ampliada');
        $('ventana-marco').src = 'about:blank';
        document.body.classList.remove('con-ventana');
        ultimoBoton?.focus();
    }

    function ampliar() {
        const caja = $('ventana');
        if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
        // Pantalla completa de verdad si Moodle lo permite (allow="fullscreen" en su iframe);
        // si no, al menos ocupa todo el recuadro.
        if (caja.requestFullscreen) caja.requestFullscreen().catch(() => caja.classList.toggle('ampliada'));
        else caja.classList.toggle('ampliada');
    }

    document.addEventListener('click', (e) => {
        const tarjeta = e.target.closest('[data-abrir]');
        if (tarjeta && !tarjeta.disabled) { abrir(tarjeta.dataset.abrir, tarjeta); return; }
        const item = e.target.closest('[data-recurso]');
        if (item) {
            const r = recursos[Number(item.dataset.recurso)];
            verEnMarco(direccionIncrustada(r.enlace), r.titulo, r.enlace);
            $('ventana-volver').hidden = false;
        }
    });
    $('ventana-volver').addEventListener('click', verLista);
    $('ventana-cerrar').addEventListener('click', cerrar);
    $('ventana-ampliar').addEventListener('click', ampliar);
    $('ventana').addEventListener('click', (e) => { if (e.target === $('ventana')) cerrar(); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !$('ventana').hidden && !document.fullscreenElement) cerrar();
    });

    function sinContenido(clave) {
        const tarjeta = document.querySelector(`[data-abrir="${clave}"]`);
        const accion = tarjeta.querySelector('[data-falta]');
        tarjeta.disabled = true;
        accion.textContent = accion.dataset.falta;
    }

    // ---------- Arranque ----------
    async function arrancar() {
        if (!RUTA_OVA.test(ruta)) {
            avisar('Este menú necesita la ruta del OVA en la dirección, por ejemplo: menu/?ova=tecnico/semestre-1/ingles-i/unidad-1/nombre-del-ova');
            return;
        }
        try {
            tituloOva = await leerOva();
        } catch {
            avisar(`No existe un OVA en la ruta «${ruta}». Revisa la dirección del iframe en Moodle.`);
            return;
        }

        const [guia, lista] = await Promise.all([buscarGuia(), buscarRecursos()]);
        document.title = `${tituloOva} · Menú del tema`;
        destinos.ova = { url: new URL(`../${ruta}/`, location.href).href, titulo: tituloOva };
        if (guia) destinos.guia = { url: guia, titulo: `Guía de aprendizaje · ${tituloOva}` };
        else sinContenido('guia');
        recursos = lista;
        if (recursos.length) pintarLista();
        else sinContenido('recursos');

        $('tarjetas').hidden = false;
    }

    arrancar();
})();
