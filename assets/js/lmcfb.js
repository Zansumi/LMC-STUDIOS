(function(){
var C=window.LMC_FIREBASE||{},G='https://www.gstatic.com/firebasejs/10.14.1/',P=null,dlg=null,mode='in',wait=null;
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function err(e){var c=e&&e.code||'';return({'auth/invalid-credential':'Correo o contraseña incorrectos.','auth/wrong-password':'Correo o contraseña incorrectos.','auth/user-not-found':'Correo o contraseña incorrectos.','auth/email-already-in-use':'Ese correo ya tiene cuenta. Inicia sesión.','auth/weak-password':'La contraseña debe tener al menos 6 caracteres.','auth/invalid-email':'Escribe un correo válido.','auth/popup-blocked':'Tu navegador bloqueó la ventana emergente. Permítela e inténtalo de nuevo.','auth/too-many-requests':'Demasiados intentos. Espera un momento.','auth/network-request-failed':'Sin conexión. Revisa tu internet.','auth/unauthorized-domain':'Este dominio no está autorizado en Firebase (Authentication > Settings > Authorized domains).'})[c]||'Ocurrió un error. Inténtalo de nuevo.'}
function load(){
if(P)return P;
if(!C.apiKey||!C.projectId)return P=Promise.reject(new Error('sin-config'));
P=Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]).then(function(m){
var K=window.LMCAuthKit,app=m[0].getApps().length?m[0].getApp():m[0].initializeApp(K?K.config(C):C),o={au:m[1],fs:m[2],auth:K?K.initAuth(m[1],app):m[1].getAuth(app),db:m[2].getFirestore(app)};
o.auth.languageCode='es';
var revisar=function(){var u=o.auth.currentUser;if(!u||u.emailVerified)return;u.reload().then(function(){if(!u.emailVerified)return;return u.getIdToken(true).then(function(){document.dispatchEvent(new CustomEvent('lmcauth',{detail:u}));if(dlg&&dlg.open){var w=wait;wait=null;dlg.close();if(w)w.res(o)}})}).catch(function(){})};
document.addEventListener('visibilitychange',function(){if(!document.hidden)revisar()});
return new Promise(function(ok){var first=true;
m[1].onAuthStateChanged(o.auth,function(u){
document.dispatchEvent(new CustomEvent('lmcauth',{detail:u}));
if(u&&u.emailVerified&&dlg&&dlg.open){if(wait){var w=wait;wait=null;dlg.close();w.res(o)}else dlg.close()}
if(first){first=false;revisar();ok(o)}})})});
return P}
function isAdmin(o){var u=o.auth.currentUser;return !!(u&&u.emailVerified&&(C.admins||[]).map(function(x){return String(x).toLowerCase()}).indexOf((u.email||'').toLowerCase())>-1)}
function msg(m,ok){var e=dlg.querySelector('[data-m]');if(e){e.textContent=m;e.className='fbd-m'+(ok?' ok':'')}}
function draw(o){
var u=o.auth.currentUser,b=dlg.querySelector('.fbd-b');
if(u&&!u.emailVerified){b.innerHTML='<h3>Confirma tu correo</h3><p>Te enviamos un enlace de verificación a <b>'+esc(u.email||'')+'</b>. Ábrelo y pulsa «Ya lo confirmé».</p><div class="fbd-r"><button class="btn primary" data-a="ver" type="button">Ya lo confirmé</button><button class="btn ghost" data-a="re" type="button">Reenviar correo</button><button class="btn ghost" data-a="out" type="button">Salir</button></div><p class="fbd-m" data-m></p>';return}
if(u&&u.emailVerified){b.innerHTML='<h3>Sesión iniciada</h3><p>Entraste como <b>'+esc(u.displayName||u.email||'')+'</b>.</p><div class="fbd-r"><button class="btn ghost" data-a="out" type="button">Salir</button></div>';return}
b.innerHTML=(mode==='up'?'<h3>Crea tu cuenta</h3><p>Regístrate con Google o con tu correo.</p>':'<h3>Inicia sesión</h3><p>Entra con Google o con tu correo.</p>')+'<button class="btn primary" data-a="g" type="button"><i class="fab fa-google"></i>Continuar con Google</button><p class="fbd-or"><span>o con correo</span></p><form class="fbd-f" data-f novalidate>'+(mode==='up'?'<input name="n" maxlength="30" placeholder="Tu nombre o alias" autocomplete="nickname">':'')+'<input name="e" type="email" placeholder="Correo" autocomplete="email"><input name="p" type="password" placeholder="Contraseña (mínimo 6)" autocomplete="'+(mode==='up'?'new-password':'current-password')+'"><button class="btn ghost" type="submit">'+(mode==='up'?'Crear cuenta':'Entrar')+'</button></form><p class="fbd-sw"><button type="button" class="fbd-l" data-a="sw">'+(mode==='up'?'Ya tengo cuenta':'Crear una cuenta')+'</button>'+(mode==='in'?' · <button type="button" class="fbd-l" data-a="rs">Olvidé mi contraseña</button>':'')+'</p><p class="fbd-m" data-m></p>'}
function build(o){
if(dlg)return;
dlg=document.createElement('dialog');dlg.className='fbd';dlg.setAttribute('aria-label','Iniciar sesión');
dlg.innerHTML='<button class="fbd-x" type="button" aria-label="Cerrar" data-a="x">×</button><div class="fbd-b"></div>';
document.body.appendChild(dlg);
dlg.addEventListener('close',function(){if(wait){var w=wait;wait=null;w.rej(new Error('cancel'))}});
dlg.addEventListener('click',function(e){if(e.target===dlg){dlg.close();return}
var t=e.target.closest('[data-a]');if(!t)return;var a=t.dataset.a,au=o.au,u=o.auth.currentUser;
if(a==='x')dlg.close();
else if(a==='g'){var K=window.LMCAuthKit;(K?K.google(au,o.auth):au.signInWithPopup(o.auth,new au.GoogleAuthProvider())).catch(function(x){var g=K?K.googleMsg(x):null;if(g===null)g=err(x);if(g)msg(g)})}
else if(a==='sw'){mode=mode==='in'?'up':'in';draw(o)}
else if(a==='rs'){var em=(dlg.querySelector('[name=e]')||{}).value;if(!em){msg('Escribe tu correo arriba y pulsa de nuevo.');return}au.sendPasswordResetEmail(o.auth,em).then(function(){msg('Te enviamos un correo para restablecer tu contraseña.',1)}).catch(function(x){msg(err(x))})}
else if(a==='out')au.signOut(o.auth).then(function(){draw(o)});
else if(a==='re')(window.LMCAuthKit?window.LMCAuthKit.verify(au,u):au.sendEmailVerification(u)).then(function(){msg('Correo reenviado. Revisa también el spam.',1)}).catch(function(x){msg(err(x))});
else if(a==='ver')u.reload().then(function(){return u.getIdToken(true)}).then(function(){if(u.emailVerified){if(wait){var w=wait;wait=null;dlg.close();w.res(o)}else dlg.close()}else msg('Todavía no aparece confirmado. Abre el enlace del correo y vuelve a intentarlo.')}).catch(function(x){msg(err(x))})});
dlg.addEventListener('submit',function(e){if(!e.target.matches('[data-f]'))return;e.preventDefault();
var f=e.target,au=o.au,em=f.e.value.trim(),pw=f.p.value,nm=f.n?f.n.value.trim():'';
if(!em||!pw){msg('Escribe tu correo y tu contraseña.');return}
if(mode==='up'){if(nm.length<2){msg('Escribe un nombre o alias (mínimo 2 caracteres).');return}
au.createUserWithEmailAndPassword(o.auth,em,pw).then(function(c){return au.updateProfile(c.user,{displayName:nm}).then(function(){document.dispatchEvent(new CustomEvent('lmcauth',{detail:c.user}));draw(o);return window.LMCAuthKit?window.LMCAuthKit.verify(au,c.user):au.sendEmailVerification(c.user)})}).catch(function(x){msg(err(x))})}
else au.signInWithEmailAndPassword(o.auth,em,pw).then(function(){draw(o)}).catch(function(x){msg(err(x))})})}
function need(){return load().then(function(o){var u=o.auth.currentUser;if(u&&u.emailVerified)return o;
return new Promise(function(res,rej){build(o);wait={res:res,rej:rej};draw(o);warn();dlg.showModal()})})}
document.addEventListener('lmcauth',function(e){var u=e.detail;document.querySelectorAll('[data-fbwho]').forEach(function(el){el.innerHTML=u?'Sesión: <b>'+esc(u.displayName||u.email||'')+'</b> · <button type="button" class="fbd-l" data-fbout>Salir</button>':'Se te pedirá iniciar sesión al enviar.'})});
document.addEventListener('click',function(e){if(e.target.closest('[data-fbout]'))load().then(function(o){o.au.signOut(o.auth)})});
function warn(){var K=window.LMCAuthKit;if(K&&dlg&&dlg.querySelector('[name=e]')){var w=K.warning();if(w)msg(w)}}
function open(m){return load().then(function(o){mode=m==='up'?'up':'in';build(o);draw(o);warn();if(!dlg.open)dlg.showModal();return o})}

/* ===== Editar perfil (disponible en toda la web) ===== */
var pics={};
function okPic(f){return typeof f==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f)?f:''}
function getPic(o,uid){return o.fs.getDoc(o.fs.doc(o.db,'lmc_top',uid)).then(function(s){return pics[uid]=okPic(s.exists()&&s.data().f)})}
function saveProfile(o,u,name,pic){
var fs=o.fs,ref=fs.doc(o.db,'lmc_top',u.uid);
return o.au.updateProfile(u,{displayName:name}).then(function(){return fs.getDoc(ref)}).then(function(s){
if(!s.exists()&&!pic)return;
var d={uid:u.uid,n:name,t:fs.serverTimestamp()};
if(!s.exists()){d.h=0;d.l=0;d.d=0;d.p=0}
if(pic)d.f=pic;
return fs.setDoc(ref,d,{merge:true})}).then(function(){
pics[u.uid]=pic;
document.dispatchEvent(new CustomEvent('lmcprofile',{detail:{uid:u.uid,name:name,photo:pic}}));
document.dispatchEvent(new CustomEvent('lmcauth',{detail:u}))})}
function profile(){return need().then(function(o){
var u=o.auth.currentUser,en=(document.documentElement.lang||'es').slice(0,2)==='en',next='',touched=false;
var t=en?{h:'Edit profile',n:'Your name',p:'Profile photo',i:'Same profile for Team LMC and LMC Studios. Your photo and name are public in the card leaderboard.',s:'Save changes',c:'Close',short:'Use at least 2 characters.',bad:'That image could not be read.',fail:'Could not save. Try again.'}
:{h:'Editar perfil',n:'Tu nombre',p:'Foto de perfil',i:'Es tu mismo perfil en Team LMC y LMC Studios. Tu nombre y tu foto se ven en la clasificación de cartas.',s:'Guardar cambios',c:'Cerrar',short:'Escribe al menos 2 letras.',bad:'No se pudo leer esa imagen.',fail:'No se pudo guardar. Inténtalo de nuevo.'};
var d=document.createElement('dialog');d.className='fbd';d.setAttribute('aria-label',t.h);
d.innerHTML='<button class="fbd-x" type="button" data-x aria-label="'+t.c+'">×</button><h3>'+t.h+'</h3><p>'+t.i+'</p><form class="fbd-f" novalidate><img alt="" hidden style="width:96px;height:96px;border-radius:50%;object-fit:cover;margin:auto"><input name="n" maxlength="30" aria-label="'+t.n+'" placeholder="'+t.n+'"><input name="f" type="file" accept="image/*" aria-label="'+t.p+'"><button class="btn primary" type="submit">'+t.s+'</button></form><p class="fbd-m" role="status"></p>';
document.body.appendChild(d);
var f=d.querySelector('form'),im=d.querySelector('img'),m=d.querySelector('.fbd-m'),btn=f.querySelector('button');
function show(p){next=p;if(p){im.src=p;im.hidden=false}}
f.n.value=(u.displayName||'').slice(0,30);
btn.disabled=true;
getPic(o,u.uid).then(function(p){if(!touched)show(p)}).catch(function(){}).then(function(){btn.disabled=false});
f.f.onchange=function(){var file=f.f.files[0];if(!file)return;var img=new Image(),url=URL.createObjectURL(file);
img.onload=function(){var c=document.createElement('canvas');c.width=c.height=128;var s=Math.min(img.width,img.height);
c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,128,128);URL.revokeObjectURL(url);touched=true;show(c.toDataURL('image/jpeg',.8))};
img.onerror=function(){URL.revokeObjectURL(url);m.textContent=t.bad};img.src=url};
f.onsubmit=function(e){e.preventDefault();var name=f.n.value.trim();if(name.length<2){m.textContent=t.short;return}
btn.disabled=true;saveProfile(o,u,name,next).then(function(){d.close()}).catch(function(){m.textContent=t.fail;btn.disabled=false})};
d.querySelector('[data-x]').onclick=function(){d.close()};
d.addEventListener('close',function(){d.remove()});
d.showModal()}).catch(function(e){if(!e||e.message!=='cancel')throw e})}

/* ===== Botones de cuenta en la barra superior ===== */
(function(){
var HK='lmc-acc-hint',box=null,user;
var T={es:{p:'Editar perfil',i:'Iniciar sesión',u:'Registrarse',e:'Entrar',o:'Salir',v:'Confirmar correo',a:'Cuenta'},en:{p:'Edit profile',i:'Log in',u:'Sign up',e:'Log in',o:'Log out',v:'Confirm email',a:'Account'}};
function lg(){return(document.documentElement.lang||'es').slice(0,2)==='en'?'en':'es'}
function hint(v){try{if(v===undefined)return localStorage.getItem(HK);if(v)localStorage.setItem(HK,v);else localStorage.removeItem(HK)}catch(e){}return null}
function nm(u){return String(u.displayName||(u.email||'').split('@')[0]||'Usuario').trim()}
function css(){if(document.getElementById('lmc-acc-css'))return;var s=document.createElement('style');s.id='lmc-acc-css';
s.textContent='.lmc-acc{position:relative;display:flex;align-items:center;gap:6px;flex:none}'
+'.lmc-acc-b{font:inherit;font-size:.85rem;font-weight:600;line-height:1;padding:8px 13px;min-height:38px;border-radius:10px;border:1px solid var(--line,#2b2b2b);background:transparent;color:var(--text,var(--w,#fff));cursor:pointer;white-space:nowrap;transition:border-color .2s,background .2s,color .2s}'
+'.lmc-acc-b:hover{border-color:var(--red,#e01e2b)}'
+'.lmc-acc-b.p{background:var(--red,#e01e2b);border-color:var(--red,#e01e2b);color:#fff}'
+'.lmc-acc-b.p:hover{background:var(--redd,#8e1019);border-color:var(--redd,#8e1019)}'
+'.lmc-acc-b.e{display:none;align-items:center;justify-content:center;gap:7px}.lmc-acc-b.e svg{width:16px;height:16px;flex:none}'
+'.lmc-acc-u{display:flex;align-items:center;gap:9px;max-width:200px;min-height:38px;padding:3px 12px 3px 3px;border:1px solid var(--line,#2b2b2b);border-radius:999px;background:transparent;color:var(--text,var(--w,#fff));font:inherit;font-size:.9rem;font-weight:600;cursor:pointer;transition:border-color .2s}'
+'.lmc-acc-u:hover,.lmc-acc.open .lmc-acc-u{border-color:var(--red,#e01e2b)}'
+'.lmc-acc-av{width:30px;height:30px;border-radius:50%;background:var(--red,#e01e2b);color:#fff;display:grid;place-items:center;font-size:.85rem;font-weight:700;flex:none;text-transform:uppercase}'
+'.fbd [hidden]{display:none!important}'
+'.lmc-acc-av img{width:100%;height:100%;border-radius:50%;object-fit:cover}'
+'.lmc-acc-nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:130px}'
+'.lmc-acc-m{display:none;position:absolute;right:0;top:calc(100% + 10px);min-width:200px;padding:6px;background:var(--panel,var(--k3,#0d0d0e));border:1px solid var(--line,#2b2b2b);border-radius:12px;box-shadow:0 18px 40px -18px rgba(0,0,0,.8);z-index:90}'
+'.lmc-acc.open .lmc-acc-m{display:block}'
+'.lmc-acc-em{padding:8px 12px 10px;font-size:.8rem;color:var(--muted,var(--mut,#999));word-break:break-all;border-bottom:1px solid var(--line,#2b2b2b);margin-bottom:4px}'
+'.lmc-acc-m button{display:block;width:100%;text-align:left;padding:10px 12px;border:0;border-radius:8px;background:transparent;color:var(--text,var(--w,#fff));font:inherit;font-size:.92rem;cursor:pointer}'
+'.lmc-acc-m button:hover{background:rgba(224,30,43,.16)}'
+'@media(max-width:860px){.lmc-acc{margin-left:auto}.lmc-acc+.theme-btn{margin-left:0}}'
+'@media(max-width:600px){.lmc-acc-b.i,.lmc-acc-b.u{display:none}.lmc-acc-b.e{display:inline-flex;padding:8px 12px}.lmc-acc-nm{display:none}.lmc-acc-u{padding:3px;min-height:0}.lmc-acc-m{right:-48px}}'
+'@media(max-width:480px){.lmc-acc-b.e{width:38px;padding:0}.lmc-acc-b.e .tx{display:none}}';
document.head.appendChild(s)}
function render(){if(!box)return;var t=T[lg()],name=user?nm(user):(user===undefined?hint():null),h;
if(name){var ver=!user||user.emailVerified;
h='<button class="lmc-acc-u" type="button" data-acc="menu" aria-haspopup="true" aria-expanded="'+box.classList.contains('open')+'" aria-label="'+t.a+': '+esc(name)+'"><span class="lmc-acc-av" aria-hidden="true">'+(user&&pics[user.uid]?'<img src="'+pics[user.uid]+'" alt="">':esc(name.charAt(0)))+'</span><span class="lmc-acc-nm">'+esc(name)+'</span></button>'
+'<div class="lmc-acc-m" role="menu">'+(user&&user.email?'<div class="lmc-acc-em">'+esc(user.email)+'</div>':'')
+(ver?(user?'<button type="button" role="menuitem" data-acc="prof">'+t.p+'</button>':''):'<button type="button" role="menuitem" data-acc="ver">'+t.v+'</button>')
+'<button type="button" role="menuitem" data-fbout>'+t.o+'</button></div>'}
else h='<button class="lmc-acc-b i" type="button" data-acc="in">'+t.i+'</button><button class="lmc-acc-b u p" type="button" data-acc="up">'+t.u+'</button><button class="lmc-acc-b e p" type="button" data-acc="in" aria-label="'+t.i+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg><span class="tx">'+t.e+'</span></button>';
box.innerHTML=h}
function init(){if(box||document.querySelector('[data-lmcacc]'))return;
var host=document.querySelector('.nav-end'),th=document.getElementById('themeBtn');
if(!host&&!(th&&th.parentNode))return;
css();box=document.createElement('div');box.className='lmc-acc';box.setAttribute('data-lmcacc','');
if(host)host.insertBefore(box,host.firstChild);else th.parentNode.insertBefore(box,th);
box.addEventListener('click',function(e){var b=e.target.closest('[data-acc]');if(!b)return;var a=b.dataset.acc;
if(a==='menu'){box.classList.toggle('open');b.setAttribute('aria-expanded',box.classList.contains('open'));return}
box.classList.remove('open');
if(a==='in'||a==='up')open(a).catch(function(){});
else if(a==='ver')open('in').catch(function(){});
else if(a==='prof'){render();window.LMCFB.profile()}});
document.addEventListener('click',function(e){if(!box.contains(e.target)&&box.classList.contains('open')){box.classList.remove('open');render()}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&box.classList.contains('open')){box.classList.remove('open');render()}});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
render();
(window.requestIdleCallback||function(f){setTimeout(f,50)})(function(){load().catch(function(){})})}
document.addEventListener('lmcauth',function(e){user=e.detail||null;hint(user?nm(user):null);if(box){box.classList.remove('open');render()}
var u=user;if(u&&u.emailVerified&&pics[u.uid]===undefined)load().then(function(o){return getPic(o,u.uid)}).then(render).catch(function(){})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()})();

window.LMCFB={load:load,need:need,open:open,profile:profile,save:saveProfile,pic:getPic,isAdmin:isAdmin};
})();

/* Avisos e historial, comunes a las dos webs. Solo lee al abrir el panel (plan Spark). */
window.LMCHist=function(p,txt){return p.then(function(r){LMCFB.load().then(function(o){var u=o.auth.currentUser;return o.fs.addDoc(o.fs.collection(o.db,'lmc_historial',u.uid,'e'),{txt:String(txt).slice(0,600),sitio:location.hostname.slice(0,80),t:o.fs.serverTimestamp()})}).catch(function(){});return r})};
(function(){var b=document.createElement('button'),d=document.createElement('dialog');b.type='button';b.textContent='Mi actividad';b.hidden=true;
b.style.cssText='position:fixed;left:12px;bottom:12px;z-index:50;padding:10px 14px;border-radius:8px;border:1px solid #fff6;background:#141018;color:#fff;cursor:pointer';
d.style.cssText='width:min(92vw,460px);max-height:80vh;border-radius:12px;background:#141018;color:#fff';
document.body.append(b,d);
var caja;
function ref(o,c,id){return o.fs.doc(o.db,c,id)}
function get(o,c,id){return o.fs.getDoc(ref(o,c,id)).then(function(s){return s.exists()?s.data():null})}
function el(t,x,p){var n=document.createElement(t);if(x!=null)n.textContent=x;(p||caja).appendChild(n);return n}
function btn(x,fn,p){var n=el('button',x,p);n.type='button';n.onclick=async function(){n.disabled=true;try{await fn()}catch(e){alert(e.code==='permission-denied'?'Firebase rechazó la operación. Revisa las reglas.':e.message)}n.disabled=false};return n}
function cerrar(){document.querySelectorAll('dialog[open]').forEach(function(m){m.close()})}
async function panel(box0){
var o=await LMCFB.need(),f=o.fs,u=o.auth.currentUser,uid=u.uid;
var yo=await get(o,'lmc_publico',uid),rol=await get(o,'lmc_roles',uid),admin=LMCFB.isAdmin(o);
caja=box0;caja.textContent='';el('p','Correo: '+u.email);el('p','Rol: '+(admin?'Administrador':rol?'Moderador':'Usuario'));
el('p','Usuario (3 a 20: letras minúsculas, números o _)');
var i=el('input');i.value=yo?yo.user:'';i.maxLength=20;
var l=el('label',' Perfil público'),c=document.createElement('input');c.type='checkbox';c.checked=!yo||yo.publico;l.prepend(c);
btn('Guardar',async function(){
var name=i.value.trim().toLowerCase();if(!/^[a-z0-9_]{3,20}$/.test(name))throw Error('Usuario no válido.');
await f.runTransaction(o.db,async function(tx){
var s=await tx.get(ref(o,'lmc_usuarios',name));if(s.exists()&&s.data().uid!==uid)throw Error('Ese usuario ya existe.');
if(!s.exists())tx.set(ref(o,'lmc_usuarios',name),{uid:uid});
if(yo&&yo.user!==name)tx.delete(ref(o,'lmc_usuarios',yo.user));
tx.set(ref(o,'lmc_publico',uid),{uid:uid,user:name,publico:c.checked})});
yo={user:name,publico:c.checked};alert('Guardado.')});
btn('Ver mi perfil',function(){if(!yo)throw Error('Primero guarda un usuario.');cerrar();return ver(yo.user)});
el('h3','Sesiones');el('p','Último inicio de sesión: '+new Date(u.metadata.lastSignInTime).toLocaleString('es'));
btn('Cerrar sesión aquí',function(){cerrar();return o.au.signOut(o.auth)});
btn('Cambiar contraseña (cierra las otras sesiones)',function(){return o.au.sendPasswordResetEmail(o.auth,u.email).then(function(){alert('Te enviamos un correo.')})});
if(admin||rol){el('h3','Moderación');var box=el('div');
var q=await f.getDocs(f.query(f.collection(o.db,'opiniones'),f.where('ok','==',false),f.limit(10)));
if(q.empty)el('p','No hay opiniones pendientes.',box);
q.forEach(function(x){var row=el('div',null,box);el('p',x.data().n+': '+x.data().txt,row);
btn('Aprobar',function(){return f.updateDoc(x.ref,{ok:true}).then(function(){row.remove()})},row);
btn('Borrar',function(){return f.deleteDoc(x.ref).then(function(){row.remove()})},row)})}
if(admin){var m=el('input');m.placeholder='usuario';
[['Hacer moderador',true],['Quitar moderador',false]].forEach(function(a){btn(a[0],async function(){var t=await get(o,'lmc_usuarios',m.value.trim().toLowerCase());if(!t)throw Error('No existe ese usuario.');
await (a[1]?f.setDoc(ref(o,'lmc_roles',t.uid),{rol:'moderador'}):f.deleteDoc(ref(o,'lmc_roles',t.uid)));alert('Hecho.')})})}
el('h3','Eliminar cuenta');el('p','Borra tu perfil, cartas, puntos, historial y opiniones de forma permanente. Las solicitudes e inscripciones enviadas se conservan para la administración.');
btn('Eliminar mi cuenta',async function(){
var t=await u.getIdTokenResult(true);
if(Date.now()-Date.parse(t.authTime)>240000)throw Error('Por seguridad, cierra sesión, vuelve a entrar y repite esto en menos de 4 minutos.');
if(prompt('Escribe ELIMINAR para confirmar')!=='ELIMINAR')return;
var h=await f.getDocs(f.collection(o.db,'lmc_historial',uid,'e'));
for(var x of h.docs)await f.deleteDoc(x.ref);
var lista=['opiniones','lmc_opiniones','lmc_perfil','lmc_top','lmc_album','lmc_juego'];
for(var col of lista){if(await get(o,col,uid).catch(function(){return null}))await f.deleteDoc(ref(o,col,uid))}
if(yo){var w=f.writeBatch(o.db);w.delete(ref(o,'lmc_usuarios',yo.user));w.delete(ref(o,'lmc_publico',uid));await w.commit()}
await u.delete();cerrar();alert('Cuenta eliminada.')});
}

async function ver(name){
var o=await LMCFB.load(),id=await get(o,'lmc_usuarios',name),pub=id&&await get(o,'lmc_publico',id.uid),me=o.auth.currentUser;
d.textContent='';d.className='lmc-ver';d.style.cssText='';
var x=el('button','×',d);x.type='button';x.className='x';x.setAttribute('aria-label','Cerrar');x.onclick=function(){d.close()};
if(!pub||(!pub.publico&&!(me&&me.uid===id.uid)))el('p','Este perfil no existe o es privado.',d);
else{var r=await Promise.all([get(o,'lmc_top',id.uid),get(o,'lmc_perfil',id.uid),get(o,'lmc_opiniones',id.uid)]),t=r[0]||{};
var card=window.LMCPerfil.card(t.n||pub.user,t.f,r[1]);d.appendChild(card);
var u=el('div','@'+pub.user,d);u.className='user';card.querySelector('h3').after(u);
if(r[2])el('blockquote',r[2].txt,d);
var c=el('button','Copiar enlace del perfil',d);c.type='button';c.className='copiar';
var url=location.origin+location.pathname+'?perfil='+pub.user;
c.onclick=function(){navigator.clipboard.writeText(url).then(function(){c.textContent='Enlace copiado'},function(){c.textContent=url})}}
if(!d.open)d.showModal()}
document.head.appendChild(document.createElement('style')).textContent='.lmc-ver{position:fixed;inset:0;margin:auto;height:fit-content;box-sizing:border-box;width:min(92vw,420px);max-height:90vh;overflow:auto;padding:0;border:1px solid #ffffff26;border-radius:18px;background:#141018;color:#fff;text-align:center;font:inherit}\n.lmc-ver::backdrop{background:#000b;backdrop-filter:blur(4px)}\n.lmc-ver .x{position:absolute;top:10px;right:10px;z-index:2;width:34px;height:34px;border:0;border-radius:50%;background:#000a;color:#fff;font-size:1.3rem;line-height:1;cursor:pointer}\n.lmc-ver .pfc{margin:0;border:0;border-radius:0;padding-bottom:18px}.lmc-ver .pfb{height:110px}\n.lmc-ver .user{margin:0 0 8px;opacity:.6}.lmc-ver .pfl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:12px 16px 0}\n.lmc-ver .pfl>*{padding:8px 14px;border:1px solid #ffffff30;border-radius:999px;background:#ffffff0f;color:#fff;text-decoration:none;font-size:.9rem;font-weight:600;transition:translate .4s cubic-bezier(.16,1,.3,1),border-color .3s}\n.lmc-ver .pfl>a:hover{translate:0 -3px;border-color:#e0343c}\n.lmc-ver blockquote{margin:0 16px 14px;padding:12px;border-radius:10px;background:#ffffff0d}\n.lmc-ver .copiar{display:block;box-sizing:border-box;width:calc(100% - 32px);margin:0 16px 18px;padding:12px;border:0;border-radius:10px;background:#c4162f;color:#fff;font:inherit;font-weight:700;cursor:pointer}\n.lmc-ver>p{padding:48px 20px 24px;margin:0}';
document.head.appendChild(document.createElement('style')).textContent='.lmc-cta{display:flex;align-items:center;gap:12px;width:100%;margin-top:16px;padding:12px 14px;border:1px solid #ffffff26;border-radius:12px;background:#ffffff0d;color:#fff;font:inherit;text-align:left;cursor:pointer}\n.lmc-cta:hover{border-color:#e0343c}.lmc-cta>span:nth-child(2){flex:1;font-weight:700}.lmc-cta small{display:block;font-weight:400;opacity:.65;font-size:.8rem}.lmc-cta b{font-size:1.4rem}\n.lmc-info{margin-top:8px;padding:16px;border:1px solid #ffffff26;border-radius:12px;background:#0006;color:#fff;text-align:left;font-size:.92rem}\n.lmc-info[hidden]{display:none}.lmc-info p{margin:0 0 8px;opacity:.8;overflow-wrap:anywhere}\n.lmc-info h3{margin:20px 0 10px;padding-top:16px;border-top:1px solid #ffffff1f;font-size:1.05rem}\n.lmc-info input:not([type=checkbox]){box-sizing:border-box;width:100%;margin:0 0 10px;padding:10px 12px;border:1px solid #ffffff33;border-radius:8px;background:#0008;color:#fff;font:inherit}\n.lmc-info input[type=checkbox]{width:18px;height:18px;margin:0 8px 0 0;accent-color:#e0343c;vertical-align:-3px}.lmc-info label{display:block;margin:0 0 12px}\n.lmc-info button{display:block;box-sizing:border-box;width:100%;margin:0 0 8px;padding:10px 14px;border:1px solid #ffffff33;border-radius:8px;background:#ffffff12;color:#fff;font:inherit;font-weight:600;cursor:pointer}\n.lmc-info button:hover{background:#ffffff24}.lmc-info h3:last-of-type~button{border-color:#ff5a64;background:#e0343c26;color:#ff9aa0}\n.lmc-info :focus-visible,.lmc-cta:focus-visible{outline:2px solid #fff;outline-offset:2px}';
function poner(){
document.querySelectorAll('dialog[open]').forEach(function(m){
var h=m.querySelector('h2,h3');if(!h||!/^(Editar perfil|Edit profile)$/.test(h.textContent.trim())||m.querySelector('.lmc-cta'))return;
var cta=document.createElement('button'),info=document.createElement('div');cta.type='button';cta.className='lmc-cta';info.className='lmc-info';info.hidden=true;
cta.innerHTML='<span aria-hidden="true">👤</span><span>Mi cuenta<small>Usuario, privacidad, sesiones y seguridad</small></span><b aria-hidden="true">›</b>';
cta.setAttribute('aria-expanded','false');
cta.onclick=function(){info.hidden=!info.hidden;cta.setAttribute('aria-expanded',String(!info.hidden));cta.lastChild.textContent=info.hidden?'›':'⌄';if(info.hidden)return;info.textContent='Cargando…';panel(info).catch(function(e){info.textContent='No se pudo cargar tu cuenta: '+e.message})};
LMCFB.load().then(function(o){var u=o.auth.currentUser;if(u&&u.emailVerified&&!m.querySelector('.lmc-cta'))m.append(cta,info)})})}
new MutationObserver(poner).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
var q=new URLSearchParams(location.search).get('perfil');
if(q&&/^[a-z0-9_]{3,20}$/.test(q))ver(q).catch(function(){});
else LMCFB.load().catch(function(){});
})();
