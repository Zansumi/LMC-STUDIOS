(function(){
var C=window.LMC_FIREBASE||{},G='https://www.gstatic.com/firebasejs/10.14.1/',P=null,dlg=null,mode='in',wait=null;
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function err(e){var c=e&&e.code||'';return({'auth/invalid-credential':'Correo o contraseña incorrectos.','auth/wrong-password':'Correo o contraseña incorrectos.','auth/user-not-found':'Correo o contraseña incorrectos.','auth/email-already-in-use':'Ese correo ya tiene cuenta. Inicia sesión.','auth/weak-password':'La contraseña debe tener al menos 6 caracteres.','auth/invalid-email':'Escribe un correo válido.','auth/popup-blocked':'Tu navegador bloqueó la ventana emergente. Permítela e inténtalo de nuevo.','auth/too-many-requests':'Demasiados intentos. Espera un momento.','auth/network-request-failed':'Sin conexión. Revisa tu internet.','auth/unauthorized-domain':'Este dominio no está autorizado en Firebase (Authentication > Settings > Authorized domains).'})[c]||'Ocurrió un error. Inténtalo de nuevo.'}
function load(){
if(P)return P;
if(!C.apiKey||!C.projectId)return P=Promise.reject(new Error('sin-config'));
P=Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]).then(function(m){
var app=m[0].getApps().length?m[0].getApp():m[0].initializeApp(C),o={au:m[1],fs:m[2],auth:m[1].getAuth(app),db:m[2].getFirestore(app)};
return new Promise(function(ok){var first=true;
m[1].onAuthStateChanged(o.auth,function(u){
document.dispatchEvent(new CustomEvent('lmcauth',{detail:u}));
if(u&&u.emailVerified&&dlg&&dlg.open&&wait){var w=wait;wait=null;dlg.close();w.res(o)}
if(first){first=false;ok(o)}})})});
return P}
function isAdmin(o){var u=o.auth.currentUser;return !!(u&&u.emailVerified&&(C.admins||[]).map(function(x){return String(x).toLowerCase()}).indexOf((u.email||'').toLowerCase())>-1)}
function msg(m,ok){var e=dlg.querySelector('[data-m]');if(e){e.textContent=m;e.className='fbd-m'+(ok?' ok':'')}}
function draw(o){
var u=o.auth.currentUser,b=dlg.querySelector('.fbd-b');
if(u&&!u.emailVerified){b.innerHTML='<h3>Confirma tu correo</h3><p>Te enviamos un enlace de verificación a <b>'+esc(u.email||'')+'</b>. Ábrelo y pulsa «Ya lo confirmé».</p><div class="fbd-r"><button class="btn primary" data-a="ver" type="button">Ya lo confirmé</button><button class="btn ghost" data-a="re" type="button">Reenviar correo</button><button class="btn ghost" data-a="out" type="button">Salir</button></div><p class="fbd-m" data-m></p>';return}
b.innerHTML='<h3>Inicia sesión</h3><p>Para enviar necesitas una cuenta. Entra con Google o con tu correo.</p><button class="btn primary" data-a="g" type="button"><i class="fab fa-google"></i>Continuar con Google</button><p class="fbd-or"><span>o con correo</span></p><form class="fbd-f" data-f novalidate>'+(mode==='up'?'<input name="n" maxlength="30" placeholder="Tu nombre o alias" autocomplete="nickname">':'')+'<input name="e" type="email" placeholder="Correo" autocomplete="email"><input name="p" type="password" placeholder="Contraseña (mínimo 6)" autocomplete="'+(mode==='up'?'new-password':'current-password')+'"><button class="btn ghost" type="submit">'+(mode==='up'?'Crear cuenta':'Entrar')+'</button></form><p class="fbd-sw"><button type="button" class="fbd-l" data-a="sw">'+(mode==='up'?'Ya tengo cuenta':'Crear una cuenta')+'</button>'+(mode==='in'?' · <button type="button" class="fbd-l" data-a="rs">Olvidé mi contraseña</button>':'')+'</p><p class="fbd-m" data-m></p>'}
function build(o){
if(dlg)return;
dlg=document.createElement('dialog');dlg.className='fbd';dlg.setAttribute('aria-label','Iniciar sesión');
dlg.innerHTML='<button class="fbd-x" type="button" aria-label="Cerrar" data-a="x">×</button><div class="fbd-b"></div>';
document.body.appendChild(dlg);
dlg.addEventListener('close',function(){if(wait){var w=wait;wait=null;w.rej(new Error('cancel'))}});
dlg.addEventListener('click',function(e){if(e.target===dlg){dlg.close();return}
var t=e.target.closest('[data-a]');if(!t)return;var a=t.dataset.a,au=o.au,u=o.auth.currentUser;
if(a==='x')dlg.close();
else if(a==='g')au.signInWithPopup(o.auth,new au.GoogleAuthProvider()).catch(function(x){if(x.code!=='auth/popup-closed-by-user'&&x.code!=='auth/cancelled-popup-request')msg(err(x))});
else if(a==='sw'){mode=mode==='in'?'up':'in';draw(o)}
else if(a==='rs'){var em=(dlg.querySelector('[name=e]')||{}).value;if(!em){msg('Escribe tu correo arriba y pulsa de nuevo.');return}au.sendPasswordResetEmail(o.auth,em).then(function(){msg('Te enviamos un correo para restablecer tu contraseña.',1)}).catch(function(x){msg(err(x))})}
else if(a==='out')au.signOut(o.auth).then(function(){draw(o)});
else if(a==='re')au.sendEmailVerification(u).then(function(){msg('Correo reenviado. Revisa también el spam.',1)}).catch(function(x){msg(err(x))});
else if(a==='ver')u.reload().then(function(){return u.getIdToken(true)}).then(function(){if(u.emailVerified){if(wait){var w=wait;wait=null;dlg.close();w.res(o)}else dlg.close()}else msg('Todavía no aparece confirmado. Abre el enlace del correo y vuelve a intentarlo.')}).catch(function(x){msg(err(x))})});
dlg.addEventListener('submit',function(e){if(!e.target.matches('[data-f]'))return;e.preventDefault();
var f=e.target,au=o.au,em=f.e.value.trim(),pw=f.p.value,nm=f.n?f.n.value.trim():'';
if(!em||!pw){msg('Escribe tu correo y tu contraseña.');return}
if(mode==='up'){if(nm.length<2){msg('Escribe un nombre o alias (mínimo 2 caracteres).');return}
au.createUserWithEmailAndPassword(o.auth,em,pw).then(function(c){return au.updateProfile(c.user,{displayName:nm}).then(function(){return au.sendEmailVerification(c.user)}).then(function(){draw(o)})}).catch(function(x){msg(err(x))})}
else au.signInWithEmailAndPassword(o.auth,em,pw).then(function(){draw(o)}).catch(function(x){msg(err(x))})})}
function need(){return load().then(function(o){var u=o.auth.currentUser;if(u&&u.emailVerified)return o;
return new Promise(function(res,rej){build(o);wait={res:res,rej:rej};draw(o);dlg.showModal()})})}
document.addEventListener('lmcauth',function(e){var u=e.detail;document.querySelectorAll('[data-fbwho]').forEach(function(el){el.innerHTML=u?'Sesión: <b>'+esc(u.displayName||u.email||'')+'</b> · <button type="button" class="fbd-l" data-fbout>Salir</button>':'Se te pedirá iniciar sesión al enviar.'})});
document.addEventListener('click',function(e){if(e.target.closest('[data-fbout]'))load().then(function(o){o.au.signOut(o.auth)})});
window.LMCFB={load:load,need:need,isAdmin:isAdmin};
})();
