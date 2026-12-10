/* Barne card: shown only to guests the Google Sheet marks as invited to Barne.
   Its details come only from the sheet, which sends them only to invited guests.
   Guests not invited to Zafaf see only the Barne card. Does not change the Zafaf pages. */
(function () {
  var SHEET = 'https://script.google.com/macros/s/AKfycbxPED67GBv_M6G4ln8av3FnzMyNxnMvo0bXgD4dgfc3ekyBYbGHPO9GLaqK2SBj7U27/exec';
  function $(id) { return document.getElementById(id); }
  var code = (function () { try { var g = new URLSearchParams(location.search).get('g') || ''; if (/^[a-z0-9]{6,12}$/.test(g)) return g; return localStorage.getItem('guestCode') || ''; } catch (e) { return ''; } })();
  var opened = /(^|[#&])r(&|$)/.test(location.hash) || /(^|[#&])r(&|$)/.test(sessionStorage.getItem('openHash') || '');
  try { sessionStorage.setItem('openHash', location.hash); } catch (e) {}
  if (!code) return;
  var secs = ['bP', 'bD', 'bR'].map(function (id) { return $(id) && $(id).closest('.scr'); });
  var B = null, guestName = '';

  /* the first page already looked the guest up: use that straight away (no wait, no flash), otherwise ask the sheet */
  function guestData() {
    try { var c = sessionStorage.getItem('gd:' + code); if (c) return Promise.resolve(JSON.parse(c)); } catch (e) {}
    return fetch(SHEET + '?action=guest&g=' + code).then(function (r) { return r.json(); });
  }
  guestData().then(function (d) {
    if (!d || !d.ok) return;
    guestName = String(d.name || '').slice(0, 80);
    if (d.barne) { B = d.barne; showBarne(); }
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new CustomEvent('cardsready', { detail: 'barne' }));
  }).catch(function () { window.dispatchEvent(new CustomEvent('cardsready', { detail: 'barne' })); });

  function hideZafaf() {
    ['p2', 'pMsg', 'p3', 'p4', 'p5'].forEach(function (id) { var e = $(id); if (e) e.closest('.scr').style.display = 'none'; });
    document.querySelectorAll('#menu .it[data-go]').forEach(function (b) { if (!/^[bm][PDR]$/.test(b.dataset.go)) b.style.display = 'none'; });
    window.scrollTo(0, 0);
  }

  function showBarne() {
    fillDetails(); setupRsvp(); setupNote(); setupWa(); butterflies();
    var bt = document.querySelector('#bP .btext');
    if (bt && window.Typer) Typer.prep(bt);
    // the door with the blue bow covers the card until the guest taps it
    var card = $('bP'), host = $('bPrib'), hint = $('bPhint');
    if (!card || !host || !window.Door) return;
    Door.cover(host);
    var done = false;
    if (hint) { hint.textContent = 'TAP TO OPEN'; hint.style.cssText = 'display:block;z-index:8;background:rgba(36,66,124,.72);border-color:rgba(255,255,255,.8);color:#fff'; }
    function go() { if (done) return; done = true; if (hint) hint.style.display = 'none';
      Door.play(host, function () { Ribbon.reveal(card); window.dispatchEvent(new CustomEvent('cardopened', { detail: 'b' })); if (bt && window.Typer) setTimeout(function () { Typer.play(bt); }, 500); }); }
    card.addEventListener('click', go); if (hint) hint.addEventListener('click', go);
  }

  /* blue and silver butterflies flying on every Barne page, the same flight and wing beat as the Zafaf card */
  function bfB() {
    if (typeof window.bfh !== 'function') return '';
    return bfh().replace(/url\(#wg\)/g, 'url(#bwg)').replace(/#6b4207/g, '#34558f').replace(/#7a4a0a/g, '#4d6fae').replace(/#fff6d0/g, '#ffffff')
      .replace(/#8a5a10/g, '#7d9bd2').replace(/#fff0a8/g, '#f1f6ff').replace(/#4a2a05/g, '#203660').replace(/#5a3408/g, '#28426f').replace(/#3a2004/g, '#1a2c4f');
  }
  function butterflies() {
    var red = matchMedia('(prefers-reduced-motion: reduce)').matches, svg = bfB(); if (!svg) return;
    var GC = ['#ffffff', '#eaf1ff', '#c7d9fb', '#a9c4f2', '#f6f9ff'];
    [['bP', [{ ax: 105, ay: 230, fx: .33, fy: .25, p: .6 }, { ax: 90, ay: 200, fx: .28, fy: .31, p: 3.6 }]],
     ['bD', [{ ax: 110, ay: 250, fx: .31, fy: .22, p: 2.1 }]],
     ['bR', [{ ax: 110, ay: 250, fx: .3, fy: .24, p: 4.4 }]]].forEach(function (cfg) {
      var ph = $(cfg[0]); if (!ph) return;
      var W = 345, dp = Math.min(window.devicePixelRatio || 1, 3), cv = document.createElement('canvas');
      cv.className = 'bfcv'; cv.width = W * dp; cv.height = 690 * dp; ph.appendChild(cv);
      var cx = cv.getContext('2d'), G = [], vis = false;
      if (window.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(ph); else vis = true;
      var B = cfg[1].map(function (o) { var e = document.createElement('div'); e.className = 'bf bfb'; e.innerHTML = svg; ph.appendChild(e); return { o: o, e: e, x: 0, y: 0, h: 0 }; });
      function tick(t) {
        requestAnimationFrame(tick);
        if (!vis || document.hidden) return;
        cx.setTransform(dp, 0, 0, dp, 0, 0); cx.clearRect(0, 0, W, 690);
        B.forEach(function (b) {
          var o = b.o, u = t / 1000, px = W / 2 + o.ax * Math.sin(o.fx * u + o.p) + 14 * Math.sin(1.8 * u + o.p), py = 345 + o.ay * Math.sin(o.fy * u + o.p * 1.3) + 12 * Math.sin(2 * u);
          var dx = px - b.x, dy = py - b.y; if (b.x) { var hh = Math.atan2(dx, -dy) * 180 / Math.PI, d = ((hh - b.h + 540) % 360) - 180; b.h += d * .1; } b.x = px; b.y = py;
          b.e.style.transform = 'translate(' + (px - 10) + 'px,' + (py - 9) + 'px) rotate(' + b.h + 'deg)';
          var n = Math.random() < .5 ? 3 : 2, L = Math.hypot(dx, dy) || 1;
          for (var i = 0; i < n; i++) G.push({ x: px - dx / L * 5 + (Math.random() - .5) * 9, y: py - dy / L * 5 + (Math.random() - .5) * 9, vx: (Math.random() - .5) * .25, vy: .08 + Math.random() * .2, l: 1, dc: .012 + Math.random() * .012, r: .5 + Math.random() * 1.2, c: GC[Math.random() * 5 | 0], st: Math.random() < .4, ph: Math.random() * 6.3 });
        });
        G = G.filter(function (q) { return q.l > 0; });
        G.forEach(function (q) {
          q.x += q.vx; q.y += q.vy; q.l -= q.dc; cx.globalAlpha = Math.max(0, q.l * (.5 + .5 * Math.sin(q.ph + q.l * 20))); cx.fillStyle = q.c; cx.shadowColor = '#9fbef5'; cx.shadowBlur = 3; cx.beginPath();
          if (q.st) { var r = q.r * 1.8; cx.moveTo(q.x, q.y - r * 1.8); cx.lineTo(q.x + r * .35, q.y - r * .35); cx.lineTo(q.x + r * 1.8, q.y); cx.lineTo(q.x + r * .35, q.y + r * .35); cx.lineTo(q.x, q.y + r * 1.8); cx.lineTo(q.x - r * .35, q.y + r * .35); cx.lineTo(q.x - r * 1.8, q.y); cx.lineTo(q.x - r * .35, q.y - r * .35); cx.closePath(); } else cx.arc(q.x, q.y, q.r, 0, 6.3);
          cx.fill();
        });
        cx.globalAlpha = 1; cx.shadowBlur = 0;
      }
      if (red) { B.forEach(function (b) { b.e.style.transform = 'translate(' + (W / 2 + b.o.ax * .5) + 'px,' + (200) + 'px)'; }); return; }
      requestAnimationFrame(tick);
    });
  }

  function when() { if (!B.date) return null; var d = new Date(B.date + 'T' + (B.time || '00:00') + ':00+03:00'); return isNaN(d) ? null : d; }
  function fmtTime(t) { if (!t) return ''; var p = t.split(':'), h = +p[0]; return ((h % 12) || 12) + ':' + (p[1] || '00') + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function fillDetails() {
    var d = when();
    $('bDate').textContent = d ? d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'To be announced';
    $('bTime').textContent = B.time ? fmtTime(B.time) : 'To be announced';
    $('bVenue').textContent = B.venue || 'To be announced';
    $('bAddr').textContent = B.address || '';
    var m = $('bMap');
    if (B.map || B.venue || B.address) { m.href = B.map || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((B.venue + ' ' + B.address).trim())); m.style.display = ''; }
    else m.style.display = 'none';
    var V = $('btVenue'), D2 = $('btDate'), T2 = $('btTime');
    if (V && B.venue) V.textContent = B.venue; if (D2 && d) D2.textContent = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); if (T2 && B.time) T2.textContent = fmtTime(B.time);
    tick(); setInterval(tick, 1000);
  }
  function tick() {
    var d = when(), n = ['--', '--', '--', '--'], msg = $('bCdMsg');
    if (d) {
      var past = Date.now() - d;
      if (past >= 0) { msg.querySelector('b').textContent = past < 12 * 3600e3 ? 'Today is the day!' : 'Thank you'; msg.querySelector('i').textContent = past < 12 * 3600e3 ? 'THE CELEBRATION HAS BEGUN' : 'FOR CELEBRATING WITH US'; msg.classList.add('on'); return; }
      var t = Math.floor(-past / 1000); n = [Math.floor(t / 86400), Math.floor(t % 86400 / 3600), Math.floor(t % 3600 / 60), t % 60].map(function (v) { return (v < 10 ? '0' : '') + v; });
    }
    msg.classList.remove('on');
    for (var i = 0; i < 4; i++) { var e = $('bcd' + i); if (e.textContent !== String(n[i])) e.textContent = n[i]; }
  }

  function opts(id, max) { var el = $(id); el.innerHTML = ''; for (var i = 0; i <= max; i++) { var o = document.createElement('option'); o.value = i; o.textContent = i; el.appendChild(o); } el.value = max; el.closest('label').style.display = max > 0 ? '' : 'none'; }
  /* Join WhatsApp group: this card's own group link, from the Functions tab of the Google Sheet */
  function setupWa() {
    var btn = $('bWa'); if (!btn) return;
    var link = B && /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{10,}/.test(B.group || '') ? B.group : '';
    if (!link) { btn.style.display = 'none'; return; }
    btn.style.display = '';
    var note = document.createElement('p'); note.className = 'bmsg bwaMsg'; note.setAttribute('role', 'status'); btn.parentNode.parentNode.insertBefore(note, btn.parentNode.nextSibling);
    function mark() { btn.classList.toggle('lockd', !accepted()); if (accepted()) note.textContent = ''; }
    mark(); window.addEventListener('barneanswer', mark);
    /* only guests who joyfully accepted this card can join its group */
    btn.addEventListener('click', function () {
      if (accepted()) { window.open(link, '_blank', 'noopener'); return; }
      var a = String(B.answer || '');
      note.textContent = a ? 'This group is only for guests who have accepted. If your plans change, update your RSVP to “Joyfully accepts”.' : 'Please RSVP first. Once you accept, you can join the group.';
    });
  }
  function accepted() { return /accept/i.test(String(B && B.answer || '')); }
  function saveAnswer(att) {
    B.answer = { yes: 'Joyfully accepts', maybe: 'Maybe', no: 'Regretfully declines' }[att] || '';
    try { var c = JSON.parse(sessionStorage.getItem('gd:' + code) || 'null'); if (c && c.barne) { c.barne.answer = B.answer; sessionStorage.setItem('gd:' + code, JSON.stringify(c)); } } catch (e) {}
    window.dispatchEvent(new Event('barneanswer'));
  }
  function setupNote() {
    var f = $('brNote'); if (!f) return;
    var nmsg = document.createElement('p'); nmsg.className = 'bmsg bwaMsg'; nmsg.setAttribute('role', 'status'); f.parentNode.insertBefore(nmsg, f.nextSibling);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var inp = $('brNoteIn'), t = inp.value.trim(), msg = nmsg, b = f.querySelector('button'); if (!t) { inp.focus(); return; }
      b.disabled = true;
      fetch(SHEET + '?g=' + code + '&action=note_open&fn=barne&name=' + encodeURIComponent(guestName) + '&text=' + encodeURIComponent(t.slice(0, 500)), { mode: 'no-cors' })
        .then(function () { b.disabled = false; inp.value = ''; msg.textContent = 'Thank you' + (guestName ? ', ' + guestName : '') + '! Your note has been sent to the newlyweds.'; },
              function () { b.disabled = false; msg.textContent = 'Could not send. Please check your internet and try again.'; });
    });
  }
  function setupRsvp() {
    $('brName').value = guestName; $('brName').readOnly = !!guestName;
    opts('brG', B.gents); opts('brL', B.ladies); opts('brC', B.children);
    var c = []; if (B.gents) c.push(B.gents + (B.gents == 1 ? ' Gent' : ' Gents')); if (B.ladies) c.push(B.ladies + (B.ladies == 1 ? ' Lady' : ' Ladies')); if (B.children) c.push(B.children + (B.children == 1 ? ' Child' : ' Children'));
    $('brInv').style.display = 'none';   /* the invitation line sits under the form, like the Zafaf card */
    $('brMsg').textContent = 'Dear ' + (guestName || 'Guest') + (c.length ? ', your Barne invitation is for ' + c.join(', ') + '.' : '.');
    var A = { 'Joyfully accepts': 'yes', 'Maybe': 'maybe', 'Regretfully declines': 'no' }; if (A[B.answer]) { $('brAttend').value = A[B.answer]; $('brMsg').textContent = 'Your Barne RSVP is saved. You can change it and send again.'; }
    $('brAttend').addEventListener('change', function () { var no = this.value === 'no'; ['brG', 'brL', 'brC'].forEach(function (id) { $(id).disabled = no; }); });
    $('brForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var att = $('brAttend').value, msg = $('brMsg'), btn = $('brSend');
      if (!att) { msg.textContent = 'Please choose whether you will attend.'; $('brAttend').focus(); return; }
      var g = +$('brG').value || 0, l = +$('brL').value || 0, ch = +$('brC').value || 0;
      if (att !== 'no' && g + l + ch === 0) { msg.textContent = 'Please choose how many gents, ladies and children are coming.'; return; }
      btn.disabled = true; msg.textContent = 'Sending…';
      var q = 'g=' + code + '&action=rsvp_open&fn=barne&answer=' + att + '&gents=' + g + '&ladies=' + l + '&children=' + ch + '&name=' + encodeURIComponent(guestName);
      fetch(SHEET + '?' + q, { mode: 'no-cors' }).then(function () {
        btn.disabled = false; saveAnswer(att);
        msg.textContent = { yes: 'Thank you! We can’t wait to celebrate the Barne with you.', maybe: 'Thank you. We hope you can make it to the Barne!', no: 'Thank you for letting us know. You will be missed!' }[att];
      }, function () { btn.disabled = false; msg.textContent = 'Could not send. Please check your internet and try again.'; });
    });
  }
})();
