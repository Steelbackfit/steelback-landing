/* Página: formulario y líneas de tiempo ligadas al scroll. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.'), coma = n => n.toFixed(1).replace('.', ',');

/* Lista de espera: tabla lista_espera de Supabase. La clave es la pública: solo permite apuntarse, no leer. */
const SB = 'https://lruwmfxihuopagwxdfpt.supabase.co/rest/v1/rpc/apuntarse_lista', SB_KEY = 'sb_publishable_K48BTAYN_UlXfuz3TrySvQ_fc15woCx', PRIVACIDAD = '2026-12-24';
const conectada = /(^|\.)steelbackfit\.com$|steelback-landing\.pages\.dev$|^localhost$/.test(location.hostname);
$('#f').addEventListener('submit', async e => { e.preventDefault(); const f = e.target, n = $('#nombre'), c = $('#correo'), m = $('#msg'), b = $('.btn', f), nombre = n.value.trim(), correo = c.value.trim();
  const mal = (i, t) => { m.textContent = t; i.setAttribute('aria-invalid', 'true'); i.focus() }; n.removeAttribute('aria-invalid'); c.removeAttribute('aria-invalid');
  if (!nombre) return mal(n, 'Escribe tu nombre.');
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(correo)) return mal(c, 'Escribe un correo válido, como nombre@correo.com.');
  if (!conectada) { m.textContent = 'Esto es una vista previa: tus datos no se han guardado.'; return }
  const listo = () => { f.classList.add('ok'); m.textContent = `Estás dentro, ${nombre}. Te escribiremos en cuanto la primera versión esté lista.` };
  if ($('#web').value) return listo();
  b.disabled = true; m.textContent = 'Guardando…';
  try { const r = await fetch(SB, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ p_nombre: nombre, p_correo: correo, p_privacidad: PRIVACIDAD }) });
    if (r.ok) return listo(); const d = await r.json().catch(() => ({})); if (d.message === 'correo_no_valido') return mal(c, 'Ese correo no parece válido. Revísalo.'); throw 0 }
  catch { m.textContent = 'No se ha podido guardar. Comprueba tu conexión y vuelve a intentarlo.' }
  finally { b.disabled = false } });

/* El móvil se dibuja a 393 x 852, como en el diseño, y se escala */
const dev = $('#dev'), fit = () => dev.style.transform = `scale(${dev.parentNode.clientWidth / 393})`; fit(); const phRo = new ResizeObserver(fit); phRo.observe(dev.parentNode);

if (!(self.gsap && self.ScrollTrigger)) document.body.classList.add('nojs');
else {
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
/* Desplazamiento con inercia para rueda y trackpad; en pantallas táctiles se deja el del sistema */
const suave = !still && self.Lenis && matchMedia('(hover:hover) and (pointer:fine)').matches ? new Lenis({ lerp: .1, wheelMultiplier: .9, smoothWheel: true }) : null;
if (suave) { suave.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => suave.raf(t * 1000)); gsap.ticker.lagSmoothing(0) }
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const d = $(a.getAttribute('href')); if (!d) return; e.preventDefault(); if (suave) suave.scrollTo(d, { immediate: true, force: true }); else d.scrollIntoView(); history.replaceState(null, '', a.getAttribute('href')); ScrollTrigger.update(); pelis.forEach(m => m.nuevo = true); if (d.id === 'lista' && suave) $('#nombre').focus({ preventScroll: true }) }));
/* Cada escena es una película atada al desplazamiento.
   1. Reparto: el recorrido se reparte según lo que se mueve en pantalla, no según el tiempo de la película. Así el mismo gesto
      produce siempre el mismo movimiento visible y no hay arranques y frenazos entre un cambio de pantalla y el siguiente.
   2. Seguimiento: un muelle sin rebote sigue al dedo o la rueda, con un tope de velocidad visible en los gestos bruscos.
      Nunca salta: si va por detrás, alcanza su sitio moviéndose. */
const pelis = [], PASO = .05;
const peli = (sel, start = 'top top', end = 'bottom bottom') => { const f = gsap.timeline({ paused: true, defaults: { ease: 'none' } }), m = { f, x: 0, v: 0, meta: 0, el: $(sel), nuevo: true, tope: 9, tabla: null, total: 0 }; pelis.push(m); ScrollTrigger.create({ trigger: sel, start, end, onUpdate: s => m.meta = s.progress, onRefresh: s => m.meta = s.progress }); return f };
/* peso(i): cuánto se ve moverse en el tramo i. tope: máximo por segundo, en esas mismas unidades */
const repartir = (f, peso, tope) => { const m = pelis.find(m => m.f === f), n = Math.ceil(f.duration() / PASO), w = Array.from({ length: n }, (_, i) => peso(i)), t = [0]; const antes = m.total ? m.x / m.total : null; for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = -2; k <= 2; k++) if (w[i + k] !== undefined) { s += w[i + k]; c++ } t.push(t[i] + s / c * PASO) } m.tabla = t; m.total = t[n]; m.tope = tope; m.v = 0; if (antes !== null) m.x = antes * m.total; else m.nuevo = true };
const lugar = (m, s) => { const t = m.tabla; if (!t) return s; let a = 0, b = t.length - 1; while (b - a > 1) { const c = (a + b) >> 1; t[c] <= s ? a = c : b = c } return Math.min(m.f.duration(), (a + (s - t[a]) / (t[b] - t[a] || 1)) * PASO) };
const T = suave ? .15 : .19; let antes = 0;
const muelle = t => { const dt = Math.min(.034, Math.max(.001, t - antes)); antes = t; for (const m of pelis) { const total = m.tabla ? m.total : m.f.duration(), meta = m.meta * total, fino = total * 2e-5; if (Math.abs(meta - m.x) < fino && Math.abs(m.v) < fino * 40) { if (m.x !== meta) m.f.time(lugar(m, m.x = meta)); m.v = 0; continue }
    const r = m.el.getBoundingClientRect(); if (still || m.nuevo || r.bottom < 0 || r.top > innerHeight) { m.x = meta; m.v = 0; m.nuevo = false; m.f.time(lugar(m, meta)); continue }
    const w = 2 / T, k = w * dt, e = 1 / (1 + k + .48 * k * k + .235 * k * k * k), max = (m.tope + .5 * Math.abs(m.x - meta)) * T, c = gsap.utils.clamp(-max, max, m.x - meta), q = (m.v + w * c) * dt; m.v = (m.v - w * q) * e; m.x = gsap.utils.clamp(0, total, m.x - c + (c + q) * e); m.f.time(lugar(m, m.x)) } };
gsap.ticker.add(muelle);
const inn = { autoAlpha: 1, y: 0, duration: .65, ease: 'power2.out' }, out = { autoAlpha: 0, y: still ? 0 : -30, duration: .5 }, hid = { autoAlpha: 0, y: still ? 0 : 44 }, io = 'power2.inOut';

/* Cabecera según el fondo */
const top_ = $('.top'), zonas = [['.q', 'ink'], ['.t', 'ink'], ['.x', 'flat'], ['.f', 'flat white'], ['.e', 'flat white']].map(([s, c]) => [$(s), c]);
const cab = () => { let c = ''; const plato = $('.pl').getBoundingClientRect(); for (const [e, k] of zonas) { const r = e.getBoundingClientRect(); if (r.top <= 50 && r.bottom > 50 && !(e.matches('.f') && plato.top <= 50)) c = k } const n = 'top ' + c; if (top_.className !== n) top_.className = n };
addEventListener('scroll', cab, { passive: true }); addEventListener('resize', cab); cab();

/* 0. Portada y qué es */
peli('.o').to('.linea', { scaleX: 1, duration: .55, ease: 'sine.inOut' }, 0).to('.hero .wrap>*', { autoAlpha: 0, y: still ? 0 : -44, duration: .45, stagger: .05, ease: 'sine.inOut' }, .08).to('.foto', { scale: still ? 1 : 1.1, opacity: .35, duration: 1, ease: 'sine.inOut' }, .05);
const say = $('#say'); say.innerHTML = say.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
peli('.say', 'top 45%').to('#say span', { opacity: 1, stagger: .3, duration: .9 }).to({}, { duration: 1.4 });
peli('.tile.c', 'top 80%', 'top 25%').fromTo('#sube', { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1 });

/* 2. La app, pantalla a pantalla */
const st = $$('.step'), ui = $$('.ui'), rd = $$('.read'), pc = $$('.pic>*'), ds = $$('.ds'), li = $$('.wo li'), nb = $$('.kb i'), N = { kc: 1600, a: 62, b: 92, c: 20, kg: 78.3, cm: 84, s: 0, f: 0 }, nm = ['Pollo al horno con arroz', 'Salmón con arroz'], Q = $$('.ui')[1].querySelector('.cm');
const pick = i => { ds.forEach((o, j) => o.classList.toggle('sel', i === j)); $('#dish').textContent = nm[i] };
const campo = (id, on, t) => { const e = $(id); e.classList.toggle('v', on); e.textContent = t };
const kc = () => { $('#kc').textContent = Math.round(N.kc); $('#m0').textContent = Math.round(N.a); $('#m1').textContent = Math.round(N.b); $('#m2').textContent = Math.round(N.c) };
gsap.set(st.slice(1), hid); /* Las pantallas esperan ya dibujadas justo al lado, para que no se pinten al entrar */ gsap.set(ui.slice(1), { xPercent: still ? 0 : 100, autoAlpha: still ? 0 : 1 }); gsap.set(rd.slice(1), hid); gsap.set(pc.slice(1), { autoAlpha: 0, scale: 1.1 }); gsap.set('#ps', { scaleX: 0 }); gsap.set(nb, { scaleX: i => [62 / 180, 92 / 280, 20 / 62][i] });
const L = peli('.t'), at = (a, c, t) => L.to({}, { duration: .01, onStart: a, onReverseComplete: c }, t), pic = (i, t) => L.to(pc[i], { autoAlpha: 1, scale: 1, duration: .45 }, t);
const go = (a, t) => L.to(st[a], out, t).to(st[a + 1], inn, t + .4).to(rd[a], out, t).to(rd[a + 1], inn, t + .5).to(ui[a], { xPercent: still ? 0 : -100, autoAlpha: still ? 0 : 1, duration: 1.05, ease: 'sine.inOut' }, t).to(ui[a + 1], { xPercent: 0, autoAlpha: 1, duration: 1.05, ease: 'sine.inOut' }, t);
const baja = (i, y, d, t) => L.to(ui[i].querySelector('.sc'), { y, duration: d, ease: 'sine.inOut' }, t), pulsa = (s, t) => L.to(s, { scale: .94, duration: .15, yoyo: true, repeat: 1 }, t);
/* Inicio */
baja(0, -110, 1.2, .5); L.to('#ps', { scaleX: .6, duration: .9 }, .8); baja(0, 0, .8, 2.3); const toca = (e, t) => { pulsa(e, t); L.to(e, { backgroundColor: '#0057ff', duration: .15, yoyo: true, repeat: 1, repeatDelay: .15 }, t) }, pest = (i, k) => ui[i].querySelectorAll('.tb span')[k]; toca(ui[0].querySelector('.ml'), 3);
/* Nutrición: cambia de plato y registra la comida */
go(0, 3.4); pic(1, 3.5); baja(1, -330, 1, 4.4); at(() => pick(1), () => pick(0), 5.7); pic(2, 5.6); at(() => Q.querySelector('.mh em').style.cssText = 'background:#0c8a3c;border-color:#0c8a3c', () => Q.querySelector('.mh em').style.cssText = '', 6.7); L.to(Q.querySelector('.mh em .i'), { opacity: 1, duration: .2 }, 6.7);
baja(1, 0, .8, 7); L.to(N, { kc: 920, a: 117, b: 167, c: 38, duration: .9, onUpdate: kc }, 7.7).to('#arc', { strokeDashoffset: 38, duration: .9 }, 7.7).to(nb, { scaleX: i => [117 / 180, 167 / 280, 38 / 62][i], duration: .9 }, 7.7);
/* Entrenamiento diario */
toca(pest(1, 0), 8.65); go(1, 9); pic(3, 9.1); pulsa('#cr', 10.1); at(() => { $('#cr').textContent = 'SIGUIENTE'; $('#pend').textContent = 'EN PROGRESO'; $('.pd').style.color = '#5b97ff' }, () => { $('#cr').textContent = 'COMENZAR REGISTRO'; $('#pend').textContent = 'PENDIENTE'; $('.pd').style.color = '' }, 10.4);
L.to($$('.wo li em'), { backgroundColor: '#3ddc84', stagger: .4, duration: .2 }, 10.7).to($$('.wo li .i'), { opacity: 1, stagger: .4, duration: .2 }, 10.7).to(N, { s: 2580, duration: 2, onUpdate() { const r = 2700 - N.s; $('#crono').textContent = String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(Math.floor(r % 60)).padStart(2, '0') } }, 10.5);
/* Control semanal */
go(2, 13.2); pic(4, 13.3);
L.to(N, { kg: 78.5, duration: .7, onUpdate() { const on = N.kg > 78.31; campo('#kg', on, on ? coma(N.kg) + ' kg' : '000 kg') } }, 14.4).to(N, { cm: 83.5, duration: .7, onUpdate() { const on = N.cm < 83.98; campo('#cm', on, on ? coma(N.cm) + ' cm' : '000 cm') } }, 15.3);
const vr = $$('.vars span'), es = $$('.es'), nv = [4, 2, 2, 4, 2, 4];
L.to(vr.slice(0, 1), { opacity: 1, duration: .2 }, 14.5).to(vr.slice(1, 3), { opacity: 1, stagger: .15, duration: .2 }, 15.4);
L.to('#cs', { y: () => -Math.max(0, $('#cs').offsetHeight - 731 + 122), duration: 3, ease: 'power1.inOut' }, 16.2).to(vr.slice(3), { opacity: 1, stagger: .2, duration: .25 }, 16.3);
es.forEach((e, k) => { const o = e.querySelectorAll('i')[nv[k] - 1], m = e.querySelector('small'); at(() => { o.style.cssText = 'background:#0057ff;border-color:#8db6ff;box-shadow:0 0 0 4px #0057ff40'; m.textContent = 'Registrado' }, () => { o.style.cssText = ''; m.textContent = 'Sin registrar' }, 17.5 + k * .27) });
pulsa('#reg', 19.5); at(() => { $('#reg b').textContent = 'REGISTRADO' }, () => { $('#reg b').textContent = 'REGISTRAR' }, 19.8); L.to('#reg', { backgroundColor: '#0c8a3c', duration: .25 }, 19.8);
/* Progreso */
gsap.set('.ln1p circle,.ln2p circle,.ln3p circle', { scale: 0, transformOrigin: '50% 50%' });
toca(pest(3, 3), 20.05); go(3, 20.4); pic(5, 20.5); 
L.to(N, { f: 8, duration: .9, onUpdate() { $('#fz').textContent = Math.round(N.f) } }, 21).to('.ln1', { strokeDashoffset: 0, duration: 1.1 }, 21.3).to('.ln1p circle', { scale: 1, stagger: .22, duration: .15 }, 21.3).to('.ar1', { opacity: 1, duration: .6 }, 22);
L.to('#ps5', { y: () => -($('#evo').offsetTop + 4), duration: 1.5, ease: 'power1.inOut' }, 22.8).to('.ln2,.ln3', { strokeDashoffset: 0, duration: 1.2 }, 24).to('.ln2p circle', { scale: 1, stagger: .15, duration: .15 }, 24).to('.ln3p circle', { scale: 1, stagger: .15, duration: .15 }, 24).to('.ar2', { opacity: 1, duration: .6 }, 24.7).to('#ps5', { y: () => -Math.max(0, $('#ps5').offsetHeight - 731 + 122), duration: .8, ease: 'power1.inOut' }, 25.4).to({}, { duration: .9 });

/* 1. HAPO */
const E = Hapo($('#cv'), still), S = E.S, b = $$('.b'), tx = i => b[i].querySelectorAll('.wrap>*'), P = $$('.prob div'), pr = { v: 0 }, pv = [72, 18, 10], K = { v: 2900, c: 369 }, Y = { v: 0 };
b.forEach((_, i) => gsap.set(tx(i), hid)); gsap.set(E.names, { autoAlpha: 0 }); gsap.set('.prob', hid); gsap.set('.prob i', { scaleX: 0 }); gsap.set('.dec>*', hid); gsap.set('#yr', { autoAlpha: 0 });
const x = peli('.x', 'top 30%'), show = (i, t) => x.to(tx(i), { ...inn, stagger: .12 }, t), hide = (i, t) => x.to(tx(i), { ...out, stagger: .04 }, t);
const why = $('#why'); why.innerHTML = why.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); gsap.set('#why span', { opacity: .12 });
x.to(S, { live: 1, pulse: 1, duration: .5 }, 0);
/* Las letras se deshacen en pesajes */
show(0, .1); const [h0, ...h1] = tx(0); x.to(h1, { ...out, stagger: .04 }, 1.5).to(h0, { autoAlpha: 0, duration: .22 }, 1.65).to(S, { dust: 1, duration: 1.7 }, 1.6).to(S, { noise: 1, duration: 1.1, ease: io }, 1.9);
show(1, 2.8); x.to(S, { clean: 1, duration: 2 }, 3.5); hide(1, 5.9);
/* Cinco señales, un núcleo, tres explicaciones */
x.to(S, { split: 1, duration: 1.2, ease: io }, 6); show(2, 6.4); x.to(E.names, { autoAlpha: 1, stagger: .1, duration: .3 }, 6.9).to(S, { core: 1, duration: .6 }, 7.1).to(S, { br: 1, duration: .7 }, 7.8)
 .to('.prob', inn, 8.2).to('.prob i', { scaleX: i => pv[i] / 100, duration: 1.1, ease: 'power1.out' }, 8.4).to(pr, { v: 1, duration: 1.1, ease: 'power1.out', onUpdate() { P.forEach((e, i) => e.querySelector('span').textContent = Math.round(pv[i] * pr.v) + ' %') } }, 8.4);
hide(2, 10.2); x.to([E.names, '.prob'], { autoAlpha: 0, duration: .35 }, 10.2).to(S, { off: 1, duration: .5 }, 10.2);
/* La decisión baja por el plan */
x.to(S, { move: 1, duration: .9, ease: io }, 10.4); show(3, 10.8); x.to('.dec>*', { ...inn, stagger: .2 }, 10.9).to(S, { spine: 1, duration: 1.7 }, 11.6).to(K, { v: 3050, c: 407, duration: .8, onUpdate() { $('#kn').textContent = miles(K.v); $('#ch').textContent = Math.round(K.c) + ' g' + (K.c > 406 ? ', 38 más' : '') } }, 11.7).to('#kn', { color: '#3ddc84', duration: .3 }, 12.2).to('#why span', { opacity: 1, stagger: .05, duration: .15 }, 12.7);
hide(3, 14.6); x.to('.dec>*', { ...out, stagger: .04 }, 14.6).to(S, { gone: 1, duration: .4 }, 14.6);
/* Un año de revisiones */
show(4, 15.1); x.to(S, { ring: 1, duration: .5 }, 15.1).to('#yr', { autoAlpha: 1, duration: .4 }, 15.2).to(S, { yr: 1, duration: 2.6 }, 15.3).to(Y, { v: 52, duration: 2.6, onUpdate() { $('#yn').textContent = Math.round(Y.v) } }, 15.3).to({}, { duration: .9 });
let on = true; new IntersectionObserver(e => on = e[0].isIntersecting).observe($('#xs')); gsap.ticker.add(t => { if (on) E.draw(t) });

/* 3. Los platos. El HTML ya es el estado final: sin movimiento se ven quietos y completos */
if (!still) {
  const plato = (sel, mueve) => { const f = peli(sel, 'top 90%', 'bottom bottom'), e = $(sel), c = { v: 0 }, dd = [...e.querySelectorAll('dd')].map(d => [d, parseInt(d.textContent), d.textContent.replace(/^\d+/, '')]);
    mueve(f, s => sel + ' ' + s); gsap.set(e.querySelectorAll('.day,h3,.num'), { autoAlpha: 0, y: 40 });
    f.to(sel + ' .day,' + sel + ' h3', { autoAlpha: 1, y: 0, duration: .9, stagger: .15, ease: 'power2.out' }, 1.5).to(sel + ' .num', { autoAlpha: 1, y: 0, duration: .8, ease: 'power2.out' }, 1.9)
     .to(c, { v: 1, duration: 1.5, ease: 'power1.out', onUpdate() { for (const [d, n, u] of dd) { const t = Math.round(n * c.v) + u; if (d.textContent !== t) d.textContent = t } } }, 1.9).to({}, { duration: .01 }, 4.4) };
  /* El bol gira y se aleja: se empieza dentro de la comida y se acaba viendo el plato entero */
  plato('.pl.s', (f, q) => f.fromTo(q('img'), { rotation: -115, scale: 1.7, xPercent: -26 }, { rotation: 0, scale: 1, xPercent: 0, duration: 4, ease: 'sine.inOut' }, 0));
  /* La hamburguesa llega desmontada y se cierra; el pan de arriba es lo último en caer */
  plato('.pl.h', (f, q) => f.fromTo(q('.ba'), { yPercent: 38, rotation: -5 }, { yPercent: 0, rotation: 0, duration: 2.6, ease: 'sine.inOut' }, .8).fromTo(q('.re'), { yPercent: -4, rotation: 4 }, { yPercent: 0, rotation: 0, duration: 2.6, ease: 'sine.inOut' }, .8).fromTo(q('.ta'), { yPercent: -48, rotation: -9 }, { yPercent: 0, rotation: 0, duration: 3.3, ease: 'sine.inOut' }, .8));
  /* La porción sube y los hilos de queso se estiran con ella: comparten recorrido y curva, así nunca se despegan */
  plato('.pl.z', (f, q) => { const D = 250, t = { duration: 3, ease: 'sine.inOut' }; f.fromTo(q('.zp'), { yPercent: D / 5.6 }, { yPercent: 0, ...t }, 1.1).fromTo(q('.zi'), { scaleY: 1 - D / 413 }, { scaleY: 1, ...t }, 1.1).fromTo(q('.zd'), { scaleY: 1 - D / 380 }, { scaleY: 1, ...t }, 1.1) });
}

/* Con la tipografía ya cargada se recorre la película una vez, fuera de la vista, y se mide cuánto se mueve cada pantalla en cada tramo */
const medir = () => { const n = Math.ceil(L.duration() / PASO), en = L.time(), sc = ui.map(u => u.querySelector('.sc')), foto = () => [...ui.map(u => still ? 0 : gsap.getProperty(u, 'xPercent') * 3.93), ...sc.map(e => +gsap.getProperty(e, 'y'))], pos = []; for (let i = 0; i <= n; i++) { L.time(Math.min(L.duration(), i * PASO)); pos.push(foto()) } L.time(0); L.time(en);
  repartir(L, i => 170 + Math.max(...pos[i].map((v, k) => Math.abs(pos[i + 1][k] - v))) / PASO, 1450);
  const lentos = [[1.6, 3.4], [6, 7.3], [10.2, 11.5], [14.6, 15.4]]; repartir(x, i => lentos.some(([a, b]) => i * PASO >= a && i * PASO < b) ? 1.5 : 1, 6.5);
  if (!on) { const y = x.time(); for (let t = 0; t < x.duration(); t += .4) { x.time(t); E.draw(t) } x.time(y) } };
document.fonts?.ready.then(() => { ScrollTrigger.refresh(); (self.requestIdleCallback || setTimeout)(medir) });
/* Las fotos se descodifican antes de que toque verlas, para que no den un tirón al aparecer */
const listas = async () => { for (const i of $$('main img')) { i.loading = 'eager'; try { await i.decode() } catch {} } };
const luego = () => (self.requestIdleCallback || setTimeout)(listas); document.readyState === 'complete' ? luego() : addEventListener('load', luego, { once: true });
}
}
