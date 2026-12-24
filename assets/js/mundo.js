/* LMC Studios · vida del mundo de bloques
   1) Lleva las flechas «anterior / siguiente» al final del contenido, para que no tapen el texto.
   2) El teaser de Novedades arranca en negro: se muestra una imagen fija y no se descarga el video.
   3) En computador: chispas que suben en la portada y un movimiento leve del paisaje con el mouse.
   En celular o con movimiento reducido no se anima nada. */
(function () {
  'use strict';

  var pager = document.getElementById('pager'), main = document.querySelector('main');
  if (pager && main) main.after(pager);

  var teaser = document.querySelector('.nv-video video');
  if (teaser) { teaser.removeAttribute('autoplay'); teaser.preload = 'none'; teaser.removeAttribute('src'); teaser.load(); }

  var fondo = document.querySelector('.hero-bg');
  var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var grande = matchMedia('(min-width:981px) and (pointer:fine)').matches;
  if (!fondo || quieto || !grande) return;

  var img = fondo.querySelector('img');
  var lienzo = document.createElement('canvas'), c = lienzo.getContext('2d');
  lienzo.setAttribute('aria-hidden', 'true');
  fondo.appendChild(lienzo);

  var ancho = 0, alto = 0, visible = false, cuadro = 0;
  var meta = { x: 0, y: 0 }, pos = { x: 0, y: 0 };
  var COLORES = ['#ff5a4a', '#ff8a5c', '#d91c2a'];
  var chispas = Array.from({ length: 34 }, function () { return nueva(true); });

  function nueva(repartida) {
    return {
      x: Math.random(), y: repartida ? Math.random() : 1.05,
      lado: 3 + Math.floor(Math.random() * 3) * 2,
      vel: .00035 + Math.random() * .0007, onda: Math.random() * 6.28,
      color: COLORES[Math.floor(Math.random() * COLORES.length)]
    };
  }

  function medir() {
    ancho = lienzo.width = fondo.clientWidth;
    alto = lienzo.height = fondo.clientHeight;
  }

  function pintar(t) {
    cuadro = 0;
    if (!visible || document.hidden) return;
    c.clearRect(0, 0, ancho, alto);
    chispas.forEach(function (s, i) {
      s.y -= s.vel;
      if (s.y < .05) s = chispas[i] = nueva(false);
      c.globalAlpha = Math.min(1, s.y * 1.3) * .85;
      c.fillStyle = s.color;
      c.fillRect(Math.round(s.x * ancho + Math.sin(t / 1400 + s.onda) * 14), Math.round(s.y * alto), s.lado, s.lado);
    });
    pos.x += (meta.x - pos.x) * .05;
    pos.y += (meta.y - pos.y) * .05;
    img.style.transform = 'scale(1.02) translate(' + pos.x.toFixed(2) + 'px,' + pos.y.toFixed(2) + 'px)';
    seguir();
  }
  function seguir() { if (!cuadro) cuadro = requestAnimationFrame(pintar); }

  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) { medir(); seguir(); } }).observe(fondo);
  addEventListener('resize', medir);
  document.addEventListener('visibilitychange', seguir);
  addEventListener('pointermove', function (e) {
    meta.x = (.5 - e.clientX / innerWidth) * 16;
    meta.y = (.5 - e.clientY / innerHeight) * 8;
  }, { passive: true });
})();
