(function(){
  var sp=document.querySelector('#sp i'),tt=document.getElementById('totop');
  if(!sp||!tt)return;
  var busy=false;
  function upd(){busy=false;var h=document.documentElement.scrollHeight-innerHeight,y=window.scrollY;
    sp.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';tt.classList.toggle('show',y>700)}
  addEventListener('scroll',function(){if(!busy){busy=true;requestAnimationFrame(upd)}},{passive:true});
  addEventListener('resize',upd);
  tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
  upd();
})();
