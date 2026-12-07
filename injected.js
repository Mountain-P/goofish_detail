// Runs in page world — intercepts XHR and fetch to capture Goofish detail API responses
(function () {
  'use strict';

  function dispatch(data) {
    window.dispatchEvent(new CustomEvent('__goofishDetail__', { detail: data }));
  }

  // --- XHR intercept ---
  const _open = XMLHttpRequest.prototype.open;
  const _send = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__gf_url = url;
    return _open.apply(this, [method, url, ...rest]);
  };

  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener('load', function () {
      if (this.__gf_url && this.__gf_url.includes('mtop.taobao.idle.pc.detail')) {
        try { dispatch(JSON.parse(this.responseText)); } catch (_) {}
      }
    });
    return _send.apply(this, args);
  };

  // --- fetch intercept ---
  const _fetch = window.fetch;
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const p = _fetch.call(this, input, init);
    if (url.includes('mtop.taobao.idle.pc.detail')) {
      p.then(r => r.clone().json().then(dispatch).catch(() => {})).catch(() => {});
    }
    return p;
  };
})();
