/* Zafaf card opening: a deep red envelope with an embossed floral pattern and a cream wax seal.
   On tap the seal glows, a golden glow runs out through the pattern, the flap lifts and light pours out, then the card shows.
   Envelope.cover(host) puts the envelope over an element; Envelope.play(host, done) opens it and calls done(). */
(function () {
  var PAT = 'url(assets/mehndi_glow.png)';
  var CSS = '.evW{position:absolute;inset:0;z-index:40;overflow:hidden;perspective:1100px;background:#3c0910}' +
    '.evB,.evF{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,#7a1a24 0%,#5c111a 45%,#3a080e 100%)}' +
    '.evE{position:absolute;inset:0;-webkit-mask:' + PAT + ' center/cover no-repeat;mask:' + PAT + ' center/cover no-repeat}' +
    '.evE.s{background:rgba(20,0,3,.55);transform:translate(1px,1.5px)}.evE.h{background:rgba(255,190,170,.2);transform:translate(-.6px,-.8px)}' +
    '.evF{clip-path:polygon(0 0,100% 0,50% 50%);-webkit-clip-path:polygon(0 0,100% 0,50% 50%);transform-origin:50% 0;backface-visibility:hidden;z-index:3;filter:brightness(1.06);box-shadow:0 0 0 1px rgba(0,0,0,.2)}' +
    '.evG,.evR{position:absolute;inset:0;z-index:4;pointer-events:none;background:' + PAT + ' center/cover no-repeat;--r:-20%;--r2:-20%}' +
    '.evG{filter:drop-shadow(0 0 3px #ffd88a) drop-shadow(0 0 8px #ff9d3c) brightness(1.2);opacity:0;-webkit-mask-image:radial-gradient(circle at 50% 50%,transparent calc(var(--r) - 22%),#000 calc(var(--r) - 7%),#000 var(--r),transparent calc(var(--r) + 5%));mask-image:radial-gradient(circle at 50% 50%,transparent calc(var(--r) - 22%),#000 calc(var(--r) - 7%),#000 var(--r),transparent calc(var(--r) + 5%))}' +
    '.evR{opacity:0;filter:drop-shadow(0 0 3px rgba(255,200,120,.9));-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 var(--r2),transparent calc(var(--r2) + 12%));mask-image:radial-gradient(circle at 50% 50%,#000 var(--r2),transparent calc(var(--r2) + 12%))}' +
    '.evL{position:absolute;inset:0;z-index:5;pointer-events:none}' +
    '.evS{position:absolute;left:50%;top:50%;width:104px;height:104px;margin:-52px 0 0 -52px;z-index:6;filter:drop-shadow(0 4px 6px rgba(30,0,4,.55))}' +
    '.evX{position:absolute;inset:0;z-index:7;opacity:0;pointer-events:none;background:radial-gradient(circle at 50% 50%,rgba(255,246,220,.98),rgba(255,214,140,.6) 22%,rgba(255,200,120,0) 55%)}';
  var added = false;
  function css() { if (added) return; added = true; var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  function seal() {
    var pts = [], n = 22;
    for (var i = 0; i < n; i++) { var a = i / n * 6.283, r = 47 + (i % 2 ? 2.6 : -1.2) + Math.sin(i * 1.7) * 1.4; pts.push((52 + Math.cos(a) * r).toFixed(1) + ' ' + (52 + Math.sin(a) * r).toFixed(1)); }
    return '<svg class="evS" viewBox="0 0 104 104" aria-hidden="true"><defs><radialGradient id="evWax" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff8ec"/><stop offset=".6" stop-color="#f1dcc4"/><stop offset="1" stop-color="#d9bc9c"/></radialGradient></defs>' +
      '<path d="M' + pts.join('L') + 'Z" fill="url(#evWax)"/><circle cx="52" cy="52" r="33" fill="none" stroke="#c9a57e" stroke-width="1.6"/><circle cx="52" cy="52" r="29" fill="none" stroke="#e6cdb0" stroke-width="1"/>' +
      '<text x="52" y="59.5" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="700" font-size="20" letter-spacing="1" fill="#a87f52">M<tspan font-size="14" dy="-1.5" dx="1.5">&amp;</tspan><tspan dy="1.5" dx="1.5">A</tspan></text></svg>';
  }
  function cover(host) {
    if (host._env) return host._env; css();
    var w = document.createElement('div'); w.className = 'evW';
    w.innerHTML = '<div class="evB"><i class="evE s"></i><i class="evE h"></i></div>' +
      '<div class="evF"><i class="evE s"></i><i class="evE h"></i></div><i class="evR"></i><i class="evG"></i>' +
      '<svg class="evL" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 L50 50 L100 0 M0 100 L50 50 L100 100" fill="none" stroke="#d9b36a" stroke-width=".35" vector-effect="non-scaling-stroke" style="stroke-width:1.2px"/></svg>' +
      seal() + '<div class="evX"></div>';
    host.appendChild(w); host._env = { wrap: w }; return host._env;
  }
  /* about 3s until the card shows, like the other card openings */
  function play(host, done) {
    var E = cover(host), w = E.wrap, red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!window.gsap || red) { w.remove(); host._env = null; if (done) done(); return; }
    var g = w.querySelector('.evG'), r = w.querySelector('.evR'), s = w.querySelector('.evS'), x = w.querySelector('.evX'), lines = w.querySelector('.evL');
    gsap.timeline({ onComplete: function () { w.remove(); host._env = null; } })
      .to(s, { filter: 'drop-shadow(0 0 10px #ffe2a0) drop-shadow(0 0 24px #ffb04a) brightness(1.15)', scale: 1.06, duration: .5, ease: 'sine.out' }, 0)   /* the seal glows */
      .to(s, { scale: 1, duration: .4, ease: 'sine.inOut' }, .5)
      .set([g, r], { opacity: 1 }, .15)
      .fromTo([g, r], { '--r': '-20%' }, { '--r': '130%', duration: 1.6, ease: 'power1.inOut' }, .2)                                          /* the glow runs out through the pattern */
      .fromTo(r, { '--r2': '-20%' }, { '--r2': '125%', duration: 1.6, ease: 'power1.inOut' }, .45)
      .to([g, r, lines], { opacity: 0, duration: .45, ease: 'sine.in' }, 1.95)
      .to(s, { scale: .6, opacity: 0, duration: .4, ease: 'power2.in' }, 2.0)                                                                /* the seal lets go */
      .to(w.querySelector('.evF'), { rotationX: 178, duration: 1.0, ease: 'power2.inOut' }, 2.1)                                             /* the flap lifts open */
      .to(x, { opacity: 1, duration: .6, ease: 'sine.in' }, 2.35)                                                                             /* light pours out */
      .add(function () { if (done) done(); }, 3.0)
      .to(w, { opacity: 0, duration: .6, ease: 'sine.inOut' }, 2.95);
  }
  window.Envelope = { cover: cover, play: play };
})();
