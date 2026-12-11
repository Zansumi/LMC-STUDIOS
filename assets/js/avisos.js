(function(){
var box=document.createElement('div');box.id='lmc-toasts';box.setAttribute('aria-live','polite');document.body.appendChild(box);
function toast(o){
  if(o.id&&document.getElementById(o.id))return;
  var t=document.createElement('div');t.className='lmc-toast'+(o.cls?' '+o.cls:'');if(o.id)t.id=o.id;
  t.innerHTML='<div class="tx-h"><img src="assets/avatars/lmcstudios.png" alt="" onerror="this.style.visibility=\'hidden\'"><div><b>LMC Studios \u2122</b><small>LMCStudi0s</small></div><button class="tx-x" type="button" aria-label="Cerrar">\u00d7</button></div><p>'+o.text+'</p>'+(o.img?'<a class="tx-img" href="'+o.href+'"><img src="'+o.img+'" alt="" onerror="this.parentNode.style.display=\'none\'"></a>':'')+(o.href?'<a class="tx-a" href="'+o.href+'">'+o.cta+'</a>':'');
  box.appendChild(t);requestAnimationFrame(function(){requestAnimationFrame(function(){t.classList.add('in')})});
  var timer=setTimeout(close,o.ms||10000);
  function close(){clearTimeout(timer);t.classList.remove('in');setTimeout(function(){t.remove()},400)}
  t.querySelector('.tx-x').addEventListener('click',close);
  t.addEventListener('mouseenter',function(){clearTimeout(timer)});
  t.addEventListener('mouseleave',function(){timer=setTimeout(close,4000)});
  t.querySelectorAll('a').forEach(function(a){a.addEventListener('click',close)});
}
document.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('#xm-tree')){
    toast({id:'egg-toast',cls:'egg',text:'\ud83c\udf73 <b>Es tiempo de cocinar.</b> Algo se est\u00e1 cocinando en el estudio: un nuevo evento a\u00fan sin anunciar. Mantente atento a nuestras redes.',ms:9000});
  }
});
})();
