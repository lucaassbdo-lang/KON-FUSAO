/* Entrada do site: o código chega em pedaços pequenos (assets/app/), cada um com nova tentativa se a internet engasgar.
   Quem toca no portão antes da hora vê a porcentagem e entra sozinho quando termina.
   window.__lento = internet fraca: o título não baixa os vídeos. */
(function () {
  var L = /*PARTES*/[], N = L.length, P = window.__kfp = new Array(N), t0 = Date.now(), quer = 0, tent = [], vez = [], rodou = 0;
  var c = navigator.connection || {}; window.__lento = !!(c.saveData || /2g|3g/.test(c.effectiveType || '') || c.downlink && c.downlink < 1.5);
  var alvo = function () { return document.getElementById('portao'); }, rot = function () { return document.querySelector('#portao .pgToque'); }, orig = '';
  var prontos = function () { for (var n = 0, i = 0; i < N; i++) if (P[i]) n++; return n; };
  var fala = function (x) { var e = rot(); if (!e) return; if (!orig) orig = e.innerHTML; e.textContent = x; };
  var pinta = function () { if (rodou) return; if (quer) fala('CARREGANDO ' + Math.round(prontos() / N * 100) + '%'); };
  var espera = function (e) {
    if (rodou || e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    if (!e.target.closest || !e.target.closest('#portao')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (window.__cargaFalhou) { window.__cargaFalhou = 0; for (var i = 0; i < N; i++) if (!P[i]) { tent[i] = 0; pega(i); } }
    quer = 1; pinta();
  };
  addEventListener('click', espera, true); addEventListener('keydown', espera, true);
  function roda() {
    rodou = 1; removeEventListener('click', espera, true); removeEventListener('keydown', espera, true);
    if (Date.now() - t0 > 9000) window.__lento = true;
    var s = document.createElement('script'); s.textContent = P.join(''); window.__kfp = P = null; document.body.appendChild(s);
    if (orig && rot()) rot().innerHTML = orig;
    if (quer && alvo()) alvo().click();
  }
  function confere() { pinta(); if (!rodou && prontos() === N) document.readyState === 'loading' ? addEventListener('DOMContentLoaded', function () { rodou || roda(); }) : roda(); }
  function pega(i) {
    var s = document.createElement('script'), n = tent[i] = (tent[i] || 0) + 1, eu = vez[i] = (vez[i] || 0) + 1, fim = 0, rel;
    s.async = true; s.src = L[i] + (eu > 1 ? '?t=' + eu : '');
    var falha = function () {
      if (fim || rodou || P[i]) return; fim = 1; clearTimeout(rel);
      if (n < 5) setTimeout(function () { P && !P[i] && pega(i); }, 400 * n);
      else { window.__cargaFalhou = 1; fala('INTERNET FALHOU · TOQUE PRA TENTAR DE NOVO'); }
    };
    s.onload = function () { clearTimeout(rel); if (rodou) return; if (P[i]) confere(); else falha(); };
    s.onerror = falha; rel = setTimeout(falha, 20000 + n * 10000);
    document.head.appendChild(s);
  }
  for (var i = 0; i < N; i++) pega(i);
  /* nenhuma chamada ao servidor fica pendurada pra sempre: leitura 15 s (com 1 nova tentativa), gravação 30 s */
  var f0 = window.fetch;
  window.fetch = function (u, o) {
    o = o || {}; var url = String(u && u.url || u);
    if (url.indexOf('/api/') < 0 || o.signal || typeof AbortController === 'undefined') return f0.call(window, u, o);
    var le = (o.method || 'GET').toUpperCase() === 'GET';
    var vai = function (ms) { var a = new AbortController(), t = setTimeout(function () { a.abort(); }, ms), op = {}; for (var k in o) op[k] = o[k]; op.signal = a.signal;
      /* a resposta grande (mesa inteira) tem mais folga pra terminar de chegar */
      return f0.call(window, u, op).then(function (r) { clearTimeout(t); setTimeout(function () { a.abort(); }, 60000); return r; }, function (e) { clearTimeout(t); throw e; }); };
    return le ? vai(15000).catch(function () { return vai(20000); }) : vai(30000);
  };
})();
