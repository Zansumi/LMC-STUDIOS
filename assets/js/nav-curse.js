/* Menú de tres puntos: se cierra al hacer clic fuera, al elegir una opción o con Esc */
(function(){
  var k=document.querySelector('.kebab'); if(!k) return;
  document.addEventListener('click',function(e){ if(k.open && !k.contains(e.target)) k.open=false; });
  k.addEventListener('click',function(e){ if(e.target.closest('.kmenu a')) k.open=false; });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape' && k.open){ k.open=false; var s=k.querySelector('summary'); if(s) s.focus(); }
  });
})();
