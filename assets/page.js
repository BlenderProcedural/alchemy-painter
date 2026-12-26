// What moves on the page besides the loops: the project step by step, the three words, the window recordings, the tutorial.
(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function all(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  var v = 'v=' + ($('script[src*="page.js"]').src.split('v=')[1] || '1');
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var R = window.ALCHEMY_RELEASE || {};
  all('[data-release]').forEach(function (e) { var x = R[e.getAttribute('data-release')]; if (x) e.textContent = x; });
  function watch(node, cb, o) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (e) { cb(e[e.length - 1].isIntersecting); }, o || {}).observe(node);
  }

  // the tutorial is a YouTube player: a chapter moves it there, and the chapter it plays is underlined
  var box = $('#lesson'), rows = all('#lessons button'), now = $('#lessonname'), home = 'https://www.youtube-nocookie.com', heard = false;
  // in the store's frame a player may not start by itself before the visitor has pressed play in it: there the chapter is opened as the player's address
  var framed = window.self !== window.top, played = false, id = $('#lessons').getAttribute('data-c');
  function tell(m) { box.contentWindow.postMessage(JSON.stringify(m), home); }
  function mark(t) {
    var hit = null;
    rows.forEach(function (r) { if (+r.getAttribute('data-s') <= t + .5) hit = r; });
    rows.forEach(function (r) { if (r === hit) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
    if (hit) now.textContent = hit.firstChild.textContent.trim();
  }
  box.addEventListener('load', function () { heard = false; tell({ event: 'listening', id: 'lesson', channel: 'widget' }); });
  window.addEventListener('message', function (e) {
    if (e.source !== box.contentWindow || e.origin !== home) return;
    heard = true;
    var m; try { m = JSON.parse(e.data); } catch (err) { return; }
    var i = m && m.info;
    if (!i) return;
    if (i.playerState === 1) played = true;
    if (i.currentTime > 0) mark(i.currentTime);
  });
  rows.forEach(function (r) {
    r.addEventListener('click', function () {
      var t = +r.getAttribute('data-s');
      if (heard && (played || !framed)) tell({ event: 'command', func: 'loadVideoById', args: [{ videoId: id, startSeconds: t }] });
      else box.src = home + '/embed/' + id + '?rel=0&enablejsapi=1' + (framed ? '' : '&autoplay=1') + '&start=' + t;
      mark(t);
    });
  });

  // one project, step by step: the pictures lie on each other, a word above brings one up; until somebody clicks they follow each other
  (function () {
    var T = $('#table'), pics = all('#steps img'), tabs = all('.pick button', T), read = all('.read p', T), h = $('h2', T), cur = -1, seen = false, held = false, timer = 0;
    function show(i) {
      cur = i;
      pics.forEach(function (m, k) { m.style.opacity = k <= i ? 1 : 0; });
      tabs.forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      h.textContent = tabs[i].getAttribute('data-h'); read[0].textContent = tabs[i].getAttribute('data-a'); read[1].textContent = tabs[i].getAttribute('data-b');
    }
    function next() {
      clearTimeout(timer);
      if (seen && !held && !still) timer = setTimeout(function () { show((cur + 1) % pics.length); next(); }, cur === pics.length - 1 ? 5200 : 3000);
    }
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { held = true; clearTimeout(timer); show(i); }); });
    show(still ? pics.length - 1 : 0);
    watch($('#steps'), function (s) { seen = s; next(); }, { threshold: .4 });
    window.__step = function (i) { held = true; clearTimeout(timer); show(i); };
  })();

  // drop, layer, paint: the words follow the loop, a third of it each
  var M = $('#make'), words = all('#words > div');
  if (still) $('.make').classList.add('still');
  else M.addEventListener('timeupdate', function () {
    if (!M.duration) return;
    var d = M.duration / 3, k = Math.min(2, Math.floor(M.currentTime / d));
    words.forEach(function (s, i) {
      s.classList.toggle('is', i === k);
      $('i', s).style.setProperty('--p', i < k ? 1 : i > k ? 0 : Math.min(1, M.currentTime / d - k));
    });
  });

  // the window recordings play one after the other while they are on the screen
  var U = $('#ui'), L = all('#uilist button'), about = $('#uiabout'), cur = -1, seen = false;
  function play() { var p = U.play(); if (p && p.catch) p.catch(function () { /* the poster stays */ }); }
  function show(i, go) {
    if (cur >= 0) { L[cur].removeAttribute('aria-current'); L[cur].style.setProperty('--p', 0); }
    cur = i;
    var k = L[i].getAttribute('data-k');
    L[i].setAttribute('aria-current', 'true');
    about.textContent = L[i].getAttribute('data-t');
    U.poster = 'media/ui_' + k + '.webp?' + v;
    if (go) { U.src = 'media/ui_' + k + '.mp4?' + v; play(); }
  }
  L.forEach(function (b, i) { b.addEventListener('click', function () { show(i, true); }); });
  U.addEventListener('ended', function () { if (!still) show((cur + 1) % L.length, seen); });
  U.addEventListener('timeupdate', function () { if (U.duration) L[cur].style.setProperty('--p', U.currentTime / U.duration); });
  show(0, false);
  if (!still) watch(U, function (s) {
    seen = s;
    if (!seen) U.pause();
    else if (!U.getAttribute('src')) show(cur, true);
    else play();
  }, { threshold: .35 });
})();
