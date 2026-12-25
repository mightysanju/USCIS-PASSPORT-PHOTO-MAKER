/* Runs on every page: keeps old links working and turns on offline use. */
(function () {
  var base = document.currentScript.src.replace(/boot\.js.*$/, '');
  var old = location.hash.match(/^#\/(studio|privacy|terms|about)/);
  if (old) {
    location.replace(base + (old[1] === 'studio' ? 'app' : old[1]) + '/');
    return;
  }
  if (/[?&]lang=es\b/.test(location.search) && location.href.split('?')[0] === base) {
    location.replace(base + 'es/');
    return;
  }
  // Only the camera page saves files for offline use, so reading a guide stays light on data.
  if ('serviceWorker' in navigator && /\/app\/$/.test(location.pathname)) {
    addEventListener('load', function () {
      navigator.serviceWorker.register(base + 'sw.js').catch(function () {});
    });
  }
})();
