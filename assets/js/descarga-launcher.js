/* Descarga del launcher: los botones están bloqueados hasta que el contador llega a cero.
   Para cambiar la hora de desbloqueo edita la constante UNLOCK de este archivo. */
(function () {
  'use strict';
  // 1:10 p. m. del 17 de diciembre de 2026, hora del centro de México (UTC-6).
  // Es un instante absoluto: cada visitante lo ve convertido a su zona horaria.
  var UNLOCK = Date.parse('2026-12-17T13:10:00-06:00');
  window.LMC_DL_END = UNLOCK;

  var timer = document.getElementById('dl-timer');
  if (!timer) return;

  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var q = function (s) { return timer.querySelector(s); };
  var els = { d: q('[data-u=d]'), dbox: q('[data-box=d]'), h: q('[data-u=h]'), m: q('[data-u=m]'), s: q('[data-u=s]') };
  var lead = document.getElementById('dl-lead');
  var dls = document.querySelectorAll('[data-dl]');
  var unlocked = false;

  // Bloqueados: un clic nunca hace nada mientras falte tiempo
  Array.prototype.forEach.call(dls, function (a) {
    a.addEventListener('click', function (e) { if (!unlocked) e.preventDefault(); });
  });

  // Hora de desbloqueo convertida a la zona horaria del visitante
  var local = document.getElementById('dl-local');
  if (local) {
    try {
      var f = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
      local.textContent = 'En tu zona horaria: ' + f.format(new Date(UNLOCK));
    } catch (e) { local.style.display = 'none'; }
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    timer.classList.add('done');
    timer.classList.remove('urgent');
    if (lead) lead.textContent = 'Ya puedes descargarlo. Elige tu versión.';
    Array.prototype.forEach.call(dls, function (a) {
      a.setAttribute('href', a.getAttribute('data-href'));
      a.setAttribute('target', '_blank');
      a.removeAttribute('aria-disabled');
      a.classList.remove('dl-off');
      a.textContent = a.getAttribute('data-label');
    });
  }

  function tick() {
    var left = UNLOCK - Date.now();
    if (left <= 0) { unlock(); return; }
    var t = Math.floor(left / 1000);
    var d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    if (els.dbox) els.dbox.style.display = d > 0 ? '' : 'none';
    if (els.d) els.d.textContent = pad(d);
    if (els.h) els.h.textContent = pad(h);
    if (els.m) els.m.textContent = pad(m);
    if (els.s) els.s.textContent = pad(s);
    timer.classList.toggle('urgent', left < 600000);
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
