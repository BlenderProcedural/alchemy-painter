// Alchemy Painter, product page.
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, SHELF = window.SHELF || [], REL = window.ALCHEMY_RELEASE || {};
  function el(tag, attrs, text) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function seen(node, cb, margin) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { cb(es[es.length - 1].isIntersecting); }, { rootMargin: margin || '0px' }).observe(node);
  }
  all('[data-release]').forEach(function (e) { var v = REL[e.getAttribute('data-release')]; if (v) e.textContent = v; });

  /* ---- the truck: painted by hand ---- */
  (function () {
    var cv = $('#paint'), cx = cv.getContext('2d'), hand = $('#hand'), ball = $('i', hand), W = cv.width, H = cv.height, root = $('#try');
    var M = [                                                                 // a style dresses every part, a material covers all of it
      ['style_used', 'Used'], ['truck_blue_porcelain', 'Blue Porcelain'], ['style_military', 'Military'], ['truck_polished_gold', 'Polished Gold'], ['style_abandoned', 'Abandoned'], ['truck_molten_rock', 'Molten Rock'],
      ['style_scifi', 'Sci-Fi'], ['truck_robot_armor', 'Robot Armor'], ['style_new', 'New'], ['truck_race', 'Painted Yellow'], ['truck_wool_sweater', 'Wool Sweater'], ['style_stylized', 'Stylized'], ['truck_sticker_bomb', 'Sticker Bomb'], ['style_woodstone', 'Wood and Stone'],
      ['truck_abandoned_car', 'Abandoned Car'], ['truck_watermelon', 'Watermelon'], ['truck_retro_pixels', 'Retro Pixels']
    ].map(function (m) { return { file: m[0], name: m[1], style: m[0].indexOf('style_') === 0, img: null }; });
    var sheet = SHELF[0], brush = new Image(), clay = $('#clay'), tmp = document.createElement('canvas'), tx = tmp.getContext('2d'), R = 175;
    var on = -1, hold = 0, job = null, touched = -1e9, visible = true, ready = false, lastEnd = 0, cells = {}, count = 0;
    tmp.width = tmp.height = R * 2 + 2;
    function spot(node, i) {                                                  // the ball of a material out of the picture sheet of the shelf
      var k = sheet.items.findIndex(function (x) { return x[0] === M[i].name; }), c = k % sheet.cols, r = Math.floor(k / sheet.cols);
      node.style.backgroundSize = sheet.cols * 128 + '% ' + sheet.rows * 128 + '%';
      node.style.backgroundPosition = ((c + .11) * 1.28 / (sheet.cols * 1.28 - 1) * 100) + '% ' + ((r + .02) * 1.28 / (sheet.rows * 1.28 - 1) * 100) + '%';
    }
    function load(i, cb) {
      var m = M[i];
      if (m.img && m.img.complete && m.img.naturalWidth) { cb && cb(); return; }
      if (!m.img) { m.img = new Image(); m.img.src = 'media/' + m.file + '.webp'; }
      if (cb) m.img.addEventListener('load', cb, { once: true });
    }
    function dab(img, x, y, r, a) {                                           // picture = picture * (1 - brush) + material * brush
      tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'copy'; tx.translate(R + 1, R + 1); tx.rotate(a); tx.drawImage(brush, -r, -r, r * 2, r * 2);
      cx.globalCompositeOperation = 'destination-out'; cx.drawImage(tmp, x - R - 1, y - R - 1);
      tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.drawImage(img, -(x - R - 1), -(y - R - 1), W, H);
      cx.globalCompositeOperation = 'lighter'; cx.drawImage(tmp, x - R - 1, y - R - 1); cx.globalCompositeOperation = 'source-over';
    }
    function whole(img, a) { cx.globalCompositeOperation = 'destination-out'; cx.globalAlpha = a; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter'; cx.drawImage(img, 0, 0, W, H); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
    function labels() {
      $('#on').textContent = on < 0 ? 'nothing yet' : M[on].name; $('#next').textContent = M[hold].name; ball.style.display = M[hold].style ? 'none' : ''; if (!M[hold].style) spot(ball, hold);
      M.forEach(function (m, i) { m.button.setAttribute('aria-pressed', i === on); });
    }
    function wear(i) { on = i; hold = (i + 1) % M.length; load(hold); cells = {}; count = 0; labels(); }
    function place(x, y, show) { hand.style.transform = 'translate(' + x / W * cv.clientWidth + 'px,' + y / H * cv.clientHeight + 'px)'; hand.classList.toggle('on', !!show); }
    function line(img, x0, y0, x1, y1, r) { var d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / (r * .22))), a = Math.atan2(y1 - y0, x1 - x0); for (var k = 1; k <= n; k++) dab(img, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, r, a); }
    var ROWS = 7, Y0 = 250, Y1 = 1400, X0 = 90, X1 = 1500;
    function track(u) {                                                       // strokes from side to side, a little slanted
      var t = u * ROWS, j = Math.min(Math.floor(t), ROWS - 1), f = t - j, e = f * f * (3 - 2 * f) * .4 + f * .6, y = Y0 + (Y1 - Y0) * (j + f * .35) / (ROWS - 1), dir = j % 2 ? 1 - e : e;
      return [X0 + (X1 - X0) * dir, y - (dir - .5) * 190 + Math.sin(u * 40) * 10];
    }
    function sweep(i) {
      load(i, function () {
        if (calm) { whole(M[i].img, 1); wear(i); return; }
        job = { i: i, t: performance.now(), u: 0, p: track(0) }; hold = i; labels(); kick();
      });
    }
    var raf = 0;
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick(now) {
      raf = 0;
      if (!visible) return;
      if (job) {
        var u = Math.min((now - job.t) / 1900, 1), m = M[job.i], n = 5, u0 = job.u;
        for (var k = 1; k <= n; k++) { var q = track(u0 + (u - u0) * k / n); line(m.img, job.p[0], job.p[1], q[0], q[1], R); job.p = q; }
        job.u = u; place(job.p[0], job.p[1], true);
        if (u >= 1) { if (!job.end) job.end = now; whole(m.img, .25); if (now - job.end > 260) { whole(m.img, 1); wear(job.i); job = null; lastEnd = now; place(0, 0, false); } }
      } else if (!calm && now - lastEnd > 3400 && now - touched > 7000) { sweep(hold); }
      kick();
    }
    var lastP = null;
    function at(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; }
    function user(e) {
      if (!ready || (e.pointerType !== 'mouse' && !lastP && e.type !== 'pointerdown')) return;
      var p = at(e), m = M[hold]; touched = performance.now(); if (job) { var j = job; job = null; lastEnd = touched; if (j.u > .5) wear(j.i); m = M[hold]; }
      place(p[0], p[1], true);
      if (m.img && m.img.complete && m.img.naturalWidth) {
        if (lastP) line(m.img, lastP[0], lastP[1], p[0], p[1], 120); else dab(m.img, p[0], p[1], 120, 0);
        if (p[1] > 260 && p[1] < 1000 && p[0] > 260 && p[0] < 1320) { var c = Math.floor(p[0] / 130) + ':' + Math.floor(p[1] / 130); if (!cells[c]) { cells[c] = 1; count++; } }
        if (count > 26) { whole(m.img, .6); wear(hold); }
      }
      lastP = p;
    }
    cv.addEventListener('pointerenter', user); cv.addEventListener('pointermove', user); cv.addEventListener('pointerdown', user);
    cv.addEventListener('pointerleave', function () { lastP = null; if (!job) hand.classList.remove('on'); }); cv.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { lastP = null; hand.classList.remove('on'); } });
    M.forEach(function (m, i) {
      var li = el('li'), b = m.button = el('button', { type: 'button', 'aria-pressed': 'false' }); if (m.style) b.textContent = m.name; else { b.title = m.name; b.setAttribute('aria-label', m.name); spot(b, i); }
      b.addEventListener('click', function () { touched = performance.now(); sweep(i); }); li.appendChild(b); $(m.style ? '#styles' : '#swatches').appendChild(li);
    });
    ['New', 'Used', 'Abandoned', 'Military', 'Sci-Fi', 'Stylized', 'Wood and Stone'].forEach(function (n) { $('#styles').appendChild(M.filter(function (m) { return m.style && m.name === n; })[0].button.parentNode); });
    function start() {
      if (ready || !brush.complete || !brush.naturalWidth || !clay.complete || !clay.naturalWidth) return;
      ready = true; cx.drawImage(clay, 0, 0, W, H); clay.style.visibility = 'hidden'; labels();
      if (calm) load(0, function () { for (var y = 200; y < 1500; y += 60) line(M[0].img, -100, y, 900 - (y - 200) * .35, y, R); on = 0; hold = 1; load(1); labels(); });
      else { lastEnd = performance.now() - 2600; load(0); kick(); }
    }
    brush.onload = start; clay.addEventListener('load', start); brush.src = 'media/brush.webp'; start();
    seen($('.stage', root), function (v) { visible = v; if (v && ready) { lastEnd = Math.max(lastEnd, performance.now() - 2600); if (job) job.t = performance.now() - job.u * 1900; if (!calm) kick(); } });
    window.__cover = { sweep: sweep, set: function (i) { load(i, function () { job = null; touched = 1e12; whole(M[i].img, 1); wear(i); place(0, 0, false); }); } };
  })();

  /* ---- before and after: drag the line, or use the arrow keys ---- */
  (function () {
    var box = $('#compare'), r = $('input', box), held = false, done = false;
    function set(v) { v = Math.max(0, Math.min(100, v)); box.style.setProperty('--x', v + '%'); r.value = v; }
    function at(e) { var b = box.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); }
    box.addEventListener('pointerdown', function (e) { held = done = true; at(e); try { box.setPointerCapture(e.pointerId); } catch (err) { /* old browser: moves still arrive */ } });
    box.addEventListener('pointermove', function (e) { if (held) at(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { box.addEventListener(n, function () { held = false; }); });
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });
    r.addEventListener('input', function () { done = true; set(+r.value); });
    if (calm) return;
    set(86);
    seen(box, function (v) {                                                  // the line moves once by itself, so that it is seen as a line to move
      if (!v || done) return;
      done = true; var t0 = performance.now();
      (function step(now) { if (held) return; var u = Math.min(Math.max(now - t0, 0) / 1500, 1), e = 1 - Math.pow(1 - u, 3); set(86 - 41 * e); if (u < 1) requestAnimationFrame(step); })(t0);
    }, '-180px 0px');
    window.__compare = function (v) { done = true; set(v); };
  })();

  /* ---- the project, step by step: the pictures lie on each other, a click brings one up ---- */
  (function () {
    var box = $('#stack'), pics = all('img', box), rows = all('#steps button'), cur = -1, vis = false, timer = 0, held = false;
    function show(i) { cur = i; pics.forEach(function (m, k) { m.style.opacity = k <= i ? 1 : 0; }); rows.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); }
    function next() { clearTimeout(timer); if (!vis || held || calm) return; timer = setTimeout(function () { show((cur + 1) % pics.length); next(); }, cur === pics.length - 1 ? 4200 : 2100); }
    rows.forEach(function (b, i) { b.addEventListener('click', function () { held = true; clearTimeout(timer); show(i); }); });
    show(calm ? pics.length - 1 : 0); seen(box, function (v) { vis = v; if (v) next(); else clearTimeout(timer); }, '-80px 0px');
    window.__step = function (i) { held = true; clearTimeout(timer); show(i); };
  })();

  /* ---- the shelf ---- */
  (function () {
    var tabs = $('#tabs'), sheet = $('#sheet'), what = $('#what'), cats = $('#cats'), dim = $('#dim'), ring = $('#ring'), cur = 0, near = false;
    function shade(c) {
      var s = SHELF[cur], W = s.cols, H = s.rows, d = '';
      if (c < 0) { dim.innerHTML = ''; return; }
      d = 'M0 0H' + W + 'V' + H + 'H0Z'; s.items.forEach(function (x, i) { if (x[1] === c) d += 'M' + i % W + ' ' + Math.floor(i / W) + 'v1h1v-1Z'; });
      dim.setAttribute('viewBox', '0 0 ' + W + ' ' + H); dim.setAttribute('preserveAspectRatio', 'none'); dim.innerHTML = '<path fill-rule="evenodd" fill="#101214" fill-opacity=".86" d="' + d + '"/>';
    }
    function open(i) {
      cur = i; var s = SHELF[i]; all('button', tabs).forEach(function (b, k) { b.setAttribute('aria-selected', k === i); }); $('#about').textContent = s.text; what.textContent = ''; ring.style.opacity = 0;
      sheet.style.aspectRatio = s.cols + ' / ' + s.rows; if (near) sheet.style.backgroundImage = 'url(media/shelf_' + s.id + '.webp)'; cats.textContent = ''; shade(-1);
      if (s.cats.length > 1) s.cats.forEach(function (c, k) { var b = el('button', { type: 'button', 'aria-pressed': 'false' }, c); b.addEventListener('click', function () { var was = b.getAttribute('aria-pressed') === 'true'; all('button', cats).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', !was); shade(was ? -1 : k); }); cats.appendChild(b); });
    }
    SHELF.forEach(function (s, i) { var b = el('button', { type: 'button', role: 'tab' }, s.title + ' ' + s.items.length); b.addEventListener('click', function () { open(i); }); tabs.appendChild(b); });
    function point(e) {
      var s = SHELF[cur], b = sheet.getBoundingClientRect(), c = Math.floor((e.clientX - b.left) / b.width * s.cols), r = Math.floor((e.clientY - b.top) / b.height * s.rows), it = s.items[r * s.cols + c];
      if (!it || c < 0 || c >= s.cols) { ring.style.opacity = 0; what.textContent = ''; return; }
      what.textContent = it[0]; ring.style.opacity = 1; ring.style.left = c / s.cols * 100 + '%'; ring.style.top = r / s.rows * 100 + '%'; ring.style.width = 100 / s.cols + '%'; ring.style.height = 100 / s.rows + '%';
      var t = tip; t.textContent = it[0]; t.style.left = (c + .5) / s.cols * 100 + '%'; t.style.top = r / s.rows * 100 + '%'; t.style.transform = 'translate(' + (c < 2 ? '-20%' : c > s.cols - 3 ? '-80%' : '-50%') + ',' + (r === 0 ? '66px' : '-112%') + ')'; t.style.opacity = 1;
    }
    var tip = el('div', { 'aria-hidden': 'true', 'class': 'tip' }); sheet.appendChild(tip);
    sheet.addEventListener('pointermove', point); sheet.addEventListener('pointerdown', point); sheet.addEventListener('pointerleave', function () { ring.style.opacity = 0; tip.style.opacity = 0; what.textContent = ''; });
    if (SHELF.length) open(0);
    seen($('#shelf'), function (v) { if (v && !near) { near = true; open(cur); } }, '700px 0px');
    window.__shelf = open;
  })();

  /* ---- the recordings ---- */
  (function () {
    var C = [
      ['dress', 'Dress the Model', 'It knows the parts, you press one button'], ['controls', 'Smart Controls', 'Color, wear and dirt, right over the view'],
      ['faces', 'Mask from Faces', 'Click the hood, only the hood turns white'], ['masks', 'Smart masks', 'Mud climbs up from the wheels'],
      ['decals', 'Decals', 'A number, a sign, the name on the tail'], ['weld', 'One stroke', 'A weld with color, metal and height'],
      ['weather', 'Weather', 'A shower over the whole truck, as a paint layer'], ['colors', 'New Colors', 'Another look with every click'],
      ['stamps', 'Stamps', 'Hatches and vents without a polygon'], ['words', 'Names and badges', 'Decals that lie on the hull like paint'],
      ['path', 'Paint along a curve', 'Move a point, the light strip follows'], ['nodes', 'Textures from nodes', 'Move the seams of the hull plates'],
      ['photo', 'Material from a photo', 'A picture of planks becomes the truck bed'], ['yours', 'Save your own', 'Your material joins the shelf'],
      ['filters', 'Filters', 'Hand-painted, then inked'], ['export', 'Export', 'Choose the engine, press one button']
    ];
    var v = $('#ui'), ol = $('#clips'), rows = [], cur = 0, vis = false, set = false;
    C.forEach(function (c, i) { var li = el('li'), b = el('button', { type: 'button', 'aria-pressed': 'false' }), bar = el('i'); b.appendChild(bar); b.appendChild(document.createTextNode(c[1])); b.appendChild(el('span', {}, c[2])); b.addEventListener('click', function () { go(i, true); }); li.appendChild(b); ol.appendChild(li); rows.push([b, bar]); });
    function play() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function go(i, force) { cur = i; set = true; rows.forEach(function (r, k) { r[0].setAttribute('aria-pressed', k === i); r[1].style.width = 0; }); v.poster = 'media/ui_' + C[i][0] + '.webp'; v.src = 'media/ui_' + C[i][0] + '.mp4'; v.controls = calm; if (force || !calm) play(); }
    v.addEventListener('timeupdate', function () { if (v.duration) rows[cur][1].style.width = v.currentTime / v.duration * 100 + '%'; }); v.addEventListener('ended', function () { if (!calm) go((cur + 1) % C.length); });
    rows[0][0].setAttribute('aria-pressed', 'true');
    seen(v, function (s) { vis = s; if (calm) return; if (s) { if (set) play(); else go(0); } else v.pause(); }, '-60px 0px');
  })();

  /* ---- film and tutorial: YouTube as soon as release.js has the numbers, until then the files in media/ ---- */
  (function () {
    var CH = [[0, 'Introduction'], [33, 'Installation and workspace'], [64, 'Your first material'], [140, 'Layers and masks'], [203, 'Decals and stamps'], [247, 'Painting by hand'], [294, 'Physics brushes'], [341, 'The spaceship'], [435, 'Your own materials'], [500, 'Five useful features'], [549, 'Export and render']];
    var names = { film: 'Alchemy Painter, the film', tutorial: 'Alchemy Painter, the tutorial' };
    function start(box, t) {
      var k = box.getAttribute('data-film'), id = REL[k], v = $('video', box);
      if (id) { box.textContent = ''; box.appendChild(el('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?rel=0&autoplay=1&start=' + Math.floor(t || 0), title: names[k], allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share', allowfullscreen: '' })); return; }
      if (!v) { box.textContent = ''; v = el('video', { src: 'media/' + k + '.mp4', controls: '', playsinline: '', 'aria-label': names[k] }); if (k === 'tutorial') { var tr = el('track', { kind: 'subtitles', srclang: 'en', label: 'English', src: 'media/tutorial.vtt' }); v.appendChild(tr); } box.appendChild(v); }
      if (t != null) { if (v.readyState) v.currentTime = t; else v.addEventListener('loadedmetadata', function () { v.currentTime = t; }, { once: true }); }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    all('[data-film]').forEach(function (b) { $('button', b).addEventListener('click', function () { start(b); }); });
    var ol = $('#chapters'), box = $('[data-film="tutorial"]');
    CH.forEach(function (c) { var li = el('li'), b = el('button', { type: 'button' }); b.appendChild(el('b', {}, Math.floor(c[0] / 60) + ':' + ('0' + c[0] % 60).slice(-2))); b.appendChild(document.createTextNode(c[1])); b.addEventListener('click', function () { all('button', ol).forEach(function (o) { o.classList.remove('now'); }); b.classList.add('now'); start(box, c[0]); }); li.appendChild(b); ol.appendChild(li); });
  })();

  /* ---- scenes that move: each plays once when it comes into view, and again on the next visit ---- */
  if (!calm) all('video[data-scene]').forEach(function (v) {
    var here = false, late = 0;
    function begin() { if (!v.getAttribute('src')) v.setAttribute('src', v.getAttribute('data-scene')); try { v.currentTime = 0; } catch (err) { /* nothing is loaded yet */ } var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    v.addEventListener('playing', function () { if (here) v.parentNode.classList.add('live'); });
    seen(v, function (s) {
      if (s === here) return;
      here = s; clearTimeout(late);
      if (s) late = setTimeout(begin, 350); else { v.pause(); v.parentNode.classList.remove('live'); }
    }, '-12% 0px');
  });

  /* ---- silent loops: they load near the screen and play only on it ---- */
  if (!calm) all('video[data-src]').forEach(function (v) { seen(v, function (s) { if (s) { if (!v.getAttribute('src')) v.setAttribute('src', v.getAttribute('data-src')); var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (v.getAttribute('src')) v.pause(); }, '300px 0px'); });

  /* ---- inside the store's frame ---- */
  if (window.self !== window.top) {
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a'); if (a && (a.getAttribute('href') || '').charAt(0) !== '#') { a.target = '_blank'; a.rel = 'noopener'; } });
    var post = function () { try { parent.postMessage({ type: 'alchemy-painter-height', height: document.documentElement.scrollHeight }, '*'); } catch (err) { /* the frame keeps its size */ } };
    window.addEventListener('load', post); if (window.ResizeObserver) new ResizeObserver(post).observe(document.body);
  }
})();
