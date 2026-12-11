(function(){
if(window.__xm)return;window.__xm=1;
var KEY='xm-off',off=false;
try{off=localStorage.getItem(KEY)==='1'}catch(e){}
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var b=document.body,lights=document.createElement('div'),cv=document.createElement('canvas'),btn=document.createElement('button');
lights.id='xm-lights';lights.setAttribute('aria-hidden','true');
cv.id='xm-snow';cv.setAttribute('aria-hidden','true');
btn.id='xm-toggle';btn.type='button';btn.textContent='\u2744';btn.setAttribute('aria-label','Activar o desactivar la decoraci\u00f3n navide\u00f1a');
b.appendChild(lights);b.appendChild(cv);b.appendChild(btn);
var COL=['#ff4040','#ffc93d','#3ddc84','#4aa8ff','#ff7ad9'];
function place(){var n=document.querySelector('#nav,header.nav,body>header,header');if(!n)return;if(lights.parentNode!==n)n.appendChild(lights);lights.style.position='absolute';lights.style.left='0';lights.style.top='100%';}
function buildLights(){
  var w=innerWidth,m=w<600,seg=m?112:150,n=Math.ceil(w/seg)+1,sag=8,i,k,t,x,y,p='',g=['','','','',''],ci=0,defs='';
  for(i=0;i<5;i++)defs+='<radialGradient id="xmg'+i+'"><stop offset="0" stop-color="'+COL[i]+'" stop-opacity=".85"/><stop offset="1" stop-color="'+COL[i]+'" stop-opacity="0"/></radialGradient>';
  for(i=0;i<n;i++){
    var x0=i*seg,x1=x0+seg;
    p+='M'+x0+' 2Q'+(x0+seg/2)+' '+(2+2*sag)+' '+x1+' 2';
    for(k=0;k<3;k++){
      t=[.2,.5,.8][k];x=x0+seg*t;y=2+4*sag*t*(1-t);
      var c=ci%5;
      g[c]+='<circle cx="'+x.toFixed(1)+'" cy="'+(y+4).toFixed(1)+'" r="7" fill="url(#xmg'+c+')"/><circle cx="'+x.toFixed(1)+'" cy="'+(y+4).toFixed(1)+'" r="2.6" fill="'+COL[c]+'"/>';
      ci++;
    }
  }
  var out='<svg width="'+w+'" height="26" viewBox="0 0 '+w+' 26"><defs>'+defs+'</defs><path class="xm-wire" d="'+p+'"/>';
  for(i=0;i<5;i++)out+='<g class="xm-g g'+i+'">'+g[i]+'</g>';
  lights.innerHTML=out+'</svg>';
}
var ctx=cv.getContext('2d'),W=0,H=0,fl=[],raf=0,last=0,mob=false;
function mk(r){return{x:Math.random()*W,y:r?Math.random()*H:-10,r:Math.random()*2.2+.8,v:Math.random()*.8+.35,s:Math.random()*6.28,a:Math.random()*.4+.5}}
function size(){
  var d=Math.min(window.devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;mob=W<600;
  cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
  var N=mob?32:Math.round(Math.min(85,W/16));while(fl.length<N)fl.push(mk(true));fl.length=N;
}
function tick(ts){
  raf=requestAnimationFrame(tick);
  if(mob&&ts-last<33)return;last=ts;
  ctx.clearRect(0,0,W,H);ctx.fillStyle='#fff';
  for(var i=0;i<fl.length;i++){
    var f=fl[i];f.s+=.012;f.x+=Math.sin(f.s)*.5+.15;f.y+=f.v;
    if(f.y>H+10||f.x>W+10){fl[i]=f=mk(false);f.x=Math.random()*W}
    ctx.globalAlpha=f.a;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.2832);ctx.fill();
  }
}
function start(){if(!raf&&!reduce&&!off&&!document.hidden){size();raf=requestAnimationFrame(tick)}}
function stop(){if(raf){cancelAnimationFrame(raf);raf=0}ctx.clearRect(0,0,W,H)}
function apply(){
  lights.style.display=off?'none':'';var tr=document.getElementById('xm-tree');if(tr)tr.style.display=off?'none':'';cv.style.display=off?'none':'';
  btn.setAttribute('aria-pressed',off?'false':'true');
  off?stop():start();
}
btn.addEventListener('click',function(){off=!off;try{localStorage.setItem(KEY,off?'1':'0')}catch(e){}apply()});
document.addEventListener('visibilitychange',function(){document.hidden?stop():start()});
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){buildLights();place();if(raf)size()},150)});
addEventListener('load',place);
buildLights();place();apply();
})();
