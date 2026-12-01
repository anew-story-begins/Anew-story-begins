/* Page order and locking for the invitation.
   Order: introduction, then the guest's cards (Mehndi, Barne, Zafaf). Each card stays closed until the guest taps it,
   and nothing below a closed card is shown, so nobody can scroll past it. A scroll indicator sits at the bottom of every open page. */
(function () {
  var SHEET = 'https://script.google.com/macros/s/AKfycbxPED67GBv_M6G4ln8av3FnzMyNxnMvo0bXgD4dgfc3ekyBYbGHPO9GLaqK2SBj7U27/exec';
  function $(id) { return document.getElementById(id); }
  var ORDER = ['m', 'b', 'z'], PAGES = { m: ['mP', 'mD', 'mR'], b: ['bP', 'bD', 'bR'], z: ['p2', 'pMsg', 'p3', 'p4', 'p5'] };
  var inv = { m: false, b: false, z: false }, opened = { m: false, b: false, z: false }, known = false;
  function sec(id) { var e = $(id); return e && e.closest('.scr'); }

  var css = document.createElement('style');
  css.textContent = '.gx{position:absolute;left:50%;bottom:12px;z-index:9;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:0;border:0;background:none;cursor:pointer;color:var(--gxc,#8a6a35);font:600 13px Cinzel,serif;letter-spacing:.25em;padding:4px 10px 4px 13px;text-shadow:0 0 4px #fff,0 0 10px rgba(255,255,255,.9),0 0 18px rgba(255,255,255,.6)}' +
    '.gx svg{width:44px;height:32px;animation:gxb 1.4s ease-in-out infinite;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 8px rgba(255,255,255,.85))}' +
    '.gx svg path{stroke-width:2.6}' +
    '@keyframes gxb{0%,100%{transform:translateY(-4px);opacity:.65}50%{transform:translateY(5px);opacity:1}}' +
    '@media(prefers-reduced-motion:reduce){.gx svg{animation:none}}';
  document.head.appendChild(css);
  var COL = { pI: '#5e4214', mP: '#0b4a40', mD: '#0b4a40', mR: '#0b4a40', bP: '#22397a', bD: '#22397a', bR: '#22397a', p2: '#7a1626', pMsg: '#7a1626', p3: '#7a1626', p4: '#7a1626', p5: '#7a1626' };

  function visible() { return [].slice.call(document.querySelectorAll('.scr')).filter(function (s) { return s.style.display !== 'none' && getComputedStyle(s).display !== 'none' && s.querySelector('.ph'); }); }
  function closedFirst(ph) { for (var k in PAGES) if (PAGES[k][0] === ph.id && !opened[k]) return true; return false; }
  function indicators() {
    var list = visible();
    list.forEach(function (s, i) {
      var ph = s.querySelector('.ph'), gx = ph.querySelector('.gx');
      var show = i < list.length - 1 && !closedFirst(ph) && !ph.querySelector('.nx');
      if (!gx && show) {
        gx = document.createElement('button'); gx.className = 'gx'; gx.type = 'button'; gx.setAttribute('aria-label', 'Scroll to the next page');
        gx.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>SCROLL';
        gx.style.setProperty('--gxc', COL[ph.id] || '#8a6a35');
        gx.addEventListener('click', function () { var v = visible(), j = v.indexOf(s); if (v[j + 1]) v[j + 1].scrollIntoView({ behavior: 'smooth' }); });
        ph.appendChild(gx);
      }
      if (gx) gx.style.display = show ? '' : 'none';
    });
  }
  function apply() {
    var blocked = false;
    ORDER.forEach(function (k) {
      PAGES[k].forEach(function (id, i) { var s = sec(id); if (s) s.style.display = (known && inv[k] && !blocked && (i === 0 || opened[k])) ? 'block' : 'none'; });
      if (known && inv[k] && !blocked && !opened[k]) blocked = true;
    });
    document.querySelectorAll('#menu .it[data-go]').forEach(function (b) { var s = sec(b.dataset.go); if (s) b.style.display = s.style.display === 'none' ? 'none' : ''; });
    indicators();
    window.dispatchEvent(new Event('resize'));
    if (window.ScrollTrigger) try { ScrollTrigger.refresh(); } catch (e) {}
  }

  /* the Zafaf card waits inside the red envelope */
  function zafafCover() {
    var p2 = $('p2'); if (!p2 || !window.Envelope) { opened.z = true; return; }
    Envelope.cover(p2);
    var hint = document.createElement('button'); hint.type = 'button'; hint.textContent = 'TAP TO OPEN';
    hint.style.cssText = 'position:absolute;left:50%;bottom:26px;transform:translateX(-50%);z-index:45;white-space:nowrap;font:500 12px Cinzel,serif;letter-spacing:.16em;color:#fff3dc;padding:9px 18px;border-radius:999px;background:rgba(60,8,14,.72);border:1px solid rgba(232,196,120,.85);cursor:pointer';
    p2.appendChild(hint);
    var done = false;
    function go() { if (done) return; done = true; hint.remove(); Envelope.play(p2, function () { opened.z = true; apply(); }); }
    hint.addEventListener('click', go); p2.addEventListener('click', function (e) { if (p2._env) { e.stopPropagation(); go(); } }, true);
  }

  window.addEventListener('cardopened', function (e) { if (opened.hasOwnProperty(e.detail)) { opened[e.detail] = true; apply(); } });

  var code = (function () { try { var g = new URLSearchParams(location.search).get('g') || ''; if (/^[a-z0-9]{6,12}$/.test(g)) return g; return localStorage.getItem('guestCode') || ''; } catch (e) { return ''; } })();
  function start(d) {
    known = true;
    if (d && d.ok) { inv.m = !!d.mehndi; inv.b = !!d.barne; inv.z = d.zafaf !== false; } else inv.z = true;   // no personal link: the Zafaf card as before
    if (inv.z) zafafCover();
    apply();
  }
  apply();
  var it = document.querySelector('#pI .itext'); if (it && window.Typer) Typer.whenSeen(it, $('pI'));   /* the introduction types itself in */
  if (!code) { start(null); return; }
  var cached = null; try { cached = JSON.parse(sessionStorage.getItem('gd:' + code) || 'null'); } catch (e) {}
  if (cached) start(cached);
  else fetch(SHEET + '?action=guest&g=' + code).then(function (r) { return r.json(); }).then(start, function () { start(null); });
})();
