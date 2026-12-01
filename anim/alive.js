/* Living Barne and Mehndi main cards, the same way as the Zafaf fountain:
   tiny fine streaks of light drift down only inside the painted water of each stream (never outside the basin),
   small splashes and rings where the streams land in the bowl, calm ripples and a soft shine on the bowl water,
   and on the Mehndi card a very slight, slow breeze in the curtain.
   Coordinates are in the card picture's own pixels. Runs only while the card is on screen. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var V = '?v=6';
  var CARDS = {
    mP: { img: 'assets/mehndi_card_teal.jpg', W: 738, H: 1600,
      mask: { src: 'assets/live_m_water2.png', x: 0, y: 0 },
      streams: [
        [[230, 622], [190, 618], [162, 650], [150, 705], [140, 790], [134, 880], [132, 968]],
        [[232, 622], [272, 618], [305, 650], [325, 710], [342, 810], [350, 900], [352, 968]],
        [[235, 668], [205, 668], [182, 692], [166, 730], [158, 790]],
        [[237, 668], [266, 668], [292, 692], [310, 730], [318, 790]],
        ],
      bowls: [{ x: 240, y: 984, rx: 118, ry: 7 }],
      curtain: { src: 'assets/live_m_curtain.png', x: 0, y: 0, w: 170, h: 1260, amp: 4 } },
    bP: { img: 'assets/barne_tall.jpg', W: 895, H: 1790,
      mask: { src: 'assets/live_b_water2.png', x: 0, y: 0 },
      streams: [
        [[688, 862], [650, 852], [612, 872], [592, 906], [585, 945]],
        [[692, 862], [730, 852], [766, 872], [784, 906], [790, 945]],
        [[688, 950], [648, 948], [614, 975], [594, 1010], [586, 1052]],
        [[692, 950], [732, 948], [770, 975], [790, 1010], [800, 1052]],
        [[672, 958], [610, 950], [568, 990], [553, 1060], [545, 1160], [532, 1280], [518, 1382]],
        [[708, 958], [770, 950], [832, 990], [842, 1060], [848, 1170], [844, 1290], [838, 1382]]],
      bowls: [{ x: 676, y: 1388, rx: 176, ry: 11 }] }
  };
  function load(src) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = src + V; }); }
  function smooth(pts) {
    var out = []; for (var j = 0; j < pts.length - 1; j++) for (var s = 0; s < 8; s++) {
      var t = s / 8, p0 = pts[Math.max(0, j - 1)], p1 = pts[j], p2 = pts[j + 1], p3 = pts[Math.min(pts.length - 1, j + 2)], t2 = t * t, t3 = t2 * t;
      out.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
    out.push(pts[pts.length - 1]); return out;
  }
  function start(id) {
    var C = CARDS[id], ph = document.getElementById(id); if (!ph || ph._alive) return; ph._alive = 1;
    Promise.all([load(C.img), load(C.mask.src), C.curtain ? load(C.curtain.src) : Promise.resolve(null)]).then(function (L) {
      var base = L[0], wm = L[1], curMask = L[2]; if (!wm) return;
      /* water area = the painted water, but only along the streams that fall into the basin */
      var mc = document.createElement('canvas'); mc.width = C.W; mc.height = C.H; var m = mc.getContext('2d');
      m.drawImage(wm, 0, 0);   /* the painted water of the streams (above the bowl rim only) */
      var A = m.getImageData(0, 0, C.W, C.H).data;
      function inM(px, py) { px |= 0; py |= 0; if (px < 0 || py < 0 || px >= C.W || py >= C.H) return 0; return A[(py * C.W + px) * 4 + 3]; }
      var top = Math.min.apply(null, C.streams.map(function (s) { return Math.min.apply(null, s.map(function (q) { return q[1]; })); })), bot = Math.max.apply(null, C.bowls.map(function (b) { return b.y; }));
      function seed(q) { for (var k = 0; k < 80; k++) { var px = Math.random() * C.W, py = top + Math.random() * (bot - top); if (inM(px, py) > 70) { q.x = px; q.y = py; q.v = .55 + Math.random() * .9; q.l = 5 + Math.random() * 11; q.a = .25 + Math.random() * .45; q.w = Math.random() * 6.3; return; } } q.x = -1; }
      var P = []; for (var i = 0; i < 260; i++) { var q = {}; seed(q); P.push(q); }
      var lands = C.streams.map(function (s) { return s[s.length - 1]; }), SD = [];
      var cv = document.createElement('canvas'), dp = Math.min(window.devicePixelRatio || 1, 2), S = 690 / C.H, CW = Math.round(C.W * S);
      cv.width = CW * dp; cv.height = 690 * dp;
      cv.style.cssText = 'position:absolute;left:0;top:0;width:' + CW + 'px;height:690px;pointer-events:none;z-index:2';
      ph.querySelector('img').insertAdjacentElement('afterend', cv);
      var x = cv.getContext('2d'), off = document.createElement('canvas'), ox = off.getContext('2d'), vis = false, last = 0, U = 1 / S;   /* U = one screen pixel in picture pixels */
      new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(ph);
      function frame(ms) {
        requestAnimationFrame(frame);
        if (!vis || document.hidden) return;
        var t = ms / 1000, dt = last ? Math.min(.05, t - last) : 0; last = t;
        x.setTransform(dp * S, 0, 0, dp * S, 0, 0); x.clearRect(0, 0, C.W, C.H); x.lineCap = 'round';
        /* a very slight breeze in the curtain */
        if (C.curtain && curMask && base) {
          var R = C.curtain; off.width = R.w + 10; off.height = R.h; ox.globalCompositeOperation = 'source-over'; ox.clearRect(0, 0, off.width, R.h);
          for (var y = 0; y < R.h; y += 2) { var k = y / R.h, dx = R.amp * k * k * Math.sin(t * .55 - y * .004) * (.8 + .2 * Math.sin(t * .21)); ox.drawImage(base, R.x, R.y + y, R.w, 2, dx, y, R.w, 2); }
          ox.globalCompositeOperation = 'destination-in'; ox.drawImage(curMask, 0, 0);
          x.drawImage(off, R.x, R.y);
        }
        /* fine streaks of light drifting down the painted water */
        P.forEach(function (q) {
          if (q.x < 0) { seed(q); return; }
          q.y += q.v * 60 * dt * 1.6; q.x += Math.sin(q.w + q.y * .05) * .15;
          if (inM(q.x, q.y) < 40) { var ok = false; for (var d = 1; d <= 6; d++) { if (inM(q.x + d, q.y) > 40) { q.x += d; ok = true; break; } if (inM(q.x - d, q.y) > 40) { q.x -= d; ok = true; break; } } if (!ok) seed(q); }
        });
        x.strokeStyle = '#fff'; x.lineWidth = .5 * U;
        P.forEach(function (q) { if (q.x < 0) return; x.globalAlpha = q.a * .8; x.beginPath(); x.moveTo(q.x, q.y - q.l); x.lineTo(q.x, q.y); x.stroke(); });
        x.globalAlpha = 1;
        /* tiny splashes where each stream lands in the bowl */
        lands.forEach(function (p) { if (Math.random() < dt * 6) SD.push({ x: p[0] + (Math.random() - .5) * 4, y: p[1], vx: (Math.random() - .5) * 18, vy: -(12 + Math.random() * 22), l: 1, r: (.5 + Math.random() * .5) * U }); });
        SD = SD.filter(function (d) { d.vy += 100 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.l -= dt * 1.9; return d.l > 0; });
        SD.forEach(function (d) { x.globalAlpha = d.l * .85; x.fillStyle = '#fff'; x.beginPath(); x.arc(d.x, d.y, d.r, 0, 6.283); x.fill(); });
        x.globalAlpha = 1;
        /* the bowl water: calm ripples, a slow soft shine, rings where the water falls in */
        C.bowls.forEach(function (b, bi) {
          x.save(); x.beginPath(); x.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, 6.283); x.clip();
          var g = x.createLinearGradient(0, b.y - b.ry, 0, b.y + b.ry); g.addColorStop(0, 'rgba(214,232,236,.42)'); g.addColorStop(.5, 'rgba(236,244,244,.32)'); g.addColorStop(1, 'rgba(200,222,228,.46)');
          x.fillStyle = g; x.fillRect(b.x - b.rx, b.y - b.ry, b.rx * 2, b.ry * 2);
          x.lineWidth = .45 * U;
          for (var i = 0; i < 6; i++) { var yy = b.y - b.ry + 1 + i * (b.ry * 2 - 2) / 5; x.strokeStyle = 'rgba(255,255,255,' + (.24 + .16 * Math.sin(t * 1.3 + i)) + ')'; x.beginPath();
            for (var xx = b.x - b.rx; xx <= b.x + b.rx; xx += 5) { var w = (Math.sin(xx * .04 + t * 1.1 + i * 1.7) * .55 + Math.sin(xx * .1 - t * .8 + i) * .3) * U; if (xx === b.x - b.rx) x.moveTo(xx, yy + w); else x.lineTo(xx, yy + w); } x.stroke(); }
          var sx = b.x - b.rx + ((t * 18 * U) % (b.rx * 2 + 60 * U)) - 30 * U, sg = x.createRadialGradient(sx, b.y - U, 0, sx, b.y - U, 22 * U);
          sg.addColorStop(0, 'rgba(255,255,250,.5)'); sg.addColorStop(1, 'rgba(255,255,250,0)'); x.fillStyle = sg; x.fillRect(sx - 22 * U, b.y - b.ry, 44 * U, b.ry * 2);
          lands.forEach(function (p, i) { if (Math.abs(p[1] - b.y) > b.ry * 2) return;
            for (var k = 0; k < 2; k++) { var r = (t * .55 + i * .31 + k * .5) % 1, R2 = (1.5 + r * 16) * U; x.strokeStyle = 'rgba(255,255,255,' + (.55 * (1 - r)) + ')'; x.lineWidth = .5 * U; x.beginPath(); x.ellipse(p[0], b.y - .5 * U, R2, R2 * .26, 0, 0, 6.283); x.stroke(); } });
          x.restore();
        });
      }
      requestAnimationFrame(frame);
    });
  }
  function init() { Object.keys(CARDS).forEach(function (id) { if (document.getElementById(id)) start(id); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
