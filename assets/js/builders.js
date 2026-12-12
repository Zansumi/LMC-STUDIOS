(function(){
var f=document.getElementById('bd-form');if(!f)return;
var st=document.getElementById('bd-status'),fi=document.getElementById('bd-img'),pv=document.getElementById('bd-prev'),ta=document.getElementById('bd-exp'),cn=document.getElementById('bd-count'),imgs=[];
function say(t,e){st.textContent=t;st.classList.toggle('err',!!e)}
if(window.LMCFB&&'IntersectionObserver' in window)new IntersectionObserver(function(en,ob){if(en[0].isIntersecting){ob.disconnect();window.LMCFB.load().catch(function(){})}},{rootMargin:'400px'}).observe(f);
ta.addEventListener('input',function(){cn.textContent=ta.value.length+'/800'});
function shrink(file){return new Promise(function(ok,no){var im=new Image(),u=URL.createObjectURL(file);
im.onload=function(){URL.revokeObjectURL(u);var s=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
var x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
var q=.72,d=c.toDataURL('image/jpeg',q);while(d.length>230000&&q>.35){q-=.1;d=c.toDataURL('image/jpeg',q)}ok(d)};
im.onerror=function(){URL.revokeObjectURL(u);no()};im.src=u})}
function draw(){pv.innerHTML='';imgs.forEach(function(d,i){var b=document.createElement('button'),m=document.createElement('img');b.type='button';b.title='Quitar imagen';b.setAttribute('aria-label','Quitar imagen '+(i+1));m.src=d;m.alt='';b.appendChild(m);b.onclick=function(){imgs.splice(i,1);draw()};pv.appendChild(b)})}
fi.addEventListener('change',function(){var fl=Array.prototype.slice.call(fi.files).filter(function(x){return /^image\//.test(x.type)}).slice(0,3-imgs.length);fi.value='';
if(!fl.length){if(imgs.length>=3)say('Máximo 3 imágenes. Quita una para agregar otra.',true);return}
say('Procesando imágenes…');
Promise.all(fl.map(shrink)).then(function(r){imgs=imgs.concat(r).slice(0,3);draw();say('')}).catch(function(){say('No se pudo leer una de las imágenes.',true)})});
f.addEventListener('submit',async function(e){e.preventDefault();
var n=f.n.value.trim().replace(/\s+/g,' '),c=f.c.value.trim(),ex=ta.value.trim(),l=f.l.value.trim();
var roles=Array.prototype.map.call(f.querySelectorAll('input[name=rol]:checked'),function(x){return x.value});
if(!roles.length)return say('Elige al menos un rol: Builder, Dev, Renderista o Editor.',true);
if(n.length<2)return say('Escribe tu nombre o alias.',true);
if(c.length<3)return say('Escribe tu Discord o correo de contacto.',true);
if(ex.length<40)return say('Cuéntanos tu experiencia (mínimo 40 caracteres).',true);
if(l&&!/^https?:\/\/\S+$/i.test(l))return say('El enlace debe empezar con http:// o https://',true);
if(!imgs.length&&!l)return say('Agrega al menos una imagen de tus trabajos o un enlace a tu portafolio.',true);
if(!document.getElementById('bd-ok').checked)return say('Debes aceptar el contrato para postularte.',true);
if(!window.LMCFB)return say('El inicio de sesión no está disponible ahora. Inténtalo más tarde.',true);
var b=f.querySelector('button[type=submit]');b.disabled=true;say('');
try{var o=await window.LMCFB.need(),u=o.auth.currentUser,fs=o.fs;say('Enviando…');
await fs.setDoc(fs.doc(o.db,'lmc_builders',u.uid),{uid:u.uid,email:u.email||'',roles:roles,n:n,con:c,exp:ex,link:l,imgs:imgs,ver:'lmcstudioscontrato.pdf',t:fs.serverTimestamp()});
f.reset();imgs=[];draw();cn.textContent='0/800';say('¡Postulación enviada! El equipo la revisará y te contactará.')}
catch(x){say(x&&x.message==='cancel'?'Inicia sesión para enviar tu postulación.':'No se pudo enviar. Revisa tu sesión e inténtalo de nuevo.',true)}
b.disabled=false})
})();
