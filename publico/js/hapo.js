/* HAPO en canvas 2D: las letras se deshacen en pesajes, el ruido se limpia, cinco señales entran en el motor y sale una decisión. */
self.Hapo = function (cv, still) {
const g = cv.getContext('2d'), N = 84, { sin, cos, PI, min, max, abs, exp, floor } = Math, $ = s => document.querySelector(s);
const mix = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => min(b, max(a, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v) };
let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
/* 84 días: sube y se queda clavado */
const noise = Array.from({ length: N }, () => (rnd() + rnd() + rnd() - 1.5) * .78), real = Array.from({ length: N }, (_, i) => -.62 + 1.24 * sm(-.12, .8, i / (N - 1)));
const sig = [u => sin(u * 5) * .3 + sin(u * 37) * .22, u => -u * .8 + .4 + sin(u * 29) * .14, u => floor(u * 7) / 3.4 - .45, u => sin(u * 13 + 1) * .45 + sin(u * 41) * .2, u => (sin(u * 60) > -.72 ? .4 : -.6)];
const col = ['#5b97ff', '#00d4ff', '#3ddc84', '#ffc04a', '#f4f7fd'], pv = [.72, .18, .1];
/* 52 semanas: se avanza, se frena y cada ajuste (verde) vuelve a arrancar */
const adj = [9, 20, 31, 42], prog = []; { let v = 0, r = 1; for (let i = 0; i < 52; i++) { if (adj.includes(i)) r = 1; v += r; r *= .8; prog.push(v) } const m = prog[51]; prog.forEach((p, i) => prog[i] = p / m) }
const S = { live: 0, pulse: 0, dust: 0, noise: 0, clean: 0, split: 0, core: 0, br: 0, off: 0, move: 0, spine: 0, gone: 0, ring: 0, yr: 0 };
let W = 0, H = 0, D = 1, last = '', dust = [], box = {}, A = null;
const mq = matchMedia('(max-width:820px) and (orientation:portrait),(max-width:540px)'), mob = () => mq.matches, bar = () => mob() && A ? min(H - 34, max(H * .82, A.title + 30 + H * .1)) : H * (mob() ? .82 : .92), names = [...document.querySelectorAll('.name')], yr = $('#yr'), dec = $('.dec'), prob = $('.prob');
const geo = () => mob() ? { x0: 20, sx: 100, x1: W - 20, cy: A.cy, amp: A.amp, rows: A.rows, gap: A.gap, nx: W * .82, ny: A.rows + A.gap * 2, r: min(24, A.gap * .5), cx: W / 2, cyR: A.cyR, R: A.R, read: H - 26 } : { x0: W * .44, sx: W * .44, x1: W - max(W * .04, W / 2 - 644), cy: H * (H < 520 ? .5 : .49), amp: H * (H < 520 ? .17 : .2), rows: H * .27, gap: H * .125, nx: W * .615, ny: H * .52, r: H < 520 ? 22 : 38, cx: W * .72, cyR: H * .52, R: min(W * .165, H * .27), read: H < 520 ? H - 14 : H * .92 };
const stroke = (c, w, a) => { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = a; g.stroke() }, dot = (x, y, r, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() };
const mark = new Path2D('M225 0 0 203 56 250 107 206 76 200 225 67ZM218 200 164 155 119 195 147 199 0 335 0 402Z');
/* cometa: tramo brillante que recorre una lista de puntos */
const comet = (p, u, len, w, a, c = '#fff') => { const e = u * (p.length - 1); for (let k = 0; k < 3; k++) { const a1 = e - len * k / 3, a0 = e - len * (k + 1) / 3; if (a1 <= 0) break; const q = v => { v = max(0, v); const i = min(p.length - 2, floor(v)), f = v - i; return [mix(p[i][0], p[i + 1][0], f), mix(p[i][1], p[i + 1][1], f)] }, A = q(a0), B = q(a1); g.beginPath(); g.moveTo(...A); g.lineTo(...B); stroke(c, w * (1 - k * .2), a * (1 - k / 3)) } };
const bez = (a, b, h) => Array.from({ length: 25 }, (_, i) => { const t = i / 24, n = 1 - t, m = a[0] + (b[0] - a[0]) * .55; return h ? [n ** 3 * a[0] + 3 * n * n * t * m + 3 * n * t * t * m + t ** 3 * b[0], n ** 3 * a[1] + 3 * n * n * t * a[1] + 3 * n * t * t * b[1] + t ** 3 * b[1]] : [mix(a[0], b[0], t), mix(a[1], b[1], t)] });
const halo = document.createElement('canvas'); { halo.width = halo.height = 256; const c = halo.getContext('2d'), d = c.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, '#2f78ffdd'); d.addColorStop(1, '#0057ff00'); c.fillStyle = d; c.fillRect(0, 0, 256, 256) }
const kilos = v => (77.4 + (v + .62) / 1.24 * 1.4).toFixed(1).replace('.', ',') + ' kg';

const draw = time => {
  const t = still ? 0 : time, m = mob(), q = geo(), busy = !still && (S.live > .01 || S.ring > .01), k = Object.values(S).map(v => typeof v === 'number' ? v.toFixed(4) : '').join() + (busy ? t : ''); if (k === last) return; last = k;
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
  const a0 = S.live * (1 - S.off), B = m || H < 520 ? .055 : .065;
  if (a0 > .003) {
    const X0 = mix(0, q.x0, S.noise), X1 = mix(W, q.x1, S.noise), cy = mix(bar(), q.cy, S.noise), end = S.clean * (N - 1), sp = S.split;
    const X = i => mix(X0, X1, i / (N - 1)), beat = i => { const u = (i / (N - 1) - (t * .32 % 1.3) + .15) * 26; return (exp(-u * u * .5) * 1.5 - exp(-((u - 1.6) ** 2)) * .8 - exp(-((u + 1.7) ** 2)) * .5) * S.pulse * (1 - S.noise) };
    const clean = i => { const a = floor(i), b = min(N - 1, a + 1); return cy - q.amp * mix(real[a], real[b], i - a) * S.noise - beat(i) * H * B }, raw0 = i => clean(i) - q.amp * noise[i] * S.noise;
    /* al pasar el barrido, cada pesaje cae hacia la tendencia */
    const pull = i => S.clean > 0 ? sm(0, 9, end - i) * .82 : 0, raw = i => mix(raw0(i), clean(i), pull(i));
    if (S.noise > .01 && sp < .99) { g.beginPath(); for (let i = 0; i < 5; i++) { const y = q.cy + (i - 2) * q.amp * .62; g.moveTo(q.x0, y); g.lineTo(q.x1, y) } stroke('#fff', 1, .08 * S.noise * (1 - sp) * a0) }
    /* margen de duda: se estrecha cuantos más días hay */
    if (S.clean > .01 && sp < .99) { const w = i => q.amp * mix(.1, .62, exp(-i / 22)); g.beginPath(); for (let i = 0; i <= end; i++) g.lineTo(X(i), clean(i) - w(i)); for (let i = floor(end); i >= 0; i--) g.lineTo(X(i), clean(i) + w(i)); g.closePath(); g.globalAlpha = .26 * a0 * (1 - sp); g.fillStyle = '#4d8bff'; g.fill() }
    const ra = a0 * (1 - sp); if (ra > .003) {
      g.beginPath(); const st = S.noise < .02 ? .25 : 1; for (let i = 0; i <= N - 1; i += st) g[i ? 'lineTo' : 'moveTo'](X(i), st < 1 ? clean(i) : raw(i)); stroke('#0057ff', 12, ra * .2 * (1 - S.clean)); stroke('#8db6ff', mix(3, 1.4, S.noise), ra * mix(1, .5, S.noise));
      const land = sm(.75, 1, S.dust); if (land > 0) for (let i = 0; i < N; i += m ? 2 : 1) { const l = pull(i); if (l > .05) dot(X(i), raw0(i), 2, '#a9c3ff', ra * land * .22); dot(X(i), raw(i), mix(m ? 2.2 : 3.2, 1.8, l), '#eaf1ff', ra * land * mix(1, .55, l)) } }
    /* letras → pesajes */
    if (S.dust > .001 && S.dust < 1) { g.fillStyle = '#f2f6fc'; const z = m ? 1.8 : 2.4, L = [[], [], [], []], v = a0 * min(1, S.dust * 9); for (const p of dust) { const e = sm(p.d, p.d + .55, S.dust), w = sin(e * PI), x = mix(p.x, X(p.i), e) + sin(p.a + e * 5) * w * W * .05, y = mix(p.y, raw(p.i), e) + cos(p.a + e * 4) * w * H * .09; L[floor(sm(.86, 1, e) * 3.99)].push(x, y, z * (1 - e * .35)) }
      L.forEach((l, n) => { if (!l.length) return; g.globalAlpha = v * (1 - (n + .5) / 4 * .8); g.beginPath(); for (let i = 0; i < l.length; i += 3) g.rect(l[i] - l[i + 2] / 2, l[i + 1] - l[i + 2] / 2, l[i + 2], l[i + 2]); g.fill() }) }
    /* tendencia, que se abre en cinco señales */
    if (S.clean > .003) {
      for (let j = sp > .002 ? 4 : 0; j >= 0; j--) { const row = q.rows + j * q.gap, pts = [], fl = u => sig[j](u) + (sp > .5 ? sin(u * 9 - t * 1.1 + j) * .1 : 0); for (let i = 0; i <= end; i += sp > .98 && j !== 4 && j !== 1 ? 2 : 1) { const u = i / (N - 1), f = sm(.45, .97, u); pts.push([mix(X(i), mix(q.sx, q.nx, u), sp), mix(clean(i), mix(row - fl(u) * q.gap * .42 * (1 - f), q.ny, f), sp)]) }
        if (sp < .5 && end < N - 1) pts.push([X(end), clean(end)]); if (sp > .98) pts.push([q.nx, q.ny]);
        g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); const c = sp > .02 ? col[j] : '#fff', al = a0 * (j ? sm(0, .25, sp) : 1); if (sp < .9) stroke(sp > .02 ? c : '#5b97ff', 14, al * mix(.3, 0, sp / .9)); stroke(c, mix(5, 2.2, sp), al * mix(1, .75, S.core));
        if (S.core > .01) for (let n = 0; n < 2; n++) comet(pts, (t * .26 + n / 2 + j * .17) % 1, pts.length * .107, 4.5, a0 * S.core) }
      if (sp < .3 && S.clean < .999) { const x = X(end), h = g.createLinearGradient(0, q.cy - q.amp * 1.7, 0, q.cy + q.amp * 1.7); h.addColorStop(0, '#fff0'); h.addColorStop(.5, '#ffffffb0'); h.addColorStop(1, '#fff0'); g.globalAlpha = a0; g.fillStyle = h; g.fillRect(x - 1, q.cy - q.amp * 1.7, 2, q.amp * 3.4); dot(x, clean(end), 16, '#5b97ff', a0 * .35); dot(x, clean(end), 7, '#fff', a0) } }
    /* lectura: báscula frente a tendencia */
    const la = a0 * sm(.9, 1, S.noise) * sm(.8, 1, S.dust) * (1 - sm(0, .25, sp)); if (la > .003) { const i = S.clean > 0 ? floor(end) : 0, w = m ? W * .5 : 210; g.globalAlpha = la; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; [['La báscula', kilos(real[i] + noise[i]), '#a9c3ff'], ['Tu peso real', kilos(real[i]), '#fff']].forEach(([a, b, c], n) => { g.fillStyle = '#c6d5f3'; g.font = '400 15px Outfit Variable, Outfit, sans-serif'; g.fillText(a, q.x0 + n * w, q.read - 34); g.fillStyle = c; g.font = `600 ${m ? 26 : 32}px Outfit Variable, Outfit, sans-serif`; g.fillText(b, q.x0 + n * w, q.read) }) }
    /* tres explicaciones, cada una con el grosor de su probabilidad */
    if (S.br > .003 && !m) pv.forEach((p, j) => { const y = box.pt + box.pr[j], P = bez([q.nx + q.r * .9, q.ny], [box.pl - 14, y], 1), n = max(2, floor(P.length * S.br)); g.beginPath(); P.slice(0, n).forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](v[0], v[1])); stroke(j ? '#7ea6f5' : '#fff', 1.5 + p * 9, a0 * (j ? .4 : .55)); if (S.br > .98) for (let k = 0; k < (j ? 1 : 3); k++) comet(P, (t * (j ? .3 : .55) + k / 3 + j * .3) % 1, 5, 2 + p * 6, a0 * .9) }) }
  /* núcleo: piensa en el centro y baja a tu plan */
  const cv_ = S.live * S.core * (1 - S.gone) * (m ? 1 - S.move : 1); if (cv_ > .003) { const mv = m ? 0 : S.move, x = mix(q.nx, box.sx, mv), y = mix(q.ny, box.sy[0], mv) - sin(mv * PI) * H * .08, r = q.r * mix(.4, 1, S.core) * mix(1, .55, S.move), c = cv_;
    if (S.spine > .001 && !m) { const Y = box.sy, z = mix(Y[0], Y[4], S.spine); g.beginPath(); g.moveTo(x, Y[0]); g.lineTo(x, z); stroke('#fff', 2, c * .35); if (!still) comet([[x, Y[0]], [x, z]], t * .45 % 1, .3, 4, c * S.spine);
      for (let n = 1; n < 5; n++) { const f = sm(Y[n] - 30, Y[n], z), on = n === 1 || n === 4; if (f > 0) { if (on) dot(x, Y[n], 16 * f, n === 1 ? '#3ddc84' : '#5b97ff', c * .3); dot(x, Y[n], (on ? 8 : 5) * f, n === 1 ? '#3ddc84' : on ? '#fff' : '#6f8fd0', c) } } }
    g.globalAlpha = c; g.drawImage(halo, x - r * 3.6, y - r * 3.6, r * 7.2, r * 7.2);
    if (!still) for (let n = 0; n < 2; n++) { const e = (t * .5 + n / 2) % 1; g.beginPath(); g.arc(x, y, r * (1 + e * 1.7), 0, 7); stroke('#8db6ff', 2, c * (1 - e) * .5 * (1 - S.move * .5)) }
    dot(x, y, r * (1 + (still ? 0 : sin(t * 3.1) * .03)), '#0057ff', c); g.beginPath(); g.arc(x, y, r, 0, 7); stroke('#8db6ff', 1.5, c * .9);
    for (let j = 0; j < 3; j++) { g.beginPath(); const b = t * (.7 - j * .4) * (j % 2 ? -1 : 1) + j; g.arc(x, y, r * (1.32 + j * .2), b, b + 1.3 + j * .7); stroke('#c5d9ff', 2, c * (.9 - j * .25)) }
    g.save(); g.translate(x, y); const z = r * 1.1 / 402; g.scale(z, z); g.translate(-112, -201); g.globalAlpha = c; g.fillStyle = '#fff'; g.fill(mark); g.restore() }
  /* 52 semanas */
  if (S.ring > .003) { const on = S.yr * 52, P = i => { const a = -PI / 2 + (i + .5) / 52 * PI * 2; return [cos(a), sin(a)] };
    for (let i = 0; i < 52; i++) { const [c, z] = P(i), f = cl(on - i), o = f * (1 + .35 * sin(f * PI)), gr = adj.includes(i), sh = still ? 0 : max(0, cos((i / 52 - t * .12) * PI * 2)) ** 24 * .05, r0 = q.R, r1 = q.R * (1.06 + (.05 + .37 * prog[i]) * o + sh * f); g.beginPath(); g.moveTo(q.cx + c * r0, q.cyR + z * r0); g.lineTo(q.cx + c * r1, q.cyR + z * r1); stroke(f > 0 ? gr ? '#3ddc84' : '#6ea0ff' : '#ffffff', m ? 4 : 7, S.ring * (f > 0 ? gr ? 1 : .55 + .45 * prog[i] : .16));
      if (gr && on > i && on < i + 7) { const e = (on - i) / 7; g.beginPath(); g.arc(q.cx + c * r1, q.cyR + z * r1, 6 + e * q.R * .3, 0, 7); stroke('#3ddc84', 2.5, S.ring * (1 - e)) } }
    if (on > .2 && on < 51.9) { const [c, z] = P(on - .5), r = q.R * (1.11 + .37 * prog[min(51, floor(on))]); dot(q.cx + c * r, q.cyR + z * r, 15, '#5b97ff', .4 * S.ring); dot(q.cx + c * r, q.cyR + z * r, 5, '#fff', S.ring) } }
  g.globalAlpha = 1 };

const sum = (e, to) => { let y = 0; for (; e && e !== to; e = e.offsetParent) y += e.offsetTop; return y };
const place = () => { W = cv.clientWidth; H = cv.clientHeight; D = min(devicePixelRatio || 1, 2, Math.sqrt(2.3e6 / max(1, W * H))); cv.width = W * D; cv.height = H * D; last = '';
  /* móvil: cada gráfica ocupa solo el hueco que deja su texto */
  if (mob()) { const tb = [...document.querySelectorAll('.b')].map(b => { const e = b.querySelector('.wrap').lastElementChild; return sum(e, b) + e.offsetHeight }), top = max(tb[1], tb[2]) + 18, h1 = H - 26 - 58 - top, h2 = prob.offsetTop - 12 - top, gap = h2 / 4.9, r = tb[4] + 16, h4 = H - 50 - r, R = min(W * .3, h4 / 3);
    A = { title: tb[0], cy: top + h1 / 2, amp: h1 / 3.1, rows: top + gap * .45, gap, R, cyR: r + h4 / 2 } }
  const q = geo(); names.forEach((e, j) => { e.style.left = q.x0 + 'px'; e.style.top = q.rows + j * q.gap + (mob() ? e.offsetHeight / 2 : -q.gap * .3) + 'px' }); yr.firstElementChild.style.fontSize = mob() ? q.R * .82 + 'px' : ''; Object.assign(yr.style, { left: q.cx - q.R + 'px', top: q.cyR - q.R + 'px', width: q.R * 2 + 'px', height: q.R * 2 + 'px' });
  const mid = (e, p) => sum(e, p) + e.offsetHeight / 2, dt = H * .52 - dec.offsetHeight / 2;
  box = { pl: prob.offsetLeft, pt: H * .5 - prob.offsetHeight / 2, pr: [...prob.querySelectorAll('div')].map(e => mid(e, prob)), sx: dec.offsetLeft - 52, sy: [$('.kcal'), ...dec.querySelectorAll('li'), $('#why')].map(e => dt + mid(e, dec)) };
  /* muestreo de las letras del título */
  const h = $('#hapo h2'), fs = parseFloat(getComputedStyle(h).fontSize), o = document.createElement('canvas'), k = .25, c = o.getContext('2d', { willReadFrequently: true }); o.width = W * k; o.height = H * k; let x = 0, y = 0; for (let e = h; e && !e.matches('.stick'); e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop }
  c.scale(k, k); c.font = `600 ${fs}px Outfit Variable, Outfit, sans-serif`; const ls = [...'HAPO'], wd = ls.map(l => c.measureText(l).width - fs * .06); x += (h.offsetWidth - wd.reduce((a, b) => a + b)) / 2; ls.forEach((l, i) => { c.fillText(l, x, y + fs * .77); x += wd[i] });
  const px = c.getImageData(0, 0, o.width, o.height).data, on = []; for (let i = 3; i < px.length; i += 4) if (px[i] > 120) on.push(i >> 2); s = 77; dust = on.length ? Array.from({ length: mob() ? 700 : 1500 }, () => { const n = on[floor(rnd() * on.length)], X = n % o.width / k, u = X / W; return { x: X + rnd() * 4, y: floor(n / o.width) / k + rnd() * 4, i: min(N - 1, floor(cl(u + (rnd() - .5) * .25) * N)), d: rnd() * .3 + u * .15, a: rnd() * 7 } }) : [] };
new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) place() }).observe(cv); place(); document.fonts?.load('600 40px "Outfit Variable"').then(place, () => {}); document.fonts?.ready.then(place);
return { S, draw, names };
};
