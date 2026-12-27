// Embed helpers for when the page is shown inside an iframe (e.g. a store's product description).
// Links to other pages open in a new tab instead of inside the frame; in-page anchors open the full page at their place.
// The page height is posted to the parent so a host that listens can size the frame.
(function () {
  if (window.self === window.top) return;
  document.documentElement.classList.add('framed');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.charAt(0) === '#') a.href = location.href.split(/[?#]/)[0] + h;       // the store's page cannot be scrolled from in here: the full page opens at that place
    a.target = '_blank';
    a.rel = 'noopener';
  });
  function post() {
    try { parent.postMessage({ type: 'alchemy-painter-height', height: document.documentElement.scrollHeight }, '*'); } catch (err) { /* ignore */ }
  }
  window.addEventListener('load', post);
  if (window.ResizeObserver) new ResizeObserver(post).observe(document.body);
})();
