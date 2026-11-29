/* Typing animation for the card wording: the letters appear one after another, line by line, like being typed by hand.
   Typer.prep(el) hides the letters; Typer.play(el) types them (about 4 seconds). */
(function () {
  function prep(el) {
    if (el._typed) return el._typed;
    var chars = [];
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    nodes.forEach(function (node) {
      var t = node.nodeValue, frag = document.createDocumentFragment();
      for (var i = 0; i < t.length; i++) { var s = document.createElement('span'); s.textContent = t[i]; s.style.opacity = '0'; frag.appendChild(s); chars.push(s); }
      node.parentNode.replaceChild(frag, node);
    });
    el._typed = { chars: chars, done: false };
    return el._typed;
  }
  function play(el, total) {
    var T = prep(el); if (T.done) return; T.done = true;
    var red = matchMedia('(prefers-reduced-motion: reduce)').matches, n = T.chars.length;
    if (red || !window.gsap) { T.chars.forEach(function (c) { c.style.opacity = '1'; }); return; }
    var step = Math.min(.03, (total || 4.8) / n);
    T.chars.forEach(function (c, i) { gsap.fromTo(c, { opacity: 0, y: 2 }, { opacity: 1, y: 0, duration: .18, delay: i * step, ease: 'sine.out' }); });
  }
  /* types the wording when its card comes into view (or right away if asked) */
  function whenSeen(el, card) {
    prep(el);
    if (!window.IntersectionObserver) { play(el); return; }
    var io = new IntersectionObserver(function (e) { if (e[0].intersectionRatio > .5) { io.disconnect(); setTimeout(function () { play(el); }, 300); } }, { threshold: [.5] });
    io.observe(card);
  }
  window.Typer = { prep: prep, play: play, whenSeen: whenSeen };
})();
