/* Menú del tema para Moodle: OVA, guía de aprendizaje y recursos.
 *
 * Parámetros de la dirección:
 *   ova   (obligatorio) ruta del OVA: tecnico/semestre-1/materia/unidad-1/carpeta
 *   guia  (opcional)    código de un flip, para usar otra guía que la de guias.csv
 *
 * La guía se busca en guias.csv (columnas ruta,guia). La ruta puede ser la de un
 * OVA o la de una unidad entera; gana la más específica.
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

    const destinos = {};   // ova, guia, recursos → { url, titulo }

    function avisar(texto) {
        $('aviso').textContent = texto;
        $('aviso').hidden = false;
    }

    /** Lee un CSV sencillo (sin comas dentro de los campos) a una lista de objetos. */
    function leerCsv(texto) {
        const lineas = texto.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
        const cab = lineas.shift().split(',').map((c) => c.trim());
        return lineas.map((l) => {
            const celdas = l.split(',').map((c) => c.trim());
            return Object.fromEntries(cab.map((c, i) => [c, celdas[i] || '']));
        });
    }

    async function buscarGuia() {
        if (guiaParam) return CODIGO_FLIP.test(guiaParam) ? VISOR_FLIPS + guiaParam : '';
        try {
            const resp = await fetch('guias.csv', { cache: 'no-cache' });
            if (!resp.ok) return '';
            const filas = leerCsv(await resp.text());
            // La más específica: primero la del OVA, luego la de su unidad.
            const candidatas = filas.filter((f) => f.ruta && (ruta === f.ruta || ruta.startsWith(f.ruta + '/')));
            candidatas.sort((a, b) => b.ruta.length - a.ruta.length);
            const guia = candidatas[0]?.guia || '';
            return /^https:\/\//.test(guia) ? guia : '';
        } catch {
            return '';
        }
    }

    async function leerOva() {
        const resp = await fetch(`../${ruta}/index.html`, { cache: 'no-cache' });
        if (!resp.ok) throw new Error('sin OVA');
        const html = await resp.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const titulo = (doc.title || '').replace(/^\s*OVA\s*[:\-–]\s*/i, '').trim();
        const nuevo = /comun\/motor\.js/.test(html);
        const etiqueta = doc.querySelector('.barra-titulo span')?.textContent.trim() || '';
        return { titulo, nuevo, etiqueta };
    }

    function etiquetaDesdeRuta() {
        const [, semestre, , unidad] = ruta.split('/');
        return `Semestre ${semestre.split('-')[1]} · Unidad ${unidad.split('-')[1]}`;
    }

    function irARecursosFormatoAnterior() {
        try {
            const doc = $('ventana-marco').contentDocument;
            if (!doc || doc.URL === 'about:blank') return;
            const enlace = doc.querySelector('[data-target="recursos"]');
            if (enlace) enlace.click();
            else doc.getElementById('recursos')?.scrollIntoView();
        } catch { /* otro sitio: se queda en el inicio del OVA */ }
    }

    // ---------- Ventana ----------
    let ultimoBoton = null;

    function abrir(clave, boton) {
        const d = destinos[clave];
        if (!d) return;
        ultimoBoton = boton;
        $('ventana-titulo').textContent = d.titulo;
        $('ventana-marco').title = d.titulo;
        $('ventana-marco').onload = d.alCargar || null;
        $('ventana-marco').src = d.url;
        $('ventana-pestana').href = d.url;
        $('ventana').hidden = false;
        document.body.classList.add('con-ventana');
        $('ventana-cerrar').focus();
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
        const boton = e.target.closest('[data-abrir]');
        if (boton && !boton.disabled) abrir(boton.dataset.abrir, boton);
    });
    $('ventana-cerrar').addEventListener('click', cerrar);
    $('ventana-ampliar').addEventListener('click', ampliar);
    $('ventana').addEventListener('click', (e) => { if (e.target === $('ventana')) cerrar(); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !$('ventana').hidden && !document.fullscreenElement) cerrar();
    });

    // ---------- Arranque ----------
    async function arrancar() {
        if (!RUTA_OVA.test(ruta)) {
            $('etiqueta').textContent = 'Menú del tema';
            $('titulo').textContent = 'Falta indicar el OVA';
            avisar('Este menú necesita la ruta del OVA en la dirección, por ejemplo: menu/?ova=tecnico/semestre-1/ingles-i/unidad-1/nombre-del-ova');
            return;
        }

        let ova;
        try {
            ova = await leerOva();
        } catch {
            $('etiqueta').textContent = 'Menú del tema';
            $('titulo').textContent = 'No se encontró el OVA';
            avisar(`No existe un OVA en la ruta «${ruta}». Revisa la dirección del iframe en Moodle.`);
            return;
        }

        const guia = await buscarGuia();
        const urlOva = new URL(`../${ruta}/`, location.href).href;
        document.title = `${ova.titulo} · Menú del tema`;
        $('titulo').textContent = ova.titulo || ruta.split('/').pop();
        $('etiqueta').textContent = ova.etiqueta || etiquetaDesdeRuta();

        destinos.ova = { url: urlOva, titulo: ova.titulo };
        // El formato nuevo (Reveal.js) salta a la lámina con #/recursos; el anterior, al ancla #recursos.
        destinos.recursos = { url: urlOva + (ova.nuevo ? '#/recursos' : ''), titulo: `Recursos · ${ova.titulo}` };
        // En el formato anterior las secciones se cambian con el menú lateral (data-target), así que
        // un ancla no sirve: al cargar, se pulsa el enlace de Recursos del propio OVA (mismo sitio).
        if (!ova.nuevo) destinos.recursos.alCargar = irARecursosFormatoAnterior;
        if (guia) destinos.guia = { url: guia, titulo: `Guía de aprendizaje · ${ova.titulo}` };
        else {
            const boton = document.querySelector('[data-abrir="guia"]');
            boton.disabled = true;
            boton.querySelector('[data-texto-guia]').textContent = 'Guía aún no disponible';
        }

        $('tarjetas').hidden = false;
    }

    arrancar();
})();
