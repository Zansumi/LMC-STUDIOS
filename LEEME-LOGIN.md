# Error "Unable to process request due to missing initial state"

## Qué pasa
El inicio de sesión con Google abre un popup en `teamlmc.firebaseapp.com`, que es un dominio
distinto al de la web (`lmcstudios.art` / `team-lmc.github.io`). Chrome, Brave, Safari y los
navegadores integrados (Discord, Instagram, TikTok…) separan o bloquean el almacenamiento entre
dominios, así que el popup pierde el "estado inicial" y muestra ese error.

## Ya arreglado en el código
- `assets/js/lmc-auth-kit.js` (en las dos webs): Auth arranca con persistencias de respaldo,
  detecta navegadores integrados y avisa **antes** de intentar Google, traduce el error a un
  mensaje claro que lleva a «Correo y contraseña» (funciona en cualquier navegador) y envía el
  correo de verificación con enlace de regreso a la web.

## Arreglo definitivo (opcional, 10 minutos)
Servir `/__/auth/` desde tu propio dominio para que deje de ser "de terceros":
1. Cloudflare → Workers → crea un Worker con `worker-firebase-auth-proxy.js` (abajo) y añade la
   ruta `lmcstudios.art/__/auth/*` (y otra igual para el otro dominio si usa Cloudflare).
2. Google Cloud Console → APIs y servicios → Credenciales → tu "Web client" →
   *URI de redirección autorizados*: añade `https://lmcstudios.art/__/auth/handler`.
3. En las páginas, antes de cargar `lmc-auth-kit.js`, añade `<script>window.LMC_AUTH_PROXY=true</script>`.
GitHub Pages (`team-lmc.github.io`) no permite proxys: ahí el arreglo del código ya cubre el caso
con correo y contraseña.

```js
// worker-firebase-auth-proxy.js
export default {
  async fetch(req) {
    const u = new URL(req.url);
    u.hostname = 'teamlmc.firebaseapp.com';
    return fetch(new Request(u, req));
  }
}
```
