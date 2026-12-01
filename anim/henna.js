/* Mehndi Party opening: the real henna artwork covers the card. On tap a golden glow runs through the henna lines
   from the centre outwards, the whole design glows, then the two halves slide apart with light pouring through.
   Henna.cover(host) puts the henna sheet over an element; Henna.play(host, done) runs the opening and calls done(). */
(function () {
  var CSS = '.hnW{position:absolute;inset:0;z-index:6;overflow:hidden;pointer-events:none}' +
    '.hnH{position:absolute;top:0;bottom:0;width:50%;overflow:hidden;will-change:transform}.hnH.l{left:0}.hnH.r{right:0}' +
    '.hnI{position:absolute;top:0;bottom:0;width:200%;--r:-20%;--r2:-20%}.hnH.l .hnI{left:0}.hnH.r .hnI{left:-100%}' +
    '.hnI i{position:absolute;inset:0;background-position:center;background-size:cover;background-repeat:no-repeat}' +
    '.hnB{background-image:url(assets/mehndi_cover.jpg?v=6)}' +
    '.hnG,.hnS,.hnR{background-image:url(assets/mehndi_glow.png)}.hnR{filter:saturate(.55) brightness(1.55) contrast(1.15) drop-shadow(0 0 1px #fff8e6) drop-shadow(0 0 4px rgba(240,215,160,.8))!important}.hnG{filter:drop-shadow(0 0 1px #fffaf0) drop-shadow(0 0 5px #f2d79c) brightness(1.4) saturate(.6)}' +
    '.hnG,.hnS{-webkit-mask-image:radial-gradient(circle at 50% 50%,transparent calc(var(--r) - 22%),#000 calc(var(--r) - 7%),#000 var(--r),transparent calc(var(--r) + 5%));mask-image:radial-gradient(circle at 50% 50%,transparent calc(var(--r) - 22%),#000 calc(var(--r) - 7%),#000 var(--r),transparent calc(var(--r) + 5%))}' +
    '.hnS{filter:blur(6px) brightness(1.4) saturate(.15);mix-blend-mode:screen}.hnB{transition:none}' +
    '.hnR{opacity:0;-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 var(--r2),transparent calc(var(--r2) + 12%));mask-image:radial-gradient(circle at 50% 50%,#000 var(--r2),transparent calc(var(--r2) + 12%));filter:drop-shadow(0 0 3px rgba(255,214,130,.9))}' +
    '.hnF{position:absolute;inset:0;z-index:7;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(255,246,220,.95),rgba(255,214,140,.45) 18%,rgba(255,214,140,0) 42%)}' +
    '.hnL{position:absolute;left:50%;top:0;bottom:0;width:4px;margin-left:-2px;z-index:5;opacity:0;background:linear-gradient(90deg,rgba(255,236,190,0),#fff7e2 40%,#fff7e2 60%,rgba(255,236,190,0));box-shadow:0 0 30px 14px rgba(255,226,160,.85),0 0 80px 40px rgba(255,214,140,.5)}';
  var added = false;
  function css() { if (added) return; added = true; var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  function half(side) { return '<div class="hnH ' + side + '"><div class="hnI"><i class="hnB"></i><i class="hnR"></i><i class="hnS"></i><i class="hnG"></i></div></div>'; }

  function cover(host) {
    if (host._henna) return host._henna;
    css();
    var w = document.createElement('div'); w.className = 'hnW';
    w.innerHTML = '<div class="hnL"></div>' + half('l') + half('r') + '<div class="hnF"></div>';
    host.appendChild(w);
    host._henna = { wrap: w, inners: w.querySelectorAll('.hnI'), halves: w.querySelectorAll('.hnH') };
    return host._henna;
  }

  /* about 2.6s until the card shows, the same length as the Barne opening */
  function play(host, done) {
    var H = cover(host), red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!window.gsap || red) { H.wrap.remove(); host._henna = null; if (done) done(); return; }
    var W = H.wrap.clientWidth, rest = H.wrap.querySelectorAll('.hnR');
    var tl = gsap.timeline({ onComplete: function () { H.wrap.remove(); host._henna = null; } });
    tl.to(H.wrap.querySelectorAll('.hnB'), { filter: 'brightness(.68) saturate(1.05)', duration: .5, ease: 'sine.out' }, 0)
      .to(H.wrap.querySelector('.hnF'), { opacity: 1, duration: .25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)          /* a soft flash at the centre */
      .fromTo(H.inners, { '--r': '-20%' }, { '--r': '130%', duration: 1.6, ease: 'power1.inOut' }, .1)                         /* the glow runs out through the henna lines */
      .fromTo(H.inners, { '--r2': '-20%' }, { '--r2': '125%', duration: 1.6, ease: 'power1.inOut' }, .35)                      /* and the design stays lit behind it */
      .to(rest, { opacity: .7, duration: .6, ease: 'sine.out' }, .35)
      .to(rest, { opacity: 1, duration: .35, ease: 'sine.inOut' }, 1.6)
      .to(H.wrap.querySelector('.hnL'), { opacity: 1, duration: .35, ease: 'sine.in' }, 1.85)                               /* light along the middle */
      .to(H.halves[0], { x: -W * .55, duration: 1.05, ease: 'power2.inOut' }, 2.0)                                          /* the henna slides away */
      .to(H.halves[1], { x: W * .55, duration: 1.05, ease: 'power2.inOut' }, 2.0)
      .to(H.wrap.querySelector('.hnL'), { scaleX: 40, opacity: 0, duration: .9, ease: 'power1.out' }, 2.15)
      .add(function () { if (done) done(); }, 2.55);
    return tl;
  }
  window.Henna = { cover: cover, play: play };
})();
