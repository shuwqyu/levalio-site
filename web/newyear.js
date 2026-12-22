/* Levalio — New Year scene (until 2027-01-07).
 * - White snowfall over the whole page. Flakes live "in the page": when you
 *   scroll, they move with the content (with a little depth parallax) and keep
 *   falling, so there is snow everywhere without it sticking to the screen.
 * - Hero: twinkling lights in brand colours, a swinging countdown tag
 *   ("Yeni yıla 10 gün" → "Mutlu yıllar 2027", tap: snow on/off + a flake
 *   burst), Santa hats on the fruit mascots, snow drifts with a Levalio snowman,
 *   a snow cap on the green ticker, a seasonal badge line.
 * - Footer: hats on the hopping fruit row.
 * - Midnight (or first visit on 1 January): a short brand-coloured confetti.
 * One viewport-sized canvas, pre-rendered sprites (smooth on phones), drawn
 * outside the React tree after hydration; respects prefers-reduced-motion;
 * stops by itself on 8 January 2027. */
(function () {
  "use strict";
  var END = new Date(2027, 0, 8, 0, 0, 0);
  var NY = new Date(2027, 0, 1, 0, 0, 0);
  var now = new Date();
  if (now >= END || now < new Date(2026, 11, 1)) return;

  var KEY = "levalio.snow", CONF_KEY = "levalio.ny2027.confetti";
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  var snowOn = lsGet(KEY) !== "off";
  var BRAND = ["#2CC069", "#FFC93C", "#F07A5A", "#6FB7E9"];

  function start() {
    var hero = document.querySelector(".cl-hero");
    if (!hero) return;
    var DPR = Math.min(window.devicePixelRatio || 1, 2);

    var css =
      ".cny-snow{position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:45}" +
      ".cny-cap{position:absolute;pointer-events:none;z-index:4}" +
      ".cny-cap svg{position:absolute;left:0;top:-12px;width:100%;height:34px;overflow:visible;filter:drop-shadow(0 2px 2px rgba(15,74,53,.18))}" +
      ".cny-tag{position:absolute;z-index:46;display:inline-flex;align-items:center;gap:6px;padding:7px 11px 7px 8px;border-radius:10px;" +
      "border:1px solid rgba(17,17,17,.07);background:#fff;box-shadow:0 10px 22px -12px rgba(15,74,53,.45);cursor:pointer;" +
      "font:700 12px/1 -apple-system,BlinkMacSystemFont,'SF Pro Text',Inter,system-ui,sans-serif;letter-spacing:-.01em;color:#1B2420;white-space:nowrap;" +
      "transform-origin:50% -10px;opacity:0;transition:opacity .6s ease}" +
      ".cny-tag::before{content:'';position:absolute;left:50%;top:-11px;width:1.2px;height:11px;background:rgba(27,36,32,.45);transform:translateX(-50%)}" +
      ".cny-tag.cny-in{opacity:1}" +
      ".cny-tag.cny-swing{animation:cny-swing 4.6s ease-in-out infinite}" +
      "@keyframes cny-swing{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}" +
      ".cny-tag:focus-visible{outline:2px solid #2CC069;outline-offset:3px}" +
      ".cny-tag b{color:#1E9E57;font-weight:800}" +
      ".cny-ico{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#E8F7EF;color:#1E9E57;transition:background .2s,color .2s}" +
      ".cny-tag[aria-pressed=false] .cny-ico{background:#F1F1F3;color:#A0A5AA}" +
      ".cny-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}" +
      "@media (max-width:640px){.cny-tag{font-size:11px;padding:6px 9px 6px 6px;gap:5px}.cny-ico{width:16px;height:16px}}" +
      "@media print{.cny-snow,.cny-cap,.cny-tag,.cny-fx{display:none}}";
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var badge = hero.querySelector(".cl-badge");
    if (badge) {
      var tn = badge.lastChild;
      if (tn && tn.nodeType === 3 && /iPhone/.test(tn.nodeValue)) tn.nodeValue = "2027'ye hafif başla";
    }

    // ---------- helpers ----------
    function docRect(el) {
      var r = el.getBoundingClientRect();
      return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
    }
    function sprite(w, h, draw) {
      var c = document.createElement("canvas");
      c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR);
      var x = c.getContext("2d");
      x.setTransform(DPR, 0, 0, DPR, 0, 0);
      draw(x);
      return { c: c, w: w, h: h };
    }
    function hexA(hex, a) {
      var n = parseInt(hex.slice(1), 16);
      return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
    }

    // ---------- sprites (made once) ----------
    var DOT_R = [2.2, 2.9, 3.6, 4.4, 5.4];
    var dotSprites = DOT_R.map(function (r) {
      var s = r * 2 + 8;
      return sprite(s, s, function (x) {
        x.shadowColor = "rgba(40,70,90,0.5)"; x.shadowBlur = 3.5; x.shadowOffsetY = 0.8;
        x.fillStyle = "#FFFFFF";
        x.beginPath(); x.arc(s / 2, s / 2, r, 0, 6.283); x.fill();
      });
    });
    var starSprites = [4.2, 5.4, 6.8].map(function (L) {
      var s = L * 2 + 8;
      return sprite(s, s, function (x) {
        x.shadowColor = "rgba(40,70,90,0.55)"; x.shadowBlur = 3; x.shadowOffsetY = 0.6;
        x.strokeStyle = "#FFFFFF"; x.lineWidth = 2; x.lineCap = "round";
        x.translate(s / 2, s / 2);
        x.beginPath();
        for (var i = 0; i < 3; i++) {
          var an = (i * Math.PI) / 3;
          x.moveTo(-Math.cos(an) * L, -Math.sin(an) * L);
          x.lineTo(Math.cos(an) * L, Math.sin(an) * L);
        }
        x.stroke();
        x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(0, 0, 1.3, 0, 6.283); x.fill();
      });
    });
    var bulbR = 4.4;
    var glowSprites = {}, bulbSprites = {};
    BRAND.forEach(function (c) {
      var g = bulbR * 4.4 * 2;
      glowSprites[c] = sprite(g, g, function (x) {
        var gr = x.createRadialGradient(g / 2, g / 2, 0, g / 2, g / 2, g / 2);
        gr.addColorStop(0, hexA(c, 0.5)); gr.addColorStop(1, hexA(c, 0));
        x.fillStyle = gr; x.fillRect(0, 0, g, g);
      });
      bulbSprites[c] = sprite(bulbR * 2.4, bulbR * 3.8, function (x) {
        var cx = bulbR * 1.2;
        x.fillStyle = "#2B3430"; x.fillRect(cx - bulbR * 0.55, 0, bulbR * 1.1, bulbR * 0.9);
        x.fillStyle = c; x.beginPath(); x.ellipse(cx, bulbR * 2.0, bulbR * 0.95, bulbR * 1.3, 0, 0, 6.283); x.fill();
        x.fillStyle = "rgba(255,255,255,0.75)"; x.beginPath(); x.ellipse(cx - bulbR * 0.32, bulbR * 1.6, bulbR * 0.22, bulbR * 0.42, 0, 0, 6.283); x.fill();
      });
    });
    var HAT_W = 64;
    var hatSprite = sprite(HAT_W * 1.5, HAT_W * 1.3, function (x) {
      var w = HAT_W, bw = w, bh = w * 0.24;
      x.translate(w * 0.62, w * 1.05);
      var g = x.createLinearGradient(-bw * 0.4, 0, bw * 0.4, -w);
      g.addColorStop(0, "#E2483D"); g.addColorStop(1, "#F26A5B");
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(-bw * 0.43, -bh * 0.35);
      x.bezierCurveTo(-bw * 0.36, -w * 0.62, bw * 0.05, -w * 0.98, bw * 0.46, -w * 0.62);
      x.bezierCurveTo(bw * 0.2, -w * 0.62, bw * 0.38, -w * 0.25, bw * 0.43, -bh * 0.35);
      x.closePath(); x.fill();
      x.fillStyle = "#FFFFFF"; x.strokeStyle = "rgba(27,36,32,0.08)"; x.lineWidth = 1;
      var rr = bh / 2;
      x.beginPath();
      x.moveTo(-bw / 2 + rr, -bh / 2); x.lineTo(bw / 2 - rr, -bh / 2);
      x.arc(bw / 2 - rr, 0, rr, -1.5708, 1.5708);
      x.lineTo(-bw / 2 + rr, bh / 2);
      x.arc(-bw / 2 + rr, 0, rr, 1.5708, 4.7124);
      x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.arc(bw * 0.48, -w * 0.6, w * 0.12, 0, 6.283); x.fill(); x.stroke();
    });
    var HAT_OX = HAT_W * 0.62, HAT_OY = HAT_W * 1.05;

    // ---------- snow (viewport canvas, flakes in page space) ----------
    var cv = document.createElement("canvas");
    cv.className = "cny-snow";
    cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d");
    var VW = 0, VH = 0, flakes = [];
    function newFlake(randomY) {
      var depth = Math.random(), star = depth > 0.55 && Math.random() < 0.4;
      return {
        x: Math.random() * VW,
        y: randomY ? Math.random() * VH : -12 - Math.random() * 40,
        depth: depth,
        spr: star ? starSprites[Math.min(2, Math.floor(depth * 3))] : dotSprites[Math.min(4, Math.floor(depth * 5))],
        vy: 22 + depth * 38, sway: 10 + Math.random() * 20,
        phase: Math.random() * 6.28, freq: 0.3 + Math.random() * 0.5,
        a: 0.82 + depth * 0.18
      };
    }
    function sizeSnow() {
      VW = window.innerWidth; VH = window.innerHeight;
      cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var want = Math.round(Math.min(130, Math.max(40, (VW * VH) / 9500)));
      while (flakes.length < want) flakes.push(newFlake(true));
      flakes.length = want;
      flakes.forEach(function (f) { if (f.x > VW) f.x = Math.random() * VW; if (f.y > VH) f.y = Math.random() * VH; });
    }
    var lastScroll = window.scrollY;
    function onScrollMove() {
      var dy = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (!dy) return;
      var span = VH + 40;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y -= dy * (0.75 + 0.25 * f.depth);
        while (f.y < -20) { f.y += span; f.x = Math.random() * VW; }
        while (f.y > VH + 20) { f.y -= span; f.x = Math.random() * VW; }
      }
    }

    // ---------- hero decorations ----------
    var MOBILE = false, HW = 0, HH = 0;
    var swags = [], bulbs = [], wire = null, drifts = [], driftImg = null, snowman = null, smSprite = null;
    var tag = document.createElement("button");
    tag.type = "button";
    tag.className = "cny-tag";
    document.body.appendChild(tag);
    var cap = document.createElement("div");
    cap.className = "cny-cap";
    cap.setAttribute("aria-hidden", "true");
    document.body.appendChild(cap);

    var HAT_FIT = [
      [/avocado/, 0.5, 0.26, 0.46, -0.22], [/strawberry/, 0.5, 0.3, 0.52, 0.18],
      [/lemon/, 0.48, 0.32, 0.5, -0.22], [/kiwi/, 0.5, 0.24, 0.52, 0.2],
      [/apple/, 0.5, 0.3, 0.5, -0.2], [/carrot/, 0.5, 0.34, 0.46, 0.2],
      [/watermelon/, 0.5, 0.22, 0.5, -0.2]
    ];
    function hatsFor(els) {
      var out = [];
      els.forEach(function (el) {
        var src = el.getAttribute("src") || "";
        for (var i = 0; i < HAT_FIT.length; i++) if (HAT_FIT[i][0].test(src)) { out.push({ el: el, f: HAT_FIT[i] }); return; }
      });
      return out;
    }
    var hats = hatsFor([].slice.call(hero.querySelectorAll("img.cl-m")));
    var hop = document.querySelector(".cl-hop");
    if (hop) hats = hats.concat(hatsFor([].slice.call(document.querySelectorAll("img.cl-hop"))));

    function swagPoint(s, t) {
      var x = s.x0 + (s.x1 - s.x0) * t;
      var y = s.y + 4 * s.sag * t * (1 - t);
      return { x: x, y: y, ang: Math.atan((4 * s.sag * (1 - 2 * t)) / (s.x1 - s.x0)) };
    }

    function layoutHero() {
      var hr = docRect(hero);
      HW = document.documentElement.clientWidth;
      HH = Math.round(hr.y + hr.h);
      MOBILE = HW < 700;
      var nav = document.querySelector(".cl-nav");
      var navBottom = nav ? nav.getBoundingClientRect().bottom : 78;
      var y0 = Math.round(navBottom + (MOBILE ? 7 : 10));
      var n = MOBILE ? 3 : Math.max(3, Math.round(HW / 480)), sag = MOBILE ? 16 : 26;
      swags = [];
      for (var i = 0; i < n; i++) {
        var x0 = (HW / n) * i, x1 = (HW / n) * (i + 1);
        swags.push({ x0: x0, x1: x1, y: y0, sag: sag, low: { x: (x0 + x1) / 2, y: y0 + sag } });
      }
      wire = new Path2D();
      swags.forEach(function (s) { wire.moveTo(s.x0, s.y); wire.quadraticCurveTo((s.x0 + s.x1) / 2, s.y + 2 * s.sag, s.x1, s.y); });
      bulbs = [];
      var gap = MOBILE ? 30 : 44, k = 0;
      swags.forEach(function (s) {
        var cnt = Math.max(3, Math.round((s.x1 - s.x0) / gap));
        for (var j = 1; j < cnt; j++) {
          var p = swagPoint(s, j / cnt);
          bulbs.push({ x: p.x, y: p.y, ang: p.ang, c: BRAND[k % BRAND.length], ph: Math.random() * 6.28, sp: 1.1 + Math.random() * 0.9 });
          k++;
        }
      });
      placeTag();

      var band = document.querySelector(".cl-tickers .cl-ticker");
      var wrap = document.querySelector(".cl-tickers");
      var edge = null;
      if (band && wrap) {
        var wr = docRect(wrap), cs = getComputedStyle(band);
        var left = wr.x + band.offsetLeft, top = wr.y + band.offsetTop;
        cap.style.left = left + "px"; cap.style.top = top + "px";
        cap.style.width = band.offsetWidth + "px"; cap.style.height = band.offsetHeight + "px";
        cap.style.transform = cs.transform === "none" ? "" : cs.transform;
        cap.style.transformOrigin = cs.transformOrigin;
        cap.innerHTML = capSvg(band.offsetWidth);
        var m = /matrix\(([^)]+)\)/.exec(cs.transform), a = 1, b = 0;
        if (m) { var v = m[1].split(",").map(Number); a = v[0]; b = v[1]; }
        var o = cs.transformOrigin.split(" ").map(parseFloat);
        edge = { left: left, top: top, ox: o[0], oy: o[1], a: a, b: b };
      }
      function edgeY(x) {
        if (!edge) return HH;
        var xl = x - edge.left;
        return edge.top + edge.oy + edge.b * (xl - edge.ox) + edge.a * (0 - edge.oy);
      }
      var dw = MOBILE ? 130 : Math.min(300, HW * 0.2), dh = MOBILE ? 26 : 44;
      drifts = [
        { x0: -40, x1: dw, h: dh, peak: 0.36, peak2: 0.7 },
        { x0: HW - dw * 1.1, x1: HW + 40, h: dh * 1.15, peak: 0.62, peak2: 0.3 }
      ];
      drifts.forEach(function (d) { d.base0 = edgeY(d.x0) + 2; d.base1 = edgeY(d.x1) + 2; });
      renderDrifts();

      var copy = hero.querySelector(".cl-hero__copy");
      var copyLeft = copy ? docRect(copy).x : 0;
      var phone = hero.querySelector(".cl-hero__phone");
      var pr = phone ? docRect(phone) : null;
      var size = MOBILE ? 58 : 100;
      function fits(x, y) {
        if (!pr) return true;
        var l = x - size * 0.5, r = x + size * 0.5, t = y - size * 1.15;
        return r < pr.x - 8 || l > pr.x + pr.w + 8 || y < pr.y - 8 || t > pr.y + pr.h + 8;
      }
      snowman = null;
      var cands = [];
      if (MOBILE || copyLeft >= 125) cands.push([drifts[0], MOBILE ? 40 : 66]);
      cands.push([drifts[1], HW - (MOBILE ? 40 : 72)]);
      for (var ci = 0; ci < cands.length; ci++) {
        var dd = cands[ci][0], crest = Math.min(dd.base0, dd.base1) - dd.h, yy = crest + dd.h * 0.2;
        if (fits(cands[ci][1], yy)) { snowman = { x: cands[ci][1], y: yy, s: size }; break; }
      }
      if (snowman) smSprite = snowmanSprite(snowman.s);
    }

    function capSvg(w) {
      var p = "M0 12", x = 0, i = 0;
      while (x < w) {
        var bw = 26 + ((i * 37) % 23), bh = 4 + ((i * 53) % 6);
        p += " Q" + (x + bw / 2) + " " + (12 - bh * 2) + " " + (x + bw) + " 12";
        x += bw; i++;
      }
      p += " L" + w + " 19";
      x = w; i = 0;
      while (x > 0) {
        var dw = 30 + ((i * 41) % 40), drip = i % 3 === 1 ? 7 + ((i * 29) % 8) : 0;
        if (drip) {
          var cx = x - dw / 2;
          p += " L" + (cx + 5) + " 19 Q" + (cx + 5) + " " + (19 + drip) + " " + cx + " " + (19 + drip) +
               " Q" + (cx - 5) + " " + (19 + drip) + " " + (cx - 5) + " 19";
        }
        p += " Q" + (x - dw * 0.75) + " " + (21 + (i % 2) * 2) + " " + (x - dw) + " 19";
        x -= dw; i++;
      }
      return '<svg viewBox="0 0 ' + w + ' 34" preserveAspectRatio="none"><path d="' + p + ' Z" fill="#FFFFFF"/></svg>';
    }

    function driftPath(x, d, close) {
      var N = 48, w = d.x1 - d.x0;
      for (var i = 0; i <= N; i++) {
        var t = i / N, px = d.x0 + w * t, base = d.base0 + (d.base1 - d.base0) * t;
        var env = Math.pow(Math.sin(Math.PI * t), 0.6);
        var bump = Math.exp(-Math.pow((t - d.peak) / 0.26, 2)) + 0.45 * Math.exp(-Math.pow((t - d.peak2) / 0.16, 2));
        var py = base - d.h * env * Math.min(1, bump);
        if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
      }
      if (close) { x.lineTo(d.x1, d.base1 + 3); x.lineTo(d.x0, d.base0 + 3); x.closePath(); }
    }
    function renderDrifts() {
      var top = Infinity, bot = -Infinity;
      drifts.forEach(function (d) { top = Math.min(top, Math.min(d.base0, d.base1) - d.h - 16); bot = Math.max(bot, Math.max(d.base0, d.base1) + 6); });
      var oy = Math.floor(top);
      driftImg = sprite(HW, Math.ceil(bot - oy), function (x) {
        x.translate(0, -oy);
        drifts.forEach(function (d) {
          var t = Math.min(d.base0, d.base1) - d.h;
          var g = x.createLinearGradient(0, t, 0, Math.max(d.base0, d.base1));
          g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.55, "#F3F8FB"); g.addColorStop(1, "#FFFFFF");
          x.fillStyle = g;
          x.save();
          x.shadowColor = "rgba(15,74,53,0.12)"; x.shadowBlur = 10; x.shadowOffsetY = -1;
          x.beginPath(); driftPath(x, d, true); x.fill();
          x.restore();
          x.strokeStyle = "rgba(120,160,185,0.38)"; x.lineWidth = 1.4;
          x.beginPath(); driftPath(x, d, false); x.stroke();
        });
      });
      driftImg.oy = oy;
    }

    function snowmanSprite(s) {
      // Body without the waving arm; origin at the bottom centre (s, s*1.3).
      var rb = s * 0.28, rh = s * 0.215, W = s * 2, H = s * 1.4;
      var sp = sprite(W, H, function (x) {
        x.translate(W / 2, H - 2);
        var by = -rb, hy = -rb * 2 - rh * 0.78;
        function ball(cy, r) {
          var g = x.createRadialGradient(-r * 0.35, cy - r * 0.4, r * 0.15, 0, cy, r);
          g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#DCE8EF");
          x.fillStyle = g; x.beginPath(); x.arc(0, cy, r, 0, 6.283); x.fill();
          x.strokeStyle = "rgba(27,36,32,0.10)"; x.lineWidth = 1; x.stroke();
        }
        x.strokeStyle = "#7A5A44"; x.lineWidth = Math.max(1.4, s * 0.03); x.lineCap = "round";
        x.beginPath(); x.moveTo(-rb * 0.8, by - rb * 0.35); x.lineTo(-rb * 1.55, by - rb * 0.95);
        x.moveTo(-rb * 1.3, by - rb * 0.78); x.lineTo(-rb * 1.45, by - rb * 0.55); x.stroke();
        ball(by, rb); ball(hy, rh);
        x.fillStyle = "#2B3430";
        [0.35, 0.0].forEach(function (k) { x.beginPath(); x.arc(0, by - rb * k, s * 0.022, 0, 6.283); x.fill(); });
        x.fillStyle = "#2CC069";
        var sy = hy + rh * 0.78;
        x.beginPath(); x.ellipse(0, sy, rh * 1.02, rh * 0.26, 0, 0, 6.283); x.fill();
        x.beginPath(); x.moveTo(rh * 0.25, sy); x.lineTo(rh * 0.62, sy + rh * 0.95); x.lineTo(rh * 0.25, sy + rh * 1.0); x.lineTo(rh * 0.05, sy + rh * 0.1); x.closePath(); x.fill();
        x.fillStyle = "#1E9E57"; x.fillRect(rh * 0.3, sy + rh * 0.55, rh * 0.3, rh * 0.08);
        x.fillStyle = "#1B2420";
        x.beginPath(); x.arc(-rh * 0.36, hy - rh * 0.1, s * 0.022, 0, 6.283); x.arc(rh * 0.3, hy - rh * 0.1, s * 0.022, 0, 6.283); x.fill();
        x.fillStyle = "rgba(240,122,90,0.45)";
        x.beginPath(); x.arc(-rh * 0.55, hy + rh * 0.18, s * 0.03, 0, 6.283); x.arc(rh * 0.5, hy + rh * 0.18, s * 0.03, 0, 6.283); x.fill();
        x.fillStyle = "#F59A3C";
        x.beginPath(); x.moveTo(-rh * 0.02, hy + rh * 0.02); x.lineTo(rh * 0.5, hy + rh * 0.12); x.lineTo(-rh * 0.02, hy + rh * 0.2); x.closePath(); x.fill();
        x.fillStyle = "#2CC069";
        x.beginPath(); x.arc(0, hy - rh * 0.42, rh * 0.82, Math.PI, 0); x.closePath(); x.fill();
        x.fillStyle = "#1E9E57";
        x.beginPath(); x.ellipse(0, hy - rh * 0.42, rh * 0.9, rh * 0.18, 0, 0, 6.283); x.fill();
        x.fillStyle = "#FFC93C";
        x.beginPath(); x.arc(0, hy - rh * 1.28, rh * 0.22, 0, 6.283); x.fill();
      });
      sp.rb = rb;
      return sp;
    }

    function drawSnowman(time) {
      var sm = snowman, sp = smSprite, s = sm.s, rb = sp.rb;
      var wob = reduce ? 0 : Math.sin(time * 1.3) * 0.035;
      ctx.save();
      ctx.translate(sm.x, sm.y);
      ctx.rotate(wob);
      // waving arm behind the body
      var wave = reduce ? 0 : Math.sin(time * 2.2) * 0.25;
      ctx.save();
      ctx.translate(rb * 0.8, -rb - rb * 0.35);
      ctx.rotate(-0.55 + wave);
      ctx.strokeStyle = "#7A5A44"; ctx.lineWidth = Math.max(1.4, s * 0.03); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(rb * 0.85, 0); ctx.moveTo(rb * 0.55, 0); ctx.lineTo(rb * 0.78, -rb * 0.22); ctx.stroke();
      ctx.restore();
      ctx.drawImage(sp.c, -sp.w / 2, -(sp.h - 2), sp.w, sp.h);
      ctx.restore();
    }

    function drawHero(time, sy) {
      // everything below is in page coordinates; translate by the scroll
      ctx.save();
      ctx.translate(0, -sy);
      if (driftImg) ctx.drawImage(driftImg.c, 0, driftImg.oy, driftImg.w, driftImg.h);
      if (snowman) drawSnowman(time);
      if (wire) { ctx.lineWidth = 1.3; ctx.strokeStyle = "rgba(27,36,32,0.5)"; ctx.stroke(wire); }
      var R = bulbR, sc = MOBILE ? 3.6 / 4.4 : 1;
      for (var i = 0; i < bulbs.length; i++) {
        var b = bulbs[i];
        var tw = reduce ? 0.85 : 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(time * b.sp + b.ph));
        ctx.save();
        ctx.translate(b.x, b.y); ctx.rotate(b.ang); ctx.scale(sc, sc);
        var gs = glowSprites[b.c];
        ctx.globalAlpha = tw;
        ctx.drawImage(gs.c, -gs.w / 2, R * 1.9 - gs.h / 2, gs.w, gs.h);
        ctx.globalAlpha = 0.6 + 0.4 * tw;
        var bs = bulbSprites[b.c];
        ctx.drawImage(bs.c, -bs.w / 2, 0, bs.w, bs.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    function drawHats() {
      for (var i = 0; i < hats.length; i++) {
        var h = hats[i], r = h.el.getBoundingClientRect();
        if (r.width < 26 || r.bottom < -40 || r.top > VH + 40) continue;
        var w = r.width * h.f[3], k = w / HAT_W;
        ctx.save();
        ctx.translate(r.left + r.width * h.f[1], r.top + r.height * h.f[2]);
        ctx.rotate(h.f[4]);
        ctx.drawImage(hatSprite.c, -HAT_OX * k, -HAT_OY * k, hatSprite.w * k, hatSprite.h * k);
        ctx.restore();
      }
    }

    // ---------- tag ----------
    function tagText() {
      var ms = NY - new Date();
      if (ms <= 0) return { html: "Mutlu yıllar <b>2027</b>", text: "Mutlu yıllar 2027" };
      var min = Math.ceil(ms / 60000), h = Math.floor(ms / 3600000), d = Math.floor(ms / 86400000);
      var v = d >= 1 ? d + " gün" : h >= 1 ? h + " saat" : min + " dk";
      return { html: "Yeni yıla <b>" + v + "</b>", text: "Yeni yıla " + v };
    }
    var lastTagHtml = "";
    function renderTag() {
      var t = tagText();
      if (t.html !== lastTagHtml) {
        lastTagHtml = t.html;
        tag.innerHTML =
          '<span class="cny-ico" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">' +
          '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/></svg></span>' + t.html;
        placeTag();
      }
      tag.setAttribute("aria-pressed", snowOn ? "true" : "false");
      tag.setAttribute("aria-label", t.text + ". " + (snowOn ? "Kar yağışını kapat" : "Kar yağışını aç"));
      tag.title = snowOn ? "Karı kapat" : "Karı aç";
    }
    function placeTag() {
      if (!swags.length) return;
      var bRight = 0;
      if (badge) { var br = docRect(badge); bRight = br.x + br.w; }
      tag.style.left = "-9999px"; tag.style.top = "0px";
      var tw = tag.offsetWidth || 120, pick = null, best = 1e9;
      swags.forEach(function (s) {
        var lx = s.low.x;
        if (lx - tw / 2 < bRight + 10 || lx + tw / 2 > HW - 8) return;
        var dd = Math.abs(lx - HW / 2);
        if (dd < best) { best = dd; pick = s; }
      });
      if (!pick) pick = swags[swags.length - 1];
      var tx = Math.max(bRight + 12 + tw / 2, Math.min(HW - 12 - tw / 2, pick.low.x));
      var tt = Math.max(0, Math.min(1, (tx - pick.x0) / (pick.x1 - pick.x0)));
      tag.style.left = Math.round(tx - tw / 2) + "px";
      tag.style.top = Math.round(swagPoint(pick, tt).y + 10) + "px";
    }

    var bursts = [];
    tag.addEventListener("click", function () {
      snowOn = !snowOn;
      lsSet(KEY, snowOn ? "on" : "off");
      renderTag();
      if (!reduce) {
        var r = tag.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        for (var i = 0; i < 16; i++) {
          var a = (i / 16) * 6.283 + Math.random() * 0.3, sp = 60 + Math.random() * 80;
          bursts.push({ x: cx + window.scrollX, y: cy + window.scrollY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0,
            max: 0.9 + Math.random() * 0.4, spr: Math.random() < 0.5 ? starSprites[1] : dotSprites[3] });
        }
      }
      kick();
    });

    // ---------- confetti ----------
    function confetti() {
      if (reduce) return;
      lsSet(CONF_KEY, "1");
      var c = document.createElement("canvas");
      c.className = "cny-fx";
      c.setAttribute("aria-hidden", "true");
      document.body.appendChild(c);
      var x = c.getContext("2d"), W = window.innerWidth, H = window.innerHeight;
      c.width = W * DPR; c.height = H * DPR; x.setTransform(DPR, 0, 0, DPR, 0, 0);
      var ps = [];
      for (var i = 0; i < 140; i++) {
        var fromLeft = i % 2 === 0;
        ps.push({ x: fromLeft ? -10 : W + 10, y: H * (0.55 + Math.random() * 0.3),
          vx: (fromLeft ? 1 : -1) * (180 + Math.random() * 320), vy: -(380 + Math.random() * 360),
          w: 5 + Math.random() * 5, h: 8 + Math.random() * 8, c: BRAND[i % BRAND.length],
          rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 10 });
      }
      var t0 = 0, prev = 0;
      function step(t) {
        if (!t0) { t0 = t; prev = t; }
        var dt = Math.min(0.04, (t - prev) / 1000); prev = t;
        var age = (t - t0) / 1000;
        x.clearRect(0, 0, W, H);
        ps.forEach(function (p) {
          p.vy += 520 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          x.save(); x.translate(p.x, p.y); x.rotate(p.rot);
          x.globalAlpha = Math.max(0, 1 - Math.max(0, age - 2.6) / 1.2);
          x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot)));
          x.restore();
        });
        if (age < 3.9) requestAnimationFrame(step); else c.remove();
      }
      requestAnimationFrame(step);
    }
    var wasBefore = new Date() < NY;
    setInterval(function () {
      renderTag();
      if (wasBefore && new Date() >= NY) { wasBefore = false; confetti(); }
    }, 15000);
    if (!wasBefore && new Date().getDate() === 1 && new Date().getMonth() === 0 && !lsGet(CONF_KEY)) setTimeout(confetti, 900);

    // ---------- loop ----------
    var raf = 0, last = 0;
    function frame(t) {
      raf = 0;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
      last = t;
      if (reduce) dt = 0;
      var time = t / 1000, sy = window.scrollY;
      onScrollMove();
      ctx.clearRect(0, 0, VW, VH);
      if (snowOn) {
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          f.y += f.vy * dt;
          if (f.y > VH + 20) { flakes[i] = f = newFlake(false); }
          var s = f.spr, x = f.x + Math.sin(time * f.freq + f.phase) * f.sway;
          ctx.globalAlpha = f.a;
          ctx.drawImage(s.c, x - s.w / 2, f.y - s.h / 2, s.w, s.h);
        }
        ctx.globalAlpha = 1;
      }
      if (sy < HH + 40) drawHero(time, sy);
      drawHats();
      for (var j = bursts.length - 1; j >= 0; j--) {
        var p = bursts[j];
        var bdt = dt || 0.016;
        p.life += bdt;
        if (p.life >= p.max) { bursts.splice(j, 1); continue; }
        p.vy += 140 * bdt; p.x += p.vx * bdt; p.y += p.vy * bdt;
        ctx.globalAlpha = 1 - p.life / p.max;
        ctx.drawImage(p.spr.c, p.x - window.scrollX - p.spr.w / 2, p.y - sy - p.spr.h / 2, p.spr.w, p.spr.h);
      }
      ctx.globalAlpha = 1;
      if ((!reduce || bursts.length) && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function kick() {
      if (raf) return;
      last = 0;
      if (document.hidden) return;
      raf = requestAnimationFrame(frame);
    }
    document.addEventListener("visibilitychange", kick);
    if (reduce) window.addEventListener("scroll", kick, { passive: true });

    var rt = 0;
    function relayout() { clearTimeout(rt); rt = setTimeout(function () { sizeSnow(); layoutHero(); kick(); }, 150); }
    window.addEventListener("resize", relayout);
    if ("ResizeObserver" in window) new ResizeObserver(relayout).observe(hero);

    sizeSnow();
    renderTag();
    layoutHero();
    renderTag();
    requestAnimationFrame(function () {
      tag.classList.add("cny-in");
      if (!reduce) tag.classList.add("cny-swing");
    });
    kick();
  }

  function later() { setTimeout(start, 600); }
  if (document.readyState === "complete") later();
  else window.addEventListener("load", later, { once: true });
})();
