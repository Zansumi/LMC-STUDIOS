/* Descarga del launcher: contador regresivo, cierre automático y aviso del instalador.
   Para cambiar la hora límite edita data-deadline en #dl-timer (todas las páginas)
   o, más fácil, la constante DEADLINE de este archivo (tiene prioridad). */
(function () {
  'use strict';
  // 1:10 p. m. del 17 de diciembre de 2026, hora del centro de México (UTC-6).
  // Es un instante absoluto: cada visitante lo ve convertido a su zona horaria.
  var DEADLINE = Date.parse('2026-12-17T13:10:00-06:00');
  window.LMC_DL_END = DEADLINE;

  var timer = document.getElementById('dl-timer');
  if (!timer) return;

  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var els = {
    d: timer.querySelector('[data-u=d]'), dbox: timer.querySelector('[data-box=d]'),
    h: timer.querySelector('[data-u=h]'), m: timer.querySelector('[data-u=m]'), s: timer.querySelector('[data-u=s]')
  };
  var lead = document.getElementById('dl-lead');
  var dls = document.querySelectorAll('[data-dl]');
  var closed = false;

  // Hora límite convertida a la zona horaria del visitante
  var local = document.getElementById('dl-local');
  if (local) {
    try {
      var f = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
      local.textContent = 'En tu zona horaria: ' + f.format(new Date(DEADLINE));
    } catch (e) { local.style.display = 'none'; }
  }

  function closeDownloads() {
    if (closed) return;
    closed = true;
    timer.classList.add('closed');
    timer.classList.remove('urgent');
    if (lead) lead.textContent = 'La ventana de descarga ya cerró. Estate atento a nuestros canales oficiales.';
    Array.prototype.forEach.call(dls, function (a) {
      a.removeAttribute('href');
      a.removeAttribute('target');
      a.setAttribute('aria-disabled', 'true');
      a.classList.add('dl-off');
      a.textContent = 'Descarga cerrada';
    });
  }

  function tick() {
    var left = DEADLINE - Date.now();
    if (left <= 0) { closeDownloads(); return; }
    var t = Math.floor(left / 1000);
    var d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    if (els.dbox) els.dbox.style.display = d > 0 ? '' : 'none';
    if (els.d) els.d.textContent = pad(d);
    if (els.h) els.h.textContent = pad(h);
    if (els.m) els.m.textContent = pad(m);
    if (els.s) els.s.textContent = pad(s);
    timer.classList.toggle('urgent', left < 3600000);
  }
  tick();
  setInterval(tick, 1000);

  // Aviso emergente del instalador (se mueve al body para que position:fixed no dependa de la página)
  var modal = document.getElementById('inst-modal');
  var openBtn = document.getElementById('inst-open');
  if (modal && openBtn) {
    document.body.appendChild(modal);
    var last = null;
    var open = function () { last = document.activeElement; modal.hidden = false; var c = modal.querySelector('.inst-x'); if (c) c.focus(); };
    var close = function () { modal.hidden = true; if (last && last.focus) last.focus(); };
    openBtn.addEventListener('click', open);
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('[data-inst-close]')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  }
})();
