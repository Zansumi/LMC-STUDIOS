/* LMC · utilidades de inicio de sesión (Firebase Auth)
   Arregla el error "Unable to process request due to missing initial state":
   ocurre cuando el navegador (Chrome/Brave con almacenamiento particionado, navegadores
   integrados de Discord/Instagram/TikTok, modo privado…) pierde el sessionStorage entre
   la página y el popup de teamlmc.firebaseapp.com. Esta ayuda:
   1) inicia Auth con persistencias de respaldo (nunca falla si el almacenamiento está bloqueado),
   2) detecta navegadores integrados y avisa ANTES de que la persona se tope con el error,
   3) traduce los errores de Google a un mensaje útil y empuja al método de correo,
   4) envía el correo de verificación con enlace de retorno al sitio (y reintenta sin él). */
(function (w) {
  'use strict';
  var UA = (w.navigator && navigator.userAgent) || '';

  function inApp() {
    return /FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|musical_ly|Twitter|Discord|Telegram|MicroMessenger|; wv\)|GSA\//i.test(UA);
  }

  function storageOk() {
    try {
      var k = '__lmc_t';
      w.sessionStorage.setItem(k, '1'); w.sessionStorage.removeItem(k);
      w.localStorage.setItem(k, '1'); w.localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  }

  /* Opcional: si algún día se sirve /__/auth/ desde tu propio dominio (Cloudflare Worker, ver
     LEEME-LOGIN.md), pon window.LMC_AUTH_PROXY=true y el login deja de ser "de terceros". */
  function config(conf) {
    var c = Object.assign({}, conf);
    if (w.LMC_AUTH_PROXY && w.location && /^https:/.test(w.location.protocol)) c.authDomain = w.location.host;
    return c;
  }

  function initAuth(authM, app) {
    try {
      return authM.initializeAuth(app, {
        persistence: [authM.indexedDBLocalPersistence, authM.browserLocalPersistence,
                      authM.browserSessionPersistence, authM.inMemoryPersistence],
        popupRedirectResolver: authM.browserPopupRedirectResolver
      });
    } catch (e) {
      return authM.getAuth(app); /* ya estaba inicializado */
    }
  }

  var HINT = 'Google no pudo completar el inicio de sesión en este navegador. ' +
             'Usa «Correo y contraseña» aquí abajo (funciona en cualquier navegador)' +
             (inApp() ? ' o abre esta página en Chrome/Safari con ⋮ › «Abrir en el navegador».' : '.');

  /* Devuelve el mensaje para un error de Google, o '' si no hay que mostrar nada. */
  function googleMsg(e) {
    var c = (e && e.code) || '', m = (e && e.message) || '';
    if (c === 'auth/cancelled-popup-request') return '';
    if (/missing initial state|initial state/i.test(m)) return HINT;
    if (c === 'auth/popup-closed-by-user') return 'Se cerró la ventana de Google. Si viste un error o no pasó nada, ' + HINT.charAt(0).toLowerCase() + HINT.slice(1);
    if (c === 'auth/popup-blocked') return 'Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes o usa correo y contraseña.';
    if (c === 'auth/web-storage-unsupported' || c === 'auth/operation-not-supported-in-this-environment' || c === 'auth/internal-error') return HINT;
    if (c === 'auth/unauthorized-domain') return 'Este dominio no está autorizado en Firebase. Avisa al administrador.';
    if (c === 'auth/network-request-failed') return 'Sin conexión. Revisa tu internet.';
    return null; /* null = usa el mensaje genérico de cada página */
  }

  function google(authM, auth) {
    var p = new authM.GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    return authM.signInWithPopup(auth, p);
  }

  /* Correo de verificación con enlace de regreso; si el dominio no está autorizado, reintenta sin él. */
  function verify(authM, user) {
    var url = w.location.origin + w.location.pathname;
    return authM.sendEmailVerification(user, { url: url, handleCodeInApp: false })
      .catch(function (e) {
        if (e && (e.code === 'auth/unauthorized-continue-uri' || e.code === 'auth/invalid-continue-uri' || e.code === 'auth/missing-continue-uri'))
          return authM.sendEmailVerification(user);
        throw e;
      });
  }

  /* Aviso previo (se muestra dentro del cuadro de inicio de sesión). */
  function warning() {
    if (!inApp() && storageOk()) return '';
    return 'Estás en un navegador integrado o con el almacenamiento bloqueado: «Continuar con Google» puede fallar. ' +
           'Usa correo y contraseña, o abre la página en Chrome/Safari.';
  }

  w.LMCAuthKit = { inApp: inApp, storageOk: storageOk, config: config, initAuth: initAuth,
                   google: google, googleMsg: googleMsg, verify: verify, warning: warning };
})(window);
