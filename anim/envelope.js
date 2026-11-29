/* Zafaf card opening: the dark red velvet envelope.
   Everything is drawn in the picture's own coordinates (941 x 1672), so every light lines up exactly with the envelope.
   On tap: golden light runs out from the seal through the gold lines, the envelope warms to gold (made from the same picture,
   so nothing doubles), a shine sweeps across, then, like the reference video, light leaks out along the envelope seams and from
   behind the seal, grows brighter with soft rays, and washes into the card.
   Envelope.cover(host) puts the envelope over an element; Envelope.play(host, done) opens it and calls done(). */
(function () {
  var NS = 'http://www.w3.org/2000/svg', CX = 476, CY = 842, V = '?v=16';
  var SEAMS = 'M-4 640 L' + CX + ' ' + CY + ' L945 640 M-4 1026 L' + CX + ' ' + CY + ' L945 1026';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function grad(defs, id, stops, r) {
    var g = r === 'box' ? el('radialGradient', { id: id, cx: .5, cy: .5, r: .5 }, defs) : el('radialGradient', { id: id, cx: CX, cy: CY, r: r || 1, gradientUnits: 'userSpaceOnUse' }, defs);
    stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, g); });
    return g;
  }
  function cover(host) {
    if (host._env) return host._env;
    var w = document.createElement('div');
    w.style.cssText = 'position:absolute;inset:0;z-index:40;overflow:hidden;background:#2a0306';
    w.setAttribute('role', 'img'); w.setAttribute('aria-label', 'Dark red velvet envelope sealed with an M&A wax seal');
    var s = el('svg', { viewBox: '0 0 941 1672', preserveAspectRatio: 'xMidYMid slice', width: '100%', height: '100%' });
    s.style.cssText = 'position:absolute;inset:0;display:block';
    var d = el('defs', {}, s), id = 'ev' + Math.random().toString(36).slice(2, 7);
    /* reveal (soft disc growing from the seal) and ring (the running light) */
    var gRev = grad(d, id + 'r', [[0, '#fff'], [.7, '#fff'], [1, '#000']]);
    var gRing = grad(d, id + 'g', [[0, '#000'], [.45, '#000'], [.78, '#fff'], [.88, '#fff'], [1, '#000']]);
    var mRev = el('mask', { id: id + 'mr', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 941, height: 1672 }, d); el('rect', { width: 941, height: 1672, fill: 'url(#' + id + 'r)' }, mRev);
    var mRing = el('mask', { id: id + 'mg', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 941, height: 1672 }, d); el('rect', { width: 941, height: 1672, fill: 'url(#' + id + 'g)' }, mRing);
    var fGlow = el('filter', { id: id + 'fg', x: '-10%', y: '-10%', width: '120%', height: '120%' }, d);
    el('feColorMatrix', { type: 'matrix', values: '1 0 0 0 .1  0 .86 0 0 .02  0 0 .5 0 0  0 0 0 1 0', result: 'c' }, fGlow); el('feGaussianBlur', { in: 'c', stdDeviation: 6, result: 'b' }, fGlow); var mg = el('feMerge', {}, fGlow); el('feMergeNode', { in: 'b' }, mg); el('feMergeNode', { in: 'c' }, mg);
    var fSoft = el('filter', { id: id + 'fs', x: '-50%', y: '-50%', width: '200%', height: '200%' }, d); el('feGaussianBlur', { stdDeviation: 9 }, fSoft);
    var fWide = el('filter', { id: id + 'fw', x: '-50%', y: '-50%', width: '200%', height: '200%' }, d); el('feGaussianBlur', { stdDeviation: 26 }, fWide);
    var fBloom = el('filter', { id: id + 'fb' }, d); el('feGaussianBlur', { stdDeviation: 16 }, fBloom);
    var fHi = el('filter', { id: id + 'fh', x: '-10%', y: '-10%', width: '120%', height: '120%' }, d);
    el('feColorMatrix', { type: 'matrix', values: '1.25 .2 0 0 0  .35 .75 0 0 0  .1 .1 .25 0 0  0 0 0 1 0' }, fHi);
    var ct = el('feComponentTransfer', {}, fHi); ['R', 'G', 'B'].forEach(function (c) { el('feFunc' + c, { type: 'gamma', amplitude: 1.6, exponent: 2.2, offset: 0 }, ct); });
    el('feGaussianBlur', { stdDeviation: 7 }, fHi);
    var gWarm = grad(d, id + 'm', [[0, '#ffe6b8', .7], [.35, '#f6b46a', .45], [.75, '#d0622c', .2], [1, '#a03a1c', .05]], 'box');
    var gLight = grad(d, id + 'l', [[0, '#fffdf6'], [.25, '#fff1cf'], [.55, '#ffc874', .85], [1, '#e8893a', 0]], 'box');
    var gWash = grad(d, id + 'w', [[0, '#fffbf0'], [.5, '#ffeccb'], [1, '#ffd9a0', 0]], 'box');
    var clip = el('clipPath', { id: id + 'c' }, d); el('circle', { cx: CX, cy: CY, r: 172 }, clip);
    var img = function (href, a, p) { var i = el('image', Object.assign({ href: href, width: 941, height: 1672, preserveAspectRatio: 'none' }, a || {}), p); i.setAttributeNS('http://www.w3.org/1999/xlink', 'href', href); return i; };

    img('assets/env_dark.webp' + V, {}, s);
    var lit = img('assets/env_glow.webp' + V, { opacity: 0 }, s);
    var bloom = img('assets/env_lines2.webp' + V, { filter: 'url(#' + id + 'fb)', opacity: 0, style: 'mix-blend-mode:screen' }, s);
    var trail = img('assets/env_lines.webp' + V, { mask: 'url(#' + id + 'mr)', opacity: 0, style: 'mix-blend-mode:screen' }, s);
    var run = img('assets/env_lines.webp' + V, { mask: 'url(#' + id + 'mg)', filter: 'url(#' + id + 'fg)', opacity: 0, style: 'mix-blend-mode:screen' }, s);
    var hi = img('assets/env_dark.webp' + V, { mask: 'url(#' + id + 'mr)', filter: 'url(#' + id + 'fh)', opacity: 0, style: 'mix-blend-mode:screen' }, s);
    var warm = el('circle', { cx: CX, cy: CY, r: 0, fill: 'url(#' + id + 'm)', style: 'mix-blend-mode:screen' }, s);
    var sweep = el('rect', { x: -400, y: 0, width: 260, height: 1672, fill: '#fff6e0', opacity: 0, filter: 'url(#' + id + 'fw)', transform: 'skewX(-20)', style: 'mix-blend-mode:soft-light' }, s);
    /* opening light: along the seams, from behind the seal, rays, final wash */
    var seamW = el('path', { d: SEAMS, fill: 'none', stroke: '#ffcf86', 'stroke-width': 0, 'stroke-linecap': 'round', filter: 'url(#' + id + 'fw)', opacity: 0, style: 'mix-blend-mode:screen' }, s);
    var seamC = el('path', { d: SEAMS, fill: 'none', stroke: '#fff7e4', 'stroke-width': 0, 'stroke-linecap': 'round', filter: 'url(#' + id + 'fs)', opacity: 0, style: 'mix-blend-mode:screen' }, s);
    var rays = el('g', { opacity: 0, filter: 'url(#' + id + 'fw)', style: 'mix-blend-mode:screen' }, s);
    for (var i = 0; i < 12; i++) { var a = i / 12 * 360 + (i % 2 ? 9 : 0), L = i % 2 ? 1300 : 1700; el('path', { d: 'M' + CX + ' ' + CY + ' L' + (CX - 26) + ' ' + (CY - L) + ' L' + (CX + 26) + ' ' + (CY - L) + 'Z', fill: '#ffe2a8', opacity: i % 2 ? .45 : .7, transform: 'rotate(' + a + ' ' + CX + ' ' + CY + ')' }, rays); }
    var light = el('circle', { cx: CX, cy: CY, r: 0, fill: 'url(#' + id + 'l)', style: 'mix-blend-mode:screen' }, s);
    /* the seal sits above the light, so the light comes from behind it */
    var seal = el('g', { 'clip-path': 'url(#' + id + 'c)' }, s);
    img('assets/env_dark.webp' + V, {}, seal);
    var sealLit = img('assets/env_glow.webp' + V, { opacity: 0 }, seal);
    var rim = el('circle', { cx: CX, cy: CY, r: 160, fill: 'none', stroke: '#ffe9bf', 'stroke-width': 10, opacity: 0, filter: 'url(#' + id + 'fs)', style: 'mix-blend-mode:screen' }, s);
    var wash = el('circle', { cx: CX, cy: CY, r: 0, fill: 'url(#' + id + 'w)' }, s);
    s.insertBefore(hi, wash); s.insertBefore(warm, wash);   /* the haze covers the seal too */
    w.appendChild(s); host.appendChild(w);
    host._env = { hi: hi, warm: warm, wrap: w, gRev: gRev, gRing: gRing, gLight: gLight, gWash: gWash, lit: lit, bloom: bloom, trail: trail, run: run, sweep: sweep, seamW: seamW, seamC: seamC, rays: rays, light: light, seal: seal, sealLit: sealLit, rim: rim, wash: wash };
    return host._env;
  }
  function stars(w, pts, t0) {
    var W = w.clientWidth, H = w.clientHeight;
    pts.forEach(function (p, i) {
      var s = document.createElement('i');
      s.style.cssText = 'position:absolute;width:34px;height:34px;margin:-17px;pointer-events:none;opacity:0;mix-blend-mode:screen;background:radial-gradient(circle,#fff 0%,rgba(255,240,200,.9) 8%,rgba(255,220,150,0) 30%),linear-gradient(90deg,transparent 47%,rgba(255,248,225,.95) 50%,transparent 53%),linear-gradient(0deg,transparent 47%,rgba(255,248,225,.95) 50%,transparent 53%)';
      w.appendChild(s);
      gsap.set(s, { left: p[0] * W, top: p[1] * H, scale: .2, rotation: 0 });
      gsap.timeline({ delay: t0 + i * .18, onComplete: function () { s.remove(); } })
        .to(s, { opacity: 1, scale: p[2], rotation: 45, duration: .3, ease: 'power2.out' })
        .to(s, { opacity: 0, scale: p[2] * .4, rotation: 90, duration: .45, ease: 'power2.in' });
    });
  }
  /* about 4.3s until the card shows */
  function play(host, done) {
    var E = cover(host), w = E.wrap, red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!window.gsap || red) { w.remove(); host._env = null; if (done) done(); return; }
    var LEN = 2 * (Math.hypot(CX + 4, CY - 640) + Math.hypot(945 - CX, CY - 640)) + 10;
    var o = { a: 0 };
    gsap.timeline({ onComplete: function () { w.remove(); host._env = null; } })
      /* 1. a soft warm haze swells out from the seal; under it the envelope becomes the glowing picture, then the haze clears */
      .fromTo(E.gRev, { attr: { r: 1 } }, { attr: { r: 1500 }, duration: 1.2, ease: 'sine.in' }, 0)
      .to(E.warm, { attr: { r: 1500 }, duration: 1.3, ease: 'sine.in' }, 0)
      .to(E.hi, { attr: { opacity: .9 }, duration: 1.0, ease: 'sine.in' }, .2)
      .to([E.lit, E.sealLit], { attr: { opacity: 1 }, duration: .6, ease: 'sine.inOut' }, .85)
      .to(E.hi, { attr: { opacity: 0 }, duration: .9, ease: 'sine.out' }, 1.35)
      .to(E.warm, { attr: { opacity: 0 }, duration: 1.0, ease: 'sine.out' }, 1.35)
      /* 2. like the Mehndi card, soft light runs out through the gold of the glowing envelope */
      .set(E.run, { attr: { opacity: .55 } }, 1.5)
      .fromTo(E.gRing, { attr: { r: 1 } }, { attr: { r: 1300 }, duration: 1.6, ease: 'sine.inOut' }, 1.5)
      .to(E.run, { attr: { opacity: 0 }, duration: .5, ease: 'sine.in' }, 2.9)
      /* 2. a shine sweeps across the gold */
      .set(E.sweep, { attr: { opacity: .45 } }, 2.70)
      .fromTo(E.sweep, { attr: { x: -400 } }, { attr: { x: 1500 }, duration: 1.3, ease: 'sine.inOut' }, 2.70)
      .set(E.sweep, { attr: { opacity: 0 } }, 4.00)
      .add(function () { stars(w, [[.36, .44, .7], [.5, .19, .6]], 0); }, 2.90)
      /* 3. the envelope opens: light leaks out along the seams, running outward from the seal */
      .to([E.seamW, E.seamC], { attr: { opacity: 1 }, duration: .3 }, 3.35)
      .fromTo(E.seamW, { attr: { 'stroke-width': 4 } }, { attr: { 'stroke-width': 70 }, duration: 1.4, ease: 'power1.in' }, 3.35)
      .fromTo(E.seamC, { attr: { 'stroke-width': 1.5 } }, { attr: { 'stroke-width': 16 }, duration: 1.4, ease: 'power1.in' }, 3.35)
      /* 4. warm light grows from behind the seal, the seal rises a little, soft rays turn slowly */
      .to(E.light, { attr: { r: 560 }, duration: 1.4, ease: 'power1.in' }, 3.40)
      .to([E.seal, E.rim], { scale: 1.05, transformOrigin: CX + 'px ' + CY + 'px', duration: 1.0, ease: 'sine.out' }, 3.60)
      .to(E.rim, { attr: { opacity: .9 }, duration: .6 }, 3.70)
      .to(E.rays, { attr: { opacity: .8 }, duration: .8, ease: 'sine.in' }, 3.90)
      .to(E.rays, { rotation: 12, transformOrigin: CX + 'px ' + CY + 'px', duration: 1.6, ease: 'none' }, 3.90)
      /* 5. the light fills everything and the card appears */
      .to(E.wash, { attr: { r: 1500 }, duration: .9, ease: 'power2.in' }, 4.35)
      .add(function () { if (done) done(); }, 5.20)
      .to(w, { opacity: 0, duration: .6, ease: 'sine.inOut' }, 5.15);
  }
  window.Envelope = { cover: cover, play: play };
})();
