/* =========================================================
   Piloto OVA en diapositivas · Familia Pizarra viva
   "Funciones matemáticas" (Matemática básica, unidad 1)
   Reveal.js (diapositivas) + GSAP (animación) + planos cartesianos
   en SVG dibujados como tiza, con íconos Lucide (../comun/iconos.js).
   ========================================================= */
(() => {
    'use strict';

    const MOVIMIENTO = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Sin movimiento: todas las animaciones terminan de inmediato.
    if (!MOVIMIENTO) gsap.globalTimeline.timeScale(1000);

    const $ = (sel, raiz = document) => raiz.querySelector(sel);
    const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
    const I = (nombre, clase = '') => (window.icono ? window.icono(nombre, clase) : '');
    // Números con coma decimal, como se escriben en Colombia
    const num = (v, dec = 2) => (Number.isInteger(v) ? String(v) : v.toFixed(dec).replace(/\.?0+$/, '')).replace('.', ',');

    /* =====================================================
       ESTADO Y GAMIFICACIÓN (XP, descubrimientos, insignias)
       ===================================================== */
    const CLAVE = 'piloto-funciones-v1';
    const XP_MAX = 150;
    const DESCUBRIMIENTOS = ['maquina', 'lineal', 'exponencial', 'logaritmica', 'carrera'];
    const nuevoEstado = () => ({ xp: 0, misiones: {}, descubrimientos: {}, insignias: {} });
    const estado = (() => {
        try { return Object.assign(nuevoEstado(), JSON.parse(localStorage.getItem(CLAVE)) || {}); }
        catch { return nuevoEstado(); }
    })();
    const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin almacenamiento */ } };
    const cuantosDescubrimientos = () => DESCUBRIMIENTOS.filter(d => estado.descubrimientos[d]).length;

    function refrescarProgreso() {
        $$('[data-xp]').forEach(e => { e.textContent = estado.xp; });
        $$('[data-xp-barra]').forEach(e => { e.style.width = Math.min(100, estado.xp / XP_MAX * 100) + '%'; });
        const n = cuantosDescubrimientos();
        $$('[data-desc-cuenta]').forEach(e => { e.textContent = `Descubrimientos ${n}/${DESCUBRIMIENTOS.length}`; });
        $$('[data-desc-numero]').forEach(e => { e.textContent = n; });
        $$('[data-insignia]').forEach(e => e.classList.toggle('ganada', !!estado.insignias[e.dataset.insignia]));
        $$('[data-mision-estado]').forEach(e => {
            const id = e.dataset.misionEstado;
            e.classList.toggle('hecha', id === 'desc' ? n === DESCUBRIMIENTOS.length : !!estado.misiones[id]);
        });
    }

    function celebrar(origen, texto) {
        const r = (origen && origen.getBoundingClientRect) ? origen.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
        const x = r.left + r.width / 2, y = r.top;
        const f = document.createElement('div');
        f.className = 'flotante'; f.textContent = texto;
        f.style.left = x + 'px'; f.style.top = y + 'px';
        document.body.appendChild(f);
        gsap.fromTo(f, { xPercent: -50, y: 0, opacity: 0, scale: .6 },
            { y: -70, opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)', onComplete: () => gsap.to(f, { opacity: 0, y: -110, duration: .6, delay: .5, onComplete: () => f.remove() }) });
        if (!MOVIMIENTO) return;
        // Polvo de tiza de colores
        const colores = ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2'];
        for (let k = 0; k < 18; k++) {
            const c = document.createElement('div');
            c.className = 'chispa'; c.style.background = colores[k % colores.length];
            c.style.left = x + 'px'; c.style.top = y + 'px';
            document.body.appendChild(c);
            const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 90;
            gsap.to(c, { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - 30, rotation: Math.random() * 360, opacity: 0, duration: .9 + Math.random() * .4, ease: 'power2.out', onComplete: () => c.remove() });
        }
    }
    function sumarXP(n, origen) { estado.xp += n; guardar(); refrescarProgreso(); celebrar(origen, `+${n} XP`); }
    function ganarInsignia(id, origen) {
        if (estado.insignias[id]) return;
        estado.insignias[id] = true; guardar(); refrescarProgreso();
        setTimeout(() => celebrar(origen, '¡Insignia!'), 700);
    }
    function descubrir(id, origen) {
        if (estado.descubrimientos[id]) return;
        estado.descubrimientos[id] = true;
        sumarXP(10, origen);
        if (cuantosDescubrimientos() === DESCUBRIMIENTOS.length) ganarInsignia('explorador', origen);
    }

    /* =====================================================
       PLANO CARTESIANO EN LA PIZARRA (componente de la familia)
       ===================================================== */
    const NS = 'http://www.w3.org/2000/svg';
    let idPlano = 0;
    function svgEl(tag, attrs, padre) {
        const e = document.createElementNS(NS, tag);
        Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
        if (padre) padre.appendChild(e);
        return e;
    }

    class Plano {
        constructor(svg, cfg) { this.svg = svg; this.W = 520; this.H = 380; this.m = { l: 50, r: 22, t: 22, b: 44 }; this.configurar(cfg); }
        sx(x) { const c = this.cfg; return this.m.l + (x - c.x0) / (c.x1 - c.x0) * (this.W - this.m.l - this.m.r); }
        sy(y) { const c = this.cfg; return this.H - this.m.b - (y - c.y0) / (c.y1 - c.y0) * (this.H - this.m.t - this.m.b); }
        configurar(cfg) {
            this.cfg = cfg;
            const svg = this.svg; svg.innerHTML = '';
            const c = cfg, id = 'recorte-' + (++idPlano);
            const defs = svgEl('defs', {}, svg);
            const cp = svgEl('clipPath', { id }, defs);
            svgEl('rect', { x: this.m.l, y: this.m.t - 4, width: this.W - this.m.l - this.m.r + 4, height: this.H - this.m.t - this.m.b + 4 }, cp);
            const fondo = svgEl('g', {}, svg);
            // Cuadrícula y marcas
            const fx = c.fx || num, fy = c.fy || num;
            for (let x = Math.ceil(c.x0 / c.dx) * c.dx; x <= c.x1 + 1e-9; x += c.dx) {
                svgEl('line', { x1: this.sx(x), x2: this.sx(x), y1: this.sy(c.y0), y2: this.sy(c.y1), class: 'cuadricula' }, fondo);
                if (Math.abs(x) > 1e-9 || c.x0 === 0) svgEl('text', { x: this.sx(x), y: this.sy(Math.max(c.y0, 0)) + 22, 'text-anchor': 'middle', class: 'marca' }, fondo).textContent = fx(+x.toFixed(4));
            }
            for (let y = Math.ceil(c.y0 / c.dy) * c.dy; y <= c.y1 + 1e-9; y += c.dy) {
                svgEl('line', { x1: this.sx(c.x0), x2: this.sx(c.x1), y1: this.sy(y), y2: this.sy(y), class: 'cuadricula' }, fondo);
                if (Math.abs(y) > 1e-9) svgEl('text', { x: this.sx(Math.max(c.x0, 0)) - 9, y: this.sy(y) + 6, 'text-anchor': 'end', class: 'marca' }, fondo).textContent = fy(+y.toFixed(4));
            }
            // Ejes (en 0 si está a la vista; si no, en el borde)
            const ex = this.sy(c.y0 <= 0 && c.y1 >= 0 ? 0 : c.y0), ey = this.sx(c.x0 <= 0 && c.x1 >= 0 ? 0 : c.x0);
            svgEl('line', { x1: this.sx(c.x0), x2: this.sx(c.x1) + 8, y1: ex, y2: ex, class: 'eje' }, fondo);
            svgEl('line', { x1: ey, x2: ey, y1: this.sy(c.y0), y2: this.sy(c.y1) - 8, class: 'eje' }, fondo);
            svgEl('text', { x: this.sx(c.x1) + 4, y: ex - 10, 'text-anchor': 'end', class: 'eje-txt' }, fondo).textContent = c.ex || 'x';
            svgEl('text', { x: ey + 10, y: this.sy(c.y1) + 4, class: 'eje-txt' }, fondo).textContent = c.ey || 'y';
            this.gc = svgEl('g', { 'clip-path': `url(#${id})` }, svg);
            this.gp = svgEl('g', {}, svg);
        }
        /** Ruta de una función muestreada; corta el trazo donde no existe o se sale mucho. */
        ruta(fn, dom, n = 220) {
            const c = this.cfg, [a, b] = dom || [c.x0, c.x1], alto = c.y1 - c.y0;
            let d = '', dentro = false;
            for (let i = 0; i <= n; i++) {
                const x = a + (b - a) * i / n, y = fn(x);
                const ok = Number.isFinite(y) && y > c.y0 - alto && y < c.y1 + alto;
                if (!ok) { dentro = false; continue; }
                d += (dentro ? 'L' : 'M') + this.sx(x).toFixed(1) + ' ' + this.sy(y).toFixed(1);
                dentro = true;
            }
            return d;
        }
        curva(fn, clase, dom) { return svgEl('path', { d: this.ruta(fn, dom), class: 'curva ' + clase }, this.gc); }
        actualizar(path, fn, dom) { path.setAttribute('d', this.ruta(fn, dom)); }
        punto(x, y, clase, r = 7) { return svgEl('circle', { cx: this.sx(x), cy: this.sy(y), r, class: 'punto ' + clase }, this.gp); }
        mover(p, x, y) { p.setAttribute('cx', this.sx(x)); p.setAttribute('cy', this.sy(y)); }
        guias() { const g = svgEl('g', {}, this.gc); return { v: svgEl('line', { class: 'guia-punto' }, g), h: svgEl('line', { class: 'guia-punto' }, g) }; }
        moverGuias(gs, x, y) {
            const c = this.cfg, ox = this.sx(Math.max(c.x0, 0)), oy = this.sy(Math.max(c.y0, 0));
            Object.entries({ x1: this.sx(x), x2: this.sx(x), y1: oy, y2: this.sy(y) }).forEach(([k, v]) => gs.v.setAttribute(k, v));
            Object.entries({ x1: ox, x2: this.sx(x), y1: this.sy(y), y2: this.sy(y) }).forEach(([k, v]) => gs.h.setAttribute(k, v));
        }
        rotulo(texto, x, y, clase, ancla = 'start') { const t = svgEl('text', { x: this.sx(x), y: this.sy(y), class: 'rotulo ' + clase, 'text-anchor': ancla }, this.gp); t.textContent = texto; return t; }
        moverRotulo(t, x, y, dx = 0, dy = 0) { t.setAttribute('x', this.sx(x) + dx); t.setAttribute('y', this.sy(y) + dy); }
    }

    /** Dibuja un trazo como si lo escribiera la tiza. */
    function dibujar(path, dur = 1.4, delay = 0) {
        const len = path.getTotalLength ? path.getTotalLength() : 0;
        if (!len) return null;
        return gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
            strokeDashoffset: 0, duration: dur, delay, ease: 'power1.inOut',
            onComplete: () => { path.style.strokeDasharray = ''; path.style.strokeDashoffset = ''; }
        });
    }
    /** Escribe un texto de izquierda a derecha, como a mano. */
    const escribir = (el, dur = .9, delay = 0) => gsap.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: dur, delay, ease: 'power1.inOut', clearProps: 'clipPath' });

    /* =====================================================
       ANIMACIONES POR DIAPOSITIVA
       ===================================================== */
    let activas = [];
    const registrar = tl => { if (tl) activas.push(tl); return tl; };
    const detenerActivas = () => { activas.forEach(t => t.kill()); activas = []; };

    // Portada: f(x) y las tres familias de curvas
    function animPortada(slide) {
        const svg = $('[data-portada]', slide);
        const p = new Plano(svg, { x0: 0, x1: 6, y0: -2, y1: 10, dx: 1, dy: 2 });
        const curvas = [
            [p.curva(x => x + 1, 'amarilla', [0, 6]), 'x + 1', 5.1, 7.6, 'amarilla'],
            [p.curva(x => 2 ** x, 'rosa', [0, 3.33]), '2ˣ', 3.4, 9.6, 'rosa'],
            [p.curva(x => Math.log2(x), 'celeste', [0.26, 6]), 'log₂ x', 4.6, 1.5, 'celeste']
        ];
        curvas.forEach(([c, txt, x, y, cl], i) => {
            registrar(dibujar(c, 1.3, .3 + i * 1.1));
            const t = p.rotulo(txt, x, y, cl);
            registrar(escribir(t, .5, 1.3 + i * 1.1));
        });
    }

    /* ---------- 3.1 Máquina de funciones ---------- */
    const REGLAS = {
        suma: { txt: 'f(x) = x + 1', corta: 'x+1', f: x => x + 1, como: (x, y) => `f(${x}) = ${x} + 1 = ${num(y)}` },
        huevos: { txt: 'ganancia(x) = 10x', corta: '10x', f: x => 10 * x, como: (x, y) => `ganancia(${x}) = 10 × ${x} = ${num(y)}` },
        exp: { txt: 'f(x) = 2ˣ', corta: '2ˣ', f: x => 2 ** x, como: (x, y) => `f(${x}) = 2 elevado a ${x} = ${num(y)}` },
        log: { txt: 'f(x) = log₂(x)', corta: 'log₂', f: x => (x > 0 ? Math.log2(x) : NaN), como: (x, y) => (Number.isNaN(y) ? `log₂(0) no existe: ninguna potencia de 2 da 0` : `log₂(${x}) = ${num(y)}, porque 2 elevado a ${num(y)} da ${x}`) }
    };
    const maquina = { regla: 'suma', usos: 0, reglas: new Set(), ocupada: false };
    function usarMaquina(x, boton) {
        if (maquina.ocupada) return;
        maquina.ocupada = true;
        const r = REGLAS[maquina.regla], y = r.f(x);
        const entra = $('[data-ficha-entra]'), sale = $('[data-ficha-sale]');
        entra.textContent = x; entra.hidden = false; sale.hidden = true;
        const tl = gsap.timeline({ onComplete: () => { maquina.ocupada = false; } });
        tl.fromTo(entra, { y: -70, opacity: 0, scale: .7 }, { y: 0, opacity: 1, scale: 1, duration: .45, ease: 'back.out(2)' })
          .to(entra, { y: 40, opacity: 0, duration: .3, ease: 'power2.in' })
          .to('[data-engranaje].g1', { rotation: '+=240', duration: .8, ease: 'power1.inOut' }, '<')
          .to('[data-engranaje].g2', { rotation: '-=300', duration: .8, ease: 'power1.inOut' }, '<')
          .add(() => {
              entra.hidden = true;
              sale.textContent = Number.isNaN(y) ? '∄' : num(y);
              sale.hidden = false;
              $('[data-maquina-nota]').textContent = r.como(x, y);
              const li = document.createElement('li');
              li.textContent = Number.isNaN(y) ? `${r.corta}: ${x} → no existe` : `${r.corta}: ${x} → ${num(y)}`;
              if (Number.isNaN(y)) li.className = 'no';
              const tabla = $('[data-tabla-maquina]');
              tabla.prepend(li); while (tabla.children.length > 8) tabla.lastChild.remove();
              gsap.from(li, { x: -20, opacity: 0, duration: .35 });
          })
          .fromTo(sale, { y: -30, opacity: 0, scale: .6 }, { y: 0, opacity: 1, scale: 1, duration: .45, ease: 'back.out(2.4)' });
        maquina.usos++; maquina.reglas.add(maquina.regla);
        if (maquina.usos >= 4 && maquina.reglas.size >= 2) descubrir('maquina', boton);
    }
    function elegirRegla(boton) {
        maquina.regla = boton.dataset.regla;
        $$('[data-regla]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        const t = $('[data-regla-texto]'); t.textContent = REGLAS[maquina.regla].txt;
        escribir(t, .6);
    }

    /* ---------- 3.2 Lineal: vender huevos ---------- */
    const lin = { m: 10, b: 0, x: 5, plano: null };
    function lineal(slide, animar) {
        if (!lin.plano) {
            lin.plano = new Plano($('[data-plano="lineal"]'), { x0: 0, x1: 10, y0: 0, y1: 300, dx: 1, dy: 50, ex: 'huevos', ey: 'ganancia' });
            const p = lin.plano;
            lin.recta = p.curva(x => lin.m * x + lin.b, 'amarilla');
            lin.guias = p.guias();
            lin.corte = p.punto(0, 0, 'celeste', 6);
            lin.punto = p.punto(5, 50, 'amarilla', 8);
            lin.rot = p.rotulo('', 5, 50, 'amarilla');
        }
        pintarLineal();
        if (animar) registrar(dibujar(lin.recta, 1.1));
    }
    function pintarLineal() {
        const p = lin.plano, { m, b, x } = lin, y = m * x + b;
        p.actualizar(lin.recta, t => m * t + b);
        p.mover(lin.punto, x, y); p.mover(lin.corte, 0, b); p.moverGuias(lin.guias, x, y);
        lin.rot.textContent = `(${x}, ${y})`;
        p.moverRotulo(lin.rot, x, y, x > 7 ? -86 : 12, -12);
        const f = `ganancia(x) = ${m}x${b ? ' + ' + b : ''}`;
        $('[data-formula-lineal]').textContent = f;
        $('[data-resultado-lineal]').textContent = `ganancia(${x}) = ${m} × ${x}${b ? ' + ' + b : ''} = ${y}`;
        $('[data-m-txt]').textContent = m; $('[data-b-txt]').textContent = b;
        $('[data-out="m"]').textContent = m; $('[data-out="b"]').textContent = b; $('[data-out="x"]').textContent = x;
        $('[data-huevos]').innerHTML = I('egg').repeat(x);
        if (b > 0) $('[data-nota-lineal]').innerHTML = `Con <b>b = ${b}</b> la recta corta el eje vertical en ${b}: es tu punto de partida, aunque hoy no vendas nada.`;
    }

    /* ---------- 3.3 Exponencial: bacterias / medicina ---------- */
    const expo = { modo: 'crece', h: 0, plano: null };
    function exponencial(slide, animar) {
        const crece = expo.modo === 'crece';
        if (!expo.plano || expo.plano.modo !== expo.modo) {
            const cfg = crece ? { x0: 0, x1: 6, y0: 0, y1: 64, dx: 1, dy: 8, ex: 'horas', ey: 'bacterias' }
                              : { x0: 0, x1: 6, y0: 0, y1: 1, dx: 1, dy: .25, ex: 'horas', ey: 'dosis', fy: v => num(v) };
            expo.plano = expo.plano ? (expo.plano.configurar(cfg), expo.plano) : new Plano($('[data-plano="exponencial"]'), cfg);
            expo.plano.modo = expo.modo;
            const p = expo.plano, f = crece ? (x => 2 ** x) : (x => .5 ** x);
            expo.curva = p.curva(f, crece ? 'rosa' : 'celeste');
            expo.guias = p.guias();
            expo.punto = p.punto(0, 1, crece ? 'rosa' : 'celeste', 8);
            animar = true;
        }
        pintarExpo(false);
        if (animar) registrar(dibujar(expo.curva, 1.3));
    }
    function pintarExpo(animarPlaca) {
        const crece = expo.modo === 'crece', h = expo.h, y = crece ? 2 ** h : .5 ** h, p = expo.plano;
        p.mover(expo.punto, h, y); p.moverGuias(expo.guias, h, y);
        $('[data-out="h"]').textContent = h;
        const placa = $('[data-placa]');
        placa.classList.toggle('mitad', !crece);
        if (crece) {
            const antes = placa.children.length, n = 2 ** h;
            placa.innerHTML = '<span></span>'.repeat(n);
            if (animarPlaca && n > antes) gsap.from([...placa.children].slice(antes), { scale: 0, duration: .4, stagger: .01, ease: 'back.out(3)' });
            $('[data-resultado-exp]').innerHTML = `f(${h}) = 2<sup>${h}</sup> = ${n} ${n === 1 ? 'bacteria' : 'bacterias'}`;
        } else {
            // 64 cuadritos de dosis: queda la fracción (½)^h
            const quedan = 64 * y;
            placa.innerHTML = Array.from({ length: 64 }, (_, i) => `<span style="opacity:${i < quedan ? 1 : .15}"></span>`).join('');
            $('[data-resultado-exp]').innerHTML = `f(${h}) = (½)<sup>${h}</sup> = ${num(y, 4)} de la dosis`;
        }
        if (crece && h === 6) descubrir('exponencial', $('[data-resultado-exp]'));
    }
    function cambiarExpo(boton) {
        expo.modo = boton.dataset.exp;
        $$('[data-exp]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        const crece = expo.modo === 'crece';
        $('[data-formula-exp]').innerHTML = crece ? 'f(x) = 2<sup>x</sup>' : 'f(x) = (½)<sup>x</sup>';
        $('[data-exp-texto]').innerHTML = crece
            ? 'Una bacteria se duplica cada hora. La variable está en el <b>exponente</b>: por eso al principio crece lento y luego se dispara.'
            : 'Una medicina se reduce a la mitad cada hora en tu cuerpo. Con base menor que 1, la exponencial <b>decrece</b>: cada hora queda la mitad de lo que había.';
        escribir($('[data-formula-exp]'), .6);
        exponencial(null, true);
        if (!crece) descubrir('exponencial', boton);
    }

    /* ---------- 3.4 Logarítmica: gallinas y el reflejo de 2^x ---------- */
    const loga = { n: 3, plano: null, reflejado: false, animando: false };
    function logaritmica(slide, animar) {
        if (!loga.plano || loga.reflejado) {
            const cfg = { x0: 0, x1: 64, y0: 0, y1: 7, dx: 8, dy: 1, ex: 'gallinas', ey: 'días' };
            loga.plano = loga.plano ? (loga.plano.configurar(cfg), loga.plano) : new Plano($('[data-plano="logaritmica"]'), cfg);
            loga.reflejado = false;
            const p = loga.plano;
            loga.curva = p.curva(x => Math.log2(x), 'celeste', [0.6, 64]);
            loga.guias = p.guias();
            loga.punto = p.punto(8, 3, 'celeste', 8);
            loga.rot = p.rotulo('', 8, 3, 'celeste');
            animar = true;
            $('[data-accion="reflejo"]').innerHTML = `${I('flip-horizontal-2')} Ver la relación con 2<sup>x</sup>`;
        }
        pintarLog();
        if (animar) registrar(dibujar(loga.curva, 1.3));
    }
    function pintarLog() {
        const n = loga.n, g = 2 ** n, p = loga.plano;
        if (!loga.reflejado) {
            p.mover(loga.punto, g, n); p.moverGuias(loga.guias, g, n);
            loga.rot.textContent = `(${g}, ${n})`; p.moverRotulo(loga.rot, g, n, g > 40 ? -74 : 12, -12);
        }
        $('[data-out="g"]').textContent = g;
        const gal = $('[data-gallinero]');
        gal.innerHTML = I('bird').repeat(g);
        gal.style.fontSize = g > 16 ? '13px' : '';
        const mult = n === 0 ? 'no hace falta duplicar' : Array(n).fill('2').join(' × ') + ' = ' + g;
        $('[data-resultado-log]').innerHTML = `log<sub>2</sub>(${g}) = ${n} ${n === 1 ? 'día' : 'días'}${n ? ', porque ' + mult : ': ya tienes 1 gallina'}`;
    }
    /** Refleja la curva 2^x sobre la recta y = x: el resultado es log2(x). */
    function reflejo(boton) {
        if (loga.animando) return;
        if (loga.reflejado) { logaritmica(null, true); return; }
        loga.reflejado = true; loga.animando = true;
        const p = loga.plano;
        p.configurar({ x0: -2, x1: 8, y0: -2, y1: 8, dx: 1, dy: 1 });
        const diag = p.curva(x => x, 'guia');
        const expC = p.curva(x => 2 ** x, 'rosa', [-2, 3]);
        const espejo = svgEl('path', { class: 'curva rosa' }, p.gc);
        const rExp = p.rotulo('2ˣ', 1.6, 4.4, 'rosa'), rDiag = p.rotulo('y = x', 6.2, 7.1, 'tiza');
        const forma = t => {
            let d = '';
            for (let i = 0; i <= 120; i++) {
                const s = -2 + 5 * i / 120, a = [s, 2 ** s], b = [2 ** s, s];
                d += (i ? 'L' : 'M') + p.sx(a[0] + (b[0] - a[0]) * t).toFixed(1) + ' ' + p.sy(a[1] + (b[1] - a[1]) * t).toFixed(1);
            }
            return d;
        };
        const estado = { t: 0 };
        const tl = gsap.timeline({ onComplete: () => { loga.animando = false; descubrir('logaritmica', boton); } });
        tl.add(dibujar(diag, .6) || gsap.to({}, { duration: 0 }))
          .add(escribir(rDiag, .4), '<.2')
          .add(dibujar(expC, 1) || gsap.to({}, { duration: 0 }))
          .add(escribir(rExp, .4), '<.3')
          .add(() => { espejo.setAttribute('d', forma(0)); })
          .to(estado, { t: 1, duration: 2, ease: 'power2.inOut', onUpdate: () => espejo.setAttribute('d', forma(estado.t)) }, '+=.3')
          .add(() => { espejo.setAttribute('class', 'curva celeste'); const r = p.rotulo('log₂ x', 5.4, 1.6, 'celeste'); escribir(r, .5); });
        registrar(tl);
        boton.innerHTML = `${I('rotate-ccw')} Volver a las gallinas`;
        $('[data-nota-log]').innerHTML = 'Cada punto (x, 2<sup>x</sup>) se convierte en (2<sup>x</sup>, x): la logarítmica es la <b>inversa</b> de la exponencial, su reflejo sobre la recta y = x.';
    }

    /* ---------- 3.5 La carrera ---------- */
    const CORREDORES = {
        lin: { f: x => 10 * x, clase: 'amarilla' },
        exp: { f: x => 2 ** x, clase: 'rosa' },
        log: { f: x => 25 * Math.log2(x + 1), clase: 'celeste' }
    };
    const carrera = { plano: null, corriendo: false };
    function prepararCarrera() {
        if (!carrera.plano) carrera.plano = new Plano($('[data-plano="carrera"]'), { x0: 0, x1: 10, y0: 0, y1: 120, dx: 1, dy: 20 });
        const p = carrera.plano;
        p.configurar(p.cfg);
        Object.values(CORREDORES).forEach(c => { c.path = p.curva(c.f, c.clase, [0, 0]); c.punto = p.punto(0, c.f(0), c.clase, 7); });
        pintarCarrera(0);
    }
    function pintarCarrera(x) {
        const p = carrera.plano;
        let lider = null, mejor = -Infinity;
        Object.entries(CORREDORES).forEach(([k, c]) => {
            const y = c.f(x);
            p.actualizar(c.path, c.f, [0, x]);
            p.mover(c.punto, x, Math.min(y, p.cfg.y1 + 6));
            c.punto.style.opacity = y > p.cfg.y1 + 6 ? 0 : 1;
            $(`[data-valor="${k}"]`).textContent = num(y, 1);
            if (y > mejor) { mejor = y; lider = k; }
        });
        $$('[data-corredores] li').forEach(li => li.classList.toggle('lider', x > 0 && li.classList.contains('c-' + lider)));
        $('[data-carrera-x]').textContent = `x = ${num(x, 1)}`;
    }
    function correr(boton) {
        if (carrera.corriendo) return;
        carrera.corriendo = true; boton.disabled = true;
        prepararCarrera();
        const t = { x: 0 };
        registrar(gsap.to(t, {
            x: 10, duration: 7, ease: 'none',
            onUpdate: () => pintarCarrera(t.x),
            onComplete: () => {
                carrera.corriendo = false; boton.disabled = false;
                boton.innerHTML = `${I('rotate-ccw')} Repetir la carrera`;
                const c = $('[data-carrera-conclusion]'); c.hidden = false; gsap.from(c, { y: 16, opacity: 0, duration: .5 });
                descubrir('carrera', c);
            }
        }));
    }

    /* ---------- Misión 1: atina a la recta ---------- */
    const FACTURAS = [[1, 35], [2, 50], [4, 80]]; // costo(x) = 15x + 20 (miles de pesos)
    const m1 = { m: 5, b: 0, plano: null };
    function mision1(slide, animar) {
        if (!m1.plano) {
            m1.plano = new Plano($('[data-plano="mision1"]'), { x0: 0, x1: 6, y0: 0, y1: 120, dx: 1, dy: 20, ex: 'GB', ey: 'costo' });
            const p = m1.plano;
            m1.recta = p.curva(x => m1.m * x + m1.b, 'amarilla');
            m1.metas = FACTURAS.map(([x, y]) => { p.punto(x, y, 'tiza', 5); return svgEl('circle', { cx: p.sx(x), cy: p.sy(y), r: 13, class: 'punto-meta' }, p.gp); });
        }
        pintarM1();
        if (animar) registrar(dibujar(m1.recta, 1));
    }
    function pintarM1() {
        const { m, b } = m1;
        m1.plano.actualizar(m1.recta, x => m * x + b);
        $('[data-formula-m1]').textContent = `costo(x) = ${m}x + ${b}`;
        $('[data-out="m1m"]').textContent = m; $('[data-out="m1b"]').textContent = b;
        FACTURAS.forEach(([x, y], i) => { m1.metas[i].style.stroke = Math.abs(m * x + b - y) < .01 ? 'var(--tiza-verde)' : ''; });
    }
    function comprobarM1(boton) {
        const bien = FACTURAS.filter(([x, y]) => Math.abs(m1.m * x + m1.b - y) < .01).length;
        if (bien === 3) {
            const nueva = completarMision('m1', 'punteria', 30, boton);
            retro('m1', true, nueva ? '¡En el blanco! costo(x) = 15x + 20: 20 mil de cargo fijo y 15 mil por cada GB.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m1', false, `La recta pasa por ${bien} de 3 facturas. Pista: mira cuánto sube el costo por cada GB y dónde corta el eje vertical.`);
    }

    /* =====================================================
       MISIONES
       ===================================================== */
    function completarMision(id, insignia, xp, origen) {
        if (estado.misiones[id]) return false;
        estado.misiones[id] = true; guardar();
        sumarXP(xp, origen); ganarInsignia(insignia, origen);
        return true;
    }
    const retro = (id, ok, html) => { const r = $(`[data-retro="${id}"]`); r.className = 'retro ' + (ok ? 'ok' : 'mal'); r.innerHTML = html; gsap.from(r, { y: 10, opacity: 0, duration: .35 }); };

    // Misión 2: los retos del OVA original
    const RESPUESTAS_M2 = ['70', '32', '4'];
    function mision2(boton) {
        let bien = 0;
        $$('[data-m2]').forEach(inp => {
            const ok = inp.value.trim().replace(/[.,\s]/g, '') === RESPUESTAS_M2[+inp.dataset.m2];
            inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok);
            if (ok) bien++; else gsap.fromTo(inp, { x: -6 }, { x: 0, duration: .4, ease: 'elastic.out(1, .3)' });
        });
        if (bien === 3) {
            const nueva = completarMision('m2', 'calculista', 30, boton);
            retro('m2', true, nueva ? '¡Perfecto! 10 × 7 = 70 · 2<sup>5</sup> = 32 · log<sub>2</sub>(16) = 4.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', false, `Tienes ${bien} de 3. Repasa la máquina de funciones y las diapositivas de cada tipo.`);
    }

    // Misión 3: clasificar situaciones
    function caso(boton) {
        const c = boton.closest('.m3-caso'), grupo = boton.closest('[data-mision-casos]');
        if (c.classList.contains('resuelto')) return;
        $$('button', c).forEach(b => b.classList.remove('mal'));
        if (boton.dataset.opcion === c.dataset.correcta) {
            boton.classList.add('ok'); c.classList.add('resuelto');
            gsap.fromTo(c, { scale: 1.04 }, { scale: 1, duration: .4 });
        } else {
            boton.classList.add('mal');
            gsap.fromTo(c, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        }
        const total = $$('.m3-caso', grupo).length, resueltos = $$('.m3-caso.resuelto', grupo).length;
        if (resueltos === total) {
            const nueva = completarMision('m3', 'clasificador', 40, boton);
            retro('m3', true, nueva ? '¡Ojo de matemático! Reconociste las tres familias.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m3', boton.classList.contains('ok'), `${resueltos} de ${total} situaciones resueltas.`);
    }

    /* =====================================================
       EVALUACIÓN (cuestionario del OVA original, una pregunta a la vez)
       ===================================================== */
    const quizData = [
        { question: '¿Cuál es el resultado de la función polinómica ganancia(x) = 8x si vendes 6 huevos?', options: ['14', '48', '42', '36'], correct: 1, ok: '¡Correcto! 8 × 6 = 48, así calculas la ganancia polinómica.', mal: 'Recuerda que la ganancia es 8 × 6 = 48.' },
        { question: '¿Cuál de las siguientes funciones representa un crecimiento exponencial?', options: ['f(x) = 2x + 1', 'f(x) = 2^x', 'f(x) = x^2', 'f(x) = log(x)'], correct: 1, ok: '¡Bien! f(x) = 2^x es exponencial porque la variable está en el exponente.', mal: 'Solo f(x) = 2^x es exponencial: la variable está en el exponente.' },
        { question: 'Si tienes una función logarítmica f(x) = log2(x), ¿cuál es el valor de f(16)?', options: ['4', '8', '2', '16'], correct: 0, ok: '¡Exacto! log2(16) = 4 porque 2 × 2 × 2 × 2 = 16.', mal: 'log2(16) = 4, porque 2 elevado a 4 es 16.' },
        { question: '¿Qué representa la gráfica de una función logarítmica?', options: ['Un crecimiento muy rápido al principio y luego lento', 'Una línea recta', 'Un crecimiento lento que se acelera mucho', 'Una curva que nunca baja'], correct: 0, ok: '¡Muy bien! La gráfica logarítmica crece rápido al principio y luego más lento.', mal: 'La gráfica logarítmica crece rápido y luego se aplana, como viste en la carrera.' },
        { question: '¿Cuál es la principal diferencia entre una función exponencial y una logarítmica?', options: ['La exponencial muestra el tiempo necesario para alcanzar una cantidad y la logarítmica el crecimiento', 'La logarítmica muestra el tiempo necesario para alcanzar una cantidad y la exponencial el crecimiento', 'Ambas muestran lo mismo', 'Ninguna de las anteriores'], correct: 1, ok: '¡Perfecto! La logarítmica responde «cuánto tiempo»; la exponencial, «cuánto crece».', mal: 'La logarítmica indica «cuánto tiempo»; la exponencial, «cuánto crece».' }
    ];
    const quiz = { k: 0, aciertos: 0, resultados: [], puntos: $('[data-quiz-puntos]'), tarjeta: $('[data-quiz-tarjeta]') };
    function quizPintarPuntos() {
        quiz.puntos.innerHTML = quizData.map((_, n) => `<span class="${quiz.resultados[n] !== undefined ? (quiz.resultados[n] ? 'ok' : 'mal') : (n === quiz.k ? 'actual' : '')}"></span>`).join('');
    }
    function quizIniciar() { quiz.k = 0; quiz.aciertos = 0; quiz.resultados = []; quizMostrar(); }
    function quizMostrar() {
        quizPintarPuntos();
        if (quiz.k >= quizData.length) return quizFinal();
        const q = quizData[quiz.k];
        quiz.tarjeta.innerHTML = '';
        const h = document.createElement('h3'); h.textContent = `${quiz.k + 1}. ${q.question}`;
        const ops = document.createElement('div'); ops.className = 'quiz-opciones';
        q.options.forEach((t, n) => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-opcion';
            b.textContent = `${String.fromCharCode(65 + n)}. ${t}`;
            b.addEventListener('click', () => quizResponder(n, b));
            ops.appendChild(b);
        });
        const pie = document.createElement('div'); pie.className = 'fila-centro'; pie.innerHTML = '<p class="retro" data-quiz-retro aria-live="polite"></p>';
        quiz.tarjeta.append(h, ops, pie);
        gsap.fromTo(quiz.tarjeta, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: .45, ease: 'power2.out' });
    }
    function quizResponder(n, boton) {
        const q = quizData[quiz.k], ok = n === q.correct;
        const ops = $$('.quiz-opcion', quiz.tarjeta);
        ops.forEach(b => { b.disabled = true; });
        ops[q.correct].classList.add('ok');
        if (!ok) { boton.classList.add('mal'); gsap.fromTo(boton, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }); }
        else gsap.fromTo(boton, { scale: 1.04 }, { scale: 1, duration: .4 });
        quiz.resultados[quiz.k] = ok; if (ok) quiz.aciertos++;
        const r = $('[data-quiz-retro]', quiz.tarjeta);
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.textContent = ok ? q.ok : q.mal;
        const sig = document.createElement('button'); sig.type = 'button'; sig.className = 'btn';
        sig.textContent = quiz.k === quizData.length - 1 ? 'Ver resultado' : 'Siguiente →';
        sig.addEventListener('click', () => { quiz.k++; quizMostrar(); });
        r.parentElement.appendChild(sig); sig.focus();
        quizPintarPuntos();
    }
    function quizFinal() {
        const pct = Math.round(quiz.aciertos / quizData.length * 100);
        const estrellas = pct >= 80 ? 3 : pct >= 60 ? 2 : pct > 0 ? 1 : 0;
        const filas = [0, 1, 2].map(i => I('star', i < estrellas ? '' : 'apagada')).join('');
        quiz.tarjeta.innerHTML = `<div class="quiz-final">
            <div class="estrellas" aria-label="${estrellas} de 3 estrellas">${filas}</div>
            <h3>Obtuviste ${quiz.aciertos} de ${quizData.length} (${pct}%)</h3>
            <p>${pct >= 80 ? '¡Dominas las funciones polinómicas, exponenciales y logarítmicas!' : pct >= 60 ? 'Vas bien: repasa las preguntas en las que fallaste.' : 'Repasa el contenido y vuelve a intentarlo.'}</p>
            <button type="button" class="btn" data-quiz-otra>${I('rotate-ccw')} Intentar de nuevo</button></div>`;
        $('[data-quiz-otra]', quiz.tarjeta).addEventListener('click', quizIniciar);
        gsap.from($$('.quiz-final > *', quiz.tarjeta), { y: 30, opacity: 0, duration: .5, stagger: .12, ease: 'back.out(1.6)' });
        if (pct >= 60) celebrar($('.estrellas', quiz.tarjeta), `${pct}%`);
    }

    /* =====================================================
       ENTRADA A CADA DIAPOSITIVA
       ===================================================== */
    const ANIMACIONES = {
        portada: animPortada,
        lineal: s => lineal(s, true),
        exponencial: s => exponencial(s, true),
        logaritmica: s => logaritmica(s, true),
        carrera: () => { if (!carrera.corriendo) prepararCarrera(); },
        mision1: s => mision1(s, true)
    };
    function alEntrar(slide) {
        detenerActivas();
        carrera.corriendo = false;
        const bc = $('[data-accion="carrera"]'); if (bc) bc.disabled = false;
        loga.animando = false;
        const entra = $$('.entra', slide);
        if (entra.length) registrar(gsap.fromTo(entra, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .07, ease: 'power2.out', clearProps: 'transform,opacity' }));
        const fn = ANIMACIONES[slide.dataset.anim];
        if (fn) fn(slide);
    }

    /* =====================================================
       EVENTOS
       ===================================================== */
    const MOVIL = window.matchMedia('(max-width: 699px)').matches;
    const SECCIONES = $$('.reveal .slides > section');
    function irA(h) {
        if (MOVIL) SECCIONES[h].scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'start' });
        else Reveal.slide(h, 0);
    }

    document.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.ir !== undefined) return irA(+b.dataset.ir);
        if (b.dataset.x !== undefined) return usarMaquina(+b.dataset.x, b);
        if (b.dataset.regla) return elegirRegla(b);
        if (b.dataset.exp) return cambiarExpo(b);
        if (b.dataset.opcion) return caso(b);
        switch (b.dataset.accion) {
            case 'reflejo': return reflejo(b);
            case 'carrera': return correr(b);
            case 'm1': return comprobarM1(b);
            case 'm2': return mision2(b);
        }
    });
    document.addEventListener('input', e => {
        const t = e.target;
        if (t.dataset.lineal) { lin[t.dataset.lineal] = +t.value; if (lin.plano) pintarLineal(); if (lin.b > 0) descubrir('lineal', $('[data-nota-lineal]')); }
        if (t.hasAttribute('data-exp-x')) { expo.h = +t.value; if (expo.plano) pintarExpo(true); }
        if (t.hasAttribute('data-log-n')) { loga.n = +t.value; if (loga.plano && !loga.reflejado) pintarLog(); else if (loga.plano) logaritmica(null, false); }
        if (t.dataset.m1) { m1[t.dataset.m1] = +t.value; if (m1.plano) pintarM1(); }
    });

    /* =====================================================
       ARRANQUE: diapositivas (escritorio/tableta) o página (celular)
       ===================================================== */
    function marcarNav(h) { $$('.barra-nav button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.ir === h))); }
    function comun() { refrescarProgreso(); quizIniciar(); }

    function iniciarMovil() {
        document.body.classList.add('modo-movil');
        $$('.fragment').forEach(f => f.classList.add('visible'));
        comun();
        marcarNav(0);
        // Cada lámina se prepara y anima la primera vez que entra en pantalla
        const vista = new WeakSet();
        const laminas = $$('.reveal .slides section').filter(s => !s.querySelector(':scope > section'));
        const io = new IntersectionObserver(entradas => entradas.forEach(e => {
            if (!e.isIntersecting) return;
            const s = e.target;
            marcarNav(SECCIONES.indexOf(s.closest('.slides > section')));
            if (vista.has(s)) return;
            vista.add(s);
            const fn = ANIMACIONES[s.dataset.anim]; if (fn) fn(s);
        }), { threshold: 0.25 });
        laminas.forEach(s => io.observe(s));
    }

    function iniciarReveal() {
        Reveal.initialize({
            embedded: true, hash: true, width: 1280, height: 720, margin: 0.04, center: false,
            controls: true, controlsTutorial: true, progress: true,
            transition: MOVIMIENTO ? 'slide' : 'none', backgroundTransition: MOVIMIENTO ? 'fade' : 'none',
            scrollActivationWidth: 700
        }).then(() => { comun(); marcarNav(Reveal.getIndices().h); alEntrar(Reveal.getCurrentSlide()); });
        Reveal.on('slidechanged', e => { marcarNav(e.indexh); alEntrar(e.currentSlide); });
    }

    if (MOVIL) iniciarMovil(); else iniciarReveal();
})();
