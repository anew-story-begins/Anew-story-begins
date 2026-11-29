/* Gold ribbon tied around a card. Ribbon.mount(host) draws it over the host element;
   .untie(done) unties the bow, slides the ribbon away with gold sparkles, then calls done(). */
(function () {
  var NS = 'http://www.w3.org/2000/svg', uid = 0;
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function mount(host) {
    var W = host.clientWidth || 300, H = host.clientHeight || 420, id = 'rb' + (++uid);
    var bw = Math.max(18, W * 0.085), cx = W / 2, cy = H * 0.46;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: '100%', 'aria-hidden': 'true' });
    svg.style.cssText = 'position:absolute;inset:0;overflow:visible;pointer-events:none;z-index:5';
    var defs = el('defs', {}, svg);
    function grad(gid, x2, y2) {
      var g = el('linearGradient', { id: gid, x1: '0', y1: '0', x2: x2, y2: y2 }, defs);
      [['0', '#7a5418'], ['.22', '#d9b25a'], ['.45', '#fff4c8'], ['.62', '#e2bb5e'], ['.85', '#a8792a'], ['1', '#6e4b14']]
        .forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1] }, g); });
    }
    grad(id + 'v', '1', '0'); grad(id + 'h', '0', '1'); grad(id + 'b', '1', '1');
    var f = el('filter', { id: id + 's', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    el('feDropShadow', { dx: '0', dy: '2', stdDeviation: '2.5', 'flood-color': '#3a2608', 'flood-opacity': '.45' }, f);
    var g = el('g', { filter: 'url(#' + id + 's)' }, svg);
    function band(x, y, w, h, gr) { var r = el('rect', { x: x, y: y, width: w, height: h, fill: 'url(#' + gr + ')' }, g);
      el('rect', { x: x, y: y, width: w, height: h, fill: 'none', stroke: 'rgba(255,240,190,.55)', 'stroke-width': '1' }, g); return r; }
    var parts = {
      top: el('g', {}, g), bot: el('g', {}, g), left: el('g', {}, g), right: el('g', {}, g), bow: el('g', {}, g)
    };
    function put(grp, x, y, w, h, gr) { var r = el('rect', { x: x, y: y, width: w, height: h, fill: 'url(#' + gr + ')' }, grp);
      el('line', { x1: gr === id + 'v' ? x + 2 : x, y1: gr === id + 'v' ? y : y + 2, x2: gr === id + 'v' ? x + 2 : x + w, y2: gr === id + 'v' ? y + h : y + 2, stroke: 'rgba(255,248,215,.6)', 'stroke-width': '1' }, grp); }
    put(parts.left, -2, cy - bw / 2, cx + 2, bw, id + 'h'); put(parts.right, cx, cy - bw / 2, W - cx + 2, bw, id + 'h');
    put(parts.top, cx - bw / 2, -2, bw, cy + 2, id + 'v'); put(parts.bot, cx - bw / 2, cy, bw, H - cy + 2, id + 'v');
    // bow: two loops, two tails, knot
    var s = bw / 22, B = parts.bow, fillB = 'url(#' + id + 'b)';
    function loop(dir) { return el('path', { d: 'M' + cx + ',' + cy + ' C' + (cx + dir * 30 * s) + ',' + (cy - 34 * s) + ' ' + (cx + dir * 62 * s) + ',' + (cy - 20 * s) + ' ' + (cx + dir * 58 * s) + ',' + (cy + 2 * s) + ' C' + (cx + dir * 54 * s) + ',' + (cy + 20 * s) + ' ' + (cx + dir * 26 * s) + ',' + (cy + 14 * s) + ' ' + cx + ',' + cy + 'Z', fill: fillB, stroke: 'rgba(110,75,20,.6)', 'stroke-width': '1' }, B); }
    function tail(dir) { return el('path', { d: 'M' + (cx - 4 * s * dir) + ',' + (cy + 4 * s) + ' L' + (cx + dir * 30 * s) + ',' + (cy + 52 * s) + ' L' + (cx + dir * 22 * s) + ',' + (cy + 58 * s) + ' L' + (cx + dir * 16 * s) + ',' + (cy + 50 * s) + ' L' + (cx + dir * 8 * s) + ',' + (cy + 58 * s) + ' Z', fill: fillB, stroke: 'rgba(110,75,20,.55)', 'stroke-width': '1' }, B); }
    var tl1 = tail(-1), tr1 = tail(1), l1 = loop(-1), r1 = loop(1);
    var knot = el('rect', { x: cx - 9 * s, y: cy - 10 * s, width: 18 * s, height: 20 * s, rx: 5 * s, fill: fillB, stroke: 'rgba(110,75,20,.7)', 'stroke-width': '1' }, B);
    [l1, r1, tl1, tr1, knot].forEach(function (p) { p.style.transformBox = 'fill-box'; });
    l1.style.transformOrigin = '100% 50%'; r1.style.transformOrigin = '0% 50%'; tl1.style.transformOrigin = '100% 0%'; tr1.style.transformOrigin = '0% 0%'; knot.style.transformOrigin = '50% 50%';
    host.appendChild(svg);

    function sparkles() {
      for (var i = 0; i < 26; i++) {
        var d = document.createElement('i'), a = Math.random() * 6.283, r = 30 + Math.random() * Math.min(W, H) * 0.45;
        d.style.cssText = 'position:absolute;z-index:6;width:6px;height:6px;margin:-3px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fffbe8 0%,#ffd97a 45%,rgba(255,217,122,0) 72%);left:' + (cx / W * 100) + '%;top:' + (cy / H * 100) + '%';
        host.appendChild(d);
        (function (d, x, y, t) {
          if (window.gsap) gsap.fromTo(d, { x: 0, y: 0, opacity: 1, scale: .5 + Math.random() }, { x: x, y: y, opacity: 0, duration: t, ease: 'power2.out', delay: Math.random() * .5, onComplete: function () { d.remove(); } });
          else setTimeout(function () { d.remove(); }, 900);
        })(d, Math.cos(a) * r, Math.sin(a) * r, 0.9 + Math.random() * 0.7);
      }
    }
    var api = {
      untie: function (done) {
        if (api.used) return; api.used = true;
        var red = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!window.gsap || red) { svg.remove(); if (done) done(); return; }
        var t = gsap.timeline({ onComplete: function () { svg.remove(); if (done) done(); } });
        t.to([l1, r1], { scaleX: 0.15, scaleY: 0.6, rotation: function (i) { return i ? 35 : -35; }, opacity: 0, duration: 0.7, ease: 'power2.in' }, 0)
         .to([tl1, tr1], { rotation: function (i) { return i ? 40 : -40; }, opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.05)
         .to(knot, { scale: 0, opacity: 0, duration: 0.4, ease: 'back.in(2)' }, 0.35)
         .add(sparkles, 0.45)
         .to(parts.top, { y: -H, duration: 1.0, ease: 'power2.in' }, 0.6)
         .to(parts.bot, { y: H, duration: 1.0, ease: 'power2.in' }, 0.6)
         .to(parts.left, { x: -W, duration: 1.0, ease: 'power2.in' }, 0.7)
         .to(parts.right, { x: W, duration: 1.0, ease: 'power2.in' }, 0.7);
      }
    };
    return api;
  }
  /* card entrance after the ribbon: fades in, rises a little and settles, with a soft shimmer (about 1.5s) */
  function reveal(card, done) {
    var red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!window.gsap || red) { card.style.filter = 'none'; if (done) done(); return; }
    var sh = document.createElement('div');
    sh.style.cssText = 'position:absolute;inset:0;z-index:4;pointer-events:none;border-radius:inherit;background:linear-gradient(105deg,rgba(255,255,255,0) 43%,rgba(255,255,255,.32) 50%,rgba(255,255,255,0) 57%);background-size:300% 100%;background-position:150% 0;mix-blend-mode:screen';
    card.appendChild(sh);
    gsap.timeline({ onComplete: function () { sh.remove(); if (done) done(); } })
      .fromTo(card, { opacity: .55, y: 18, scale: .97, filter: 'brightness(.8)' }, { opacity: 1, y: 0, scale: 1, filter: 'brightness(1)', duration: 1.3, ease: 'power3.out' }, 0)
      .fromTo(card, { boxShadow: '0 0 0 0 rgba(255,236,170,0)' }, { boxShadow: '0 0 28px 6px rgba(255,236,170,.55)', duration: .65, yoyo: true, repeat: 1, ease: 'sine.inOut' }, .2)
      .to(sh, { backgroundPosition: '-50% 0', duration: 1.1, ease: 'power1.inOut' }, .3);
  }
  window.Ribbon = { mount: mount, reveal: reveal };
})();
