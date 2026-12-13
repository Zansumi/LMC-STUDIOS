/* Regalos escondidos: detallitos navideños con pistas de eventos.
   Edita los textos en GIFTS. Cada regalo se abre una vez; al encontrar todos sale un mensaje final. */
(function(){
if(window.__regalos)return;window.__regalos=1;
var SITE='lmc';
var GIFTS=[{"id": "g1", "at": "footer", "text": "🍳 <b>Es tiempo de cocinar.</b> Algo se está cocinando en el estudio: un nuevo evento aún sin anunciar. Mantente atento a nuestras redes."}, {"id": "g2", "at": "#faq .sec-head h2", "inline": true, "text": "🎁 <b>Segunda pista:</b> el próximo evento tiene que ver con lo que hay en la mesa."}, {"id": "g3", "at": ".topbar", "text": "🎄 <b>Tercera pista:</b> nuestro Discord es el mejor lugar para enterarte de todo lo que viene."}];
var FINAL="🎁 <b>Encontraste todos los regalos.</b> Gracias por mirar con lupa: pronto habrá más novedades.";
var KEY='regalos-'+SITE,found={};
try{found=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M2.5 9h19v-2.5a1 1 0 0 0-1-1h-17a1 1 0 0 0-1 1z"/><path d="M12 5.5V21"/><path d="M12 5.5C12 3.8 10.7 2.5 9.2 2.5S7 3.6 7.6 4.6 9.6 5.5 12 5.5zm0 0c0-1.7 1.3-3 2.8-3s2.2 1.1 1.6 2.1-2 .9-4.4.9z"/></svg>';
var box;
function say(text){
  if(window.lmcToast){window.lmcToast({id:'gift-t',cls:'egg',text:text,ms:9000});var o=document.getElementById('gift-t');if(o)o.removeAttribute('id');return}
  if(!box){box=document.createElement('div');box.setAttribute('role','status');box.style.cssText='position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;max-width:min(92vw,420px);padding:14px 18px;border-radius:12px;background:#12040a;color:#fff;border:1px solid #E01E2B;font:600 .95rem/1.45 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5);display:none';document.body.appendChild(box)}
  box.innerHTML=text;box.style.display='block';clearTimeout(box._t);box._t=setTimeout(function(){box.style.display='none'},8000);
}
function count(){return Object.keys(found).length}
function open(g,btn){
  if(!found[g.id]){found[g.id]=1;try{localStorage.setItem(KEY,JSON.stringify(found))}catch(e){}}
  btn.classList.add('found');
  say(g.text);
  if(count()>=GIFTS.length&&FINAL){setTimeout(function(){say(FINAL)},1200)}
}
function make(g){
  var b=document.createElement('button');b.type='button';b.className='gift '+(g.inline?'gift-inline':'gift-slot');
  b.setAttribute('aria-label','Regalo escondido');b.title='🎁';b.innerHTML=ICON;
  if(found[g.id])b.classList.add('found');
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();open(g,b)});
  return b;
}
function mount(){
  GIFTS.forEach(function(g){
    var host=document.querySelector(g.at);if(!host||host.querySelector('.gift[data-g="'+g.id+'"]'))return;
    var b=make(g);b.setAttribute('data-g',g.id);
    if(!g.inline){var cs=getComputedStyle(host);if(cs.position==='static')host.style.position='relative'}
    host.appendChild(b);
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
addEventListener('load',mount);
})();
