const CONSENT = {
  _mem:null,
  get(){
    if (this._mem) return this._mem;
    try { const v = localStorage.getItem('lmc-consent'); if (v) return v; } catch(e) {}
    const m = document.cookie.match(/(?:^|; )lmc-consent=([^;]+)/); return m ? m[1] : null;
  },
  set(v){
    this._mem = v;
    try { localStorage.setItem('lmc-consent', v); } catch(e) {}
    try { document.cookie = 'lmc-consent=' + v + '; max-age=31536000; path=/; SameSite=Lax'; } catch(e) {}
    document.dispatchEvent(new Event('lmc-consent'));
  }
};

const ADS = {
  client: 'ca-pub-7069809214987293',
  slot: '',
  pages: ['inicio','servicios','estudio','proyectos']
};
let adsPage = 'inicio', adsPushed = false;
function adsRoute(id){
  if (id) adsPage = id;
  const box = document.getElementById('ad-strip'); if (!box) return;
  const ok = CONSENT.get() === 'all' && ADS.pages.includes(adsPage);
  if (CONSENT.get() === 'all' && !document.getElementById('adsjs')) {
    const t = document.createElement('script'); t.id = 'adsjs'; t.async = true; t.crossOrigin = 'anonymous';
    t.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADS.client;
    t.onerror = () => { t.remove(); box.hidden = true; };
    document.head.appendChild(t);
  }
  if (!ADS.slot) { box.hidden = true; return; }
  box.hidden = !ok;
  if (ok && !adsPushed) {
    adsPushed = true;
    box.innerHTML = '<small>Publicidad</small><ins class="adsbygoogle" data-ad-client="' + ADS.client + '" data-ad-slot="' + ADS.slot + '" data-ad-format="horizontal" data-full-width-responsive="true"></ins>';
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch(e) { box.hidden = true; }
  }
}
function loadTwitter(cb){
  if (CONSENT.get() !== 'all') return false;
  const sc = document.getElementById('twjs');
  if (window.twttr && twttr.widgets) cb();
  else if (!sc) { const t = document.createElement('script'); t.id = 'twjs'; t.async = true; t.src = 'https://platform.twitter.com/widgets.js'; t.onload = cb; t.onerror = () => { t.remove(); }; document.head.appendChild(t); }
  else sc.addEventListener('load', cb, {once:true});
  return true;
}
function twitchEmbed(clip, title){
  if (CONSENT.get() === 'all') return `<iframe src="https://clips.twitch.tv/embed?clip=${encodeURIComponent(clip)}&parent=${encodeURIComponent(location.hostname || 'localhost')}&autoplay=false" title="${title}" loading="lazy" allowfullscreen></iframe>`;
  return `<div class="consent-ph" data-clip="${encodeURIComponent(clip)}" data-title="${title}"><p>Este clip de Twitch está bloqueado hasta que aceptes el contenido de terceros.</p><button type="button" class="btn" data-consent="all">Aceptar y ver</button><a href="https://clips.twitch.tv/${encodeURIComponent(clip)}" target="_blank" rel="noopener">Abrir en Twitch</a></div>`;
}
function ytEmbed(id, title, start){
  const st = start ? +start : 0, open = 'https://www.youtube.com/watch?v=' + encodeURIComponent(id) + (st ? '&t=' + st + 's' : '');
  if (CONSENT.get() === 'all') return `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}${st ? '?start=' + st : ''}" title="${title}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  return `<div class="consent-ph" data-yt="${encodeURIComponent(id)}" data-start="${st || ''}" data-title="${title}"><p>Este video de YouTube está bloqueado hasta que aceptes el contenido de terceros.</p><button type="button" class="btn" data-consent="all">Aceptar y ver</button><a href="${open}" target="_blank" rel="noopener">Abrir en YouTube</a></div>`;
}
(function(){
  const bar = document.getElementById('lmc-consent-bar');
  const show = () => bar.classList.add('show'), hide = () => bar.classList.remove('show');
  if (!CONSENT.get()) show();
  adsRoute();
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-consent]');
    if (b) { CONSENT.set(b.dataset.consent); hide(); return; }
    if (e.target.closest('#lmc-consent-config')) show();
  });
  document.addEventListener('lmc-consent', () => {
    adsRoute();
    if (CONSENT.get() === 'all') {
      loadTwitter(() => window.twttr && twttr.widgets && twttr.widgets.load());
      document.querySelectorAll('.consent-ph[data-yt]').forEach(ph => {
        const t = document.createElement('template'); t.innerHTML = ytEmbed(decodeURIComponent(ph.dataset.yt), ph.dataset.title, ph.dataset.start);
        ph.replaceWith(t.content);
      });
      document.querySelectorAll('.xv').forEach(f => { const b = f.querySelector('.xv-tab[aria-pressed="true"]'); xvShow(f, b ? +b.dataset.i : 0); });
      document.querySelectorAll('.consent-ph[data-clip]').forEach(ph => {
        const f = document.createElement('iframe');
        f.src = 'https://clips.twitch.tv/embed?clip=' + ph.dataset.clip + '&parent=' + encodeURIComponent(location.hostname || 'localhost') + '&autoplay=false';
        f.title = ph.dataset.title; f.loading = 'lazy'; f.allowFullscreen = true;
        ph.replaceWith(f);
      });
    }
  });
})();

const A = 'assets/avatars/';
const G = 'assets/projects/';
const projects = [
  {name:'Coming soon', slug:'coming-soon', soon:true, cat:'Comida', teaser:'C▒▒▒▒▒ ▒▒▒▒▒', blurImg:'assets/teaser.mp4', img:'lmcstudios.png', date:'2099-12-30', dateLabel:'Próximamente', dateNote:'',
   desc:'Teaser Trailer', url:'https://x.com/LMCStudi0s/status/2128200867492856058?a=sfADxk_d1XE7Qu65umg&s=20',
   details:{long:[''], videos:[{src:'assets/teaser.mp4', caption:'Teaser Trailer'}],
     team:[{name:'LMC Studios ™', role:'Equipo de desarrollo', also:['fhideo2o2l','tutoxtv','narell','yokiu','zfrixz']}, {name:'🍀Makipow', role:'Equipo de desarrollo'}, {name:'Minemu Hosting', role:'Hosting oficial'}]}},
  {name:'LMC Boxing', slug:'lmc-boxing', cat:'Eventos', img:'lmc-boxing.png', cardImg:'lmc-boxing-card.mp4', date:'2026-12-30', dateLabel:'30 dic 2026', dateNote:'Fecha', news:true, status:'Próximo evento',
   desc:'Una velada de boxeo en Minecraft traída por Zansumi, TheAndreusPR, LMC Studios y Minemu Hosting para enfrentar a creadores de contenido en un duelo estelar donde arreglen sus diferencias en el ring.',
   credit:'LMC Studios ™', url:'https://x.com/LMCStudi0s/status/2134461536903241966',
   cta:{label:'Inscribir', url:'https://lmcstudios.art/inscripcion/', icon:'fa-solid fa-pen-to-square'},
   details:{
     stats:[{icon:'fa-solid fa-hand-fist', value:'Boxeo', label:'Formato'},{icon:'fa-solid fa-cube', value:'Minecraft', label:'Plataforma'}],
     long:['LMC Boxing es una velada de boxeo en Minecraft, traída por Zansumi, TheAndreusPR, LMC Studios y Minemu Hosting, para enfrentar a creadores de contenido en un duelo estelar y que arreglen sus diferencias en el ring.',
       'El combate usa un método de PvP único, desarrollado por LMC Studios, muy distinto al PvP habitual de Minecraft. Quien quiera pelear debe adaptarse a mecánicas nuevas; el público podrá seguir la velada como espectador con nuestro launcher oficial.'],
     points:["Anunciado con un tráiler oficial en la cuenta de X de LMC Studios, que cierra con la fecha del 30 de diciembre.", "Velada organizada por LMC Studios y traída por Zansumi, TheAndreusPR y Minemu Hosting.", "El evento enfrenta a creadores de contenido en un duelo estelar para arreglar sus diferencias en el ring.", "Usa un sistema de combate propio, desarrollado por el estudio, con mecánicas distintas al PvP normal de Minecraft.", "Inscripciones abiertas para quienes quieran pelear o ser espectadores; seguir las cuentas indicadas en X es indispensable para ser tomado en cuenta.", "Los espectadores entrarán con el LMC Launcher oficial y recibirán las instrucciones al ser seleccionados."],
     xtitle:'Tráiler oficial en X',
     xvideos:[{label:'Tráiler oficial', url:'https://x.com/LMCStudi0s/status/2134461536903241966'}],
     videos:[{src:'assets/avatars/lmc-boxing-trailer.mp4', caption:'Tráiler oficial de LMC Boxing'}],
     links:[{label:'Launcher oficial', url:'/launcher', icon:'fa-solid fa-rocket'}],
     team:[{"name": "Zansumi", "role": "Organización · Traído por"}, {"name": "TheAndreusPR", "role": "Organización · Traído por"}, {"name": "LMC Studios ™", "role": "Producción, desarrollo del sistema de combate y promoción"}, {"name": "Minemu Hosting", "role": "Hosting oficial"}]}},

  {name:'PEDSAFIO', cat:'Eventos', img:'pedaafio2026.png', date:'2026-05-21', dateLabel:'21 may 2026', dateNote:'Inicio', news:true,
   desc:'Evento extremo fanmade basado en DEDSAFIO 3. ¿Crees poder sobrevivir?',
   credit:'LMC Studios ™ y Axolotl Studios', url:'https://x.com/LMCStudi0s/status/2057556127861129547', status:'Evento terminado',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'~40', label:'Jugadores'},{icon:'fa-solid fa-microchip', value:'Forge 1.20.1', label:'Versión'}],
     long:['Un servidor fanmade de la serie Dedsafio que recrea sus novedades y cambios de dificultad. ¿Crees poder sobrevivir?',
       'Idea traída por Axolotl Studios y gestionada promocionalmente por LMC Studios. B4m3, fundador de Axolotl Studios, y LMC Studios lideraron un desarrollo que recreó DEDSAFIO 3 de la forma más fiel posible, con animaciones de muerte, avisos y eventos custom.'],
     points:["Lanzamiento el 21 de mayo de 2026, con un pico de 25 jugadores durante la primera jornada.", "Los cupos se completaron y el evento alcanzó aproximadamente 40 participantes.", "Desarrollado sobre Forge 1.20.1 con mods y datapacks de dominio público, e incorporó animaciones de muerte, avisos y eventos personalizados fieles a DEDSAFIO 3.", "Se detectó una acumulación irregular de tótems por parte de un equipo; se decidió no intervenir para preservar la dinámica competitiva.", "Al día siguiente Axolotl Studios cesó su actividad sin previo aviso y los derechos del nombre pasaron a LMC Studios ™. Con la salida del estudio desarrollador, el evento concluyó."],
     gallery:[{src:'assets/avatars/pedaafio2026.png', caption:'Logo oficial, diseñado por Zansumi'},{src:'assets/HI8lNSAWMAAVFLP.jpg', caption:'Cuando se llenaron los cupos'}],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · diseño del logo y promoción"}, {"name": "B4m3", "role": "Desarrollo · fundador de Axolotl Studios"}, {"name": "Axolotl Studios", "role": "Idea original"}]}},

  {name:'Destruye el Nexus', cat:'Eventos', img:'destruyeelnexus.png', date:'2026-07-12', dateLabel:'12 jul 2026', dateNote:'Finalización',
   desc:'Volvemos a la 1.8 para conquistar el Nexus del equipo rival.',
   credit:'LMC Studios ™', url:'https://x.com/Andreuspf/status/2073634084044120107', status:'Evento terminado',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'10', label:'Pico de jugadores'},{icon:'fa-solid fa-microchip', value:'Paper 1.8', label:'Versión'}],
     long:['El 12 de julio inauguramos el estudio con Destruye el Nexus. Volvimos al pasado, a la 1.8, para intentar conquistar el Nexus del equipo rival.',
       'Fue nuestro primer evento oficial como estudio independiente: una modalidad poco vista en eventos que trajo el aire de nostalgia de la 1.8.'],
     points:["Inauguración del estudio como productora independiente el 12 de julio de 2026, con su primer evento oficial.", "Modalidad Nexus en versión 1.8 (Paper), con plugin desarrollado por un colaborador externo.", "Evento recreativo, sin premios, con un pico de 10 jugadores.", "Producción y promoción a cargo de LMC Studios ™, con hosting oficial de Minemu Hosting."],
     gallery:[{src:'assets/nexo.png', caption:'Archivos de pruebas'}],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · producción y promoción"}, {"name": "Minemu Hosting", "role": "Hosting oficial"}]}},

  {name:'El Jale', slug:'el-jale', cat:'Eventos', img:'el-jale-banner.png', date:'2026-12-21', dateLabel:'21 dic 2026', dateNote:'Finalización', news:true,
   desc:'El Jale ya terminó: Papita21XD ganó la batalla de construcción, en colaboración con Mira Productions.',
   credit:'LMC Studios ™ y Mira Productions', url:'https://www.twitch.tv/videos/2965343142', status:'Evento terminado',
   details:{
     slider:true,
     stats:[{icon:'fa-solid fa-users', value:'30', label:'Pico de jugadores'},{icon:'fa-solid fa-trophy', value:'Papita21XD', label:'Ganador'},{icon:'fa-solid fa-microchip', value:'Paper 1.21.11', label:'Versión'}],
     long:['El Jale, un reload de LMC Battles en colaboración con Mira Productions, ya finalizó. [Papita21XD](https://kick.com/papita21xd) ganó un cupo para [Salvando la Navidad](https://zansumi.github.io/Mira-Productions/#proyecto/salvando-la-navidad) y un cupo de boxeo en [LMC Boxing](https://lmcstudios.art/proyecto/lmc-boxing).',
       'El segundo lugar fue para [Articx2009](https://www.twitch.tv/artic2009pe), con las mejores construcciones.',
       'El evento terminó con un pico de 30 jugadores simultáneos y sin ninguna caída, gracias a la infraestructura de Minemu Hosting.',
       'Quedó guardado en el [Twitch de LMC Studios](https://www.twitch.tv/videos/2965343142) y es el primero de muchos eventos que se transmitirán.',
       'Fue una colaboración con los resultados esperados. Muchas gracias a [Mira Productions](https://zansumi.github.io/Mira-Productions/), seguiremos colaborando.'],
     videos:[{src:'assets/avatars/el-jale-creditos.mp4', caption:'Créditos finales de El Jale'}],
     twitch:{clip:'WimpyAwkwardDolphinGrammarKing-2a4pYHKY9yRSTiRV', caption:'Clip del ganador · Papita21XD'},
     links:[{label:'Mira Productions', url:'https://zansumi.github.io/Mira-Productions/'}],
     gallery:[{src:'assets/avatars/el-jale-puntajes.png', caption:'Puntajes de la ronda 3'},{src:'assets/avatars/el-jale-jugadores.png', caption:'Jugadores en el evento · 36 conectados en la lista'},{src:'assets/avatars/el-jale-banner.png', caption:'Banner oficial de El Jale'},{src:'assets/avatars/el-jale.png', caption:'El Jale · arte oficial'},{src:'assets/avatars/el-jale-collab.png', caption:'El Jale · colaboración'},{src:'assets/avatars/el-jale-logo.png', caption:'Logo de El Jale'}],
     team:[{"name": "Papita21XD", "role": "Ganador · 1.er lugar"}, {"name": "Articx2009", "role": "2.º lugar"}, {"name": "LMC Studios ™", "role": "Equipo de desarrollo · Producción y desarrollo original", "also": ["yokiu"]}, {"name": "Mira Productions", "role": "Producción en colaboración"}, {"name": "Zansumi", "role": "Diseño gráfico"}, {"name": "TheandreusPR", "role": "Desarrollador del plugin original"}, {"name": "Yokiu", "role": "Desarrollador del LMC Launcher"}, {"name": "Minemu Hosting", "role": "Hosting oficial"}]}},

  {name:'LMC Battles', cat:'Eventos', img:'lmc-battles-v2.png', cardImg:'lmc-battles-anim.mp4', flyer:'buildbate2.png', date:'2026-12-17', dateLabel:'17 dic 2026', dateNote:'Finalización',
   desc:'Batalla de construcción, nuestro 2.º evento oficial. El evento ya terminó: los ganadores fueron ElAlas90 y Yegopalth.',
   credit:'LMC Studios ™', url:'https://x.com/LMCStudi0s/status/2082207789443604546', status:'Evento terminado',
   details:{
     slider:true,
     stats:[{icon:'fa-solid fa-users', value:'23', label:'Pico de jugadores'},{icon:'fa-solid fa-microchip', value:'Paper 1.21.11', label:'Versión'},{icon:'fa-solid fa-trophy', value:'ElAlas90 y Yegopalth', label:'Ganadores'}],
     long:['LMC Battles, nuestra batalla de construcción y segundo evento oficial del estudio, ya finalizó. Los ganadores fueron ElAlas90 y Yegopalth, y el tercer lugar fue para Dramauder.','Gracias a todas las personas que participaron y a quienes siguieron el evento. Mantente atento a nuestros próximos anuncios.'],
     points:["Anunciado originalmente para el 1 de agosto de 2026 como segundo evento oficial del estudio.", "Desarrollo completado: mapa de construcción y plugin de la modalidad.", "Relanzamiento en diciembre de 2026 como Build Battle navideño.", "Evento finalizado: ganaron ElAlas90 y Yegopalth, con Dramauder en tercer lugar.", "Los ganadores se llevaron el premio de $3 USD; los comprobantes de envío están más abajo, con los datos personales censurados."],
     videos:[{src:'assets/avatars/lmc-battles-anim.mp4', caption:'Animación de LMC Battles'}, {src:'assets/avatars/battles/creditos-finales.mp4', caption:'Créditos finales de LMC Battles'}],
     gallery:[{src:'assets/avatars/lmc-battles-ganadores.png', caption:'Ganadores de LMC Battles · ElAlas90 y Yegopalth'},{src:'assets/avatars/battles/build-ganadora-elalas90.png', caption:'Build ganadora · ElAlas90'},{src:'assets/avatars/battles/build-ganadora-yegopalth.png', caption:'Build ganadora · Yegopalth'},{src:'assets/avatars/battles/pico-jugadores.png', caption:'Pico máximo de jugadores · 23 en la lista del evento'},{src:'assets/avatars/buildbate2.png', caption:'Flyer oficial · banner anterior · hecho por RelamLOL'},{src:'assets/lmc-battles-logo.png', caption:'Logo de LMC Battles · hecho por RelamLOL'}],
     comments:[
       {src:'assets/avatars/battles/comentario-henry-1.png', caption:'Henry M, ganador del evento, agradece la invitación y la administración'},
       {src:'assets/avatars/battles/comentario-henry-2.png', caption:'Henry M, ganador, junto al anuncio de ganadores del estudio'},
       {src:'assets/avatars/battles/comentario-senario-1.png', caption:'Senario comparte los resultados de la ronda 1 y agradece la invitación'},
       {src:'assets/avatars/battles/comentario-senario-2.png', caption:'Senario cierra el evento y agradece a Zansumi y al estudio'},
       {src:'assets/avatars/battles/comentario-discord-1.png', caption:'Participantes comentando las partidas en el Discord'},
       {src:'assets/avatars/battles/comentario-discord-2.png', caption:'Senario agradece la invitación en el Discord'}],
     proofs:[
       {src:'assets/avatars/battles/premio-comprobante-1.png', caption:'Comprobante de envío del premio · nombre censurado'},
       {src:'assets/avatars/battles/premio-comprobante-2.png', caption:'Comprobante de envío del premio · correo censurado'}],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · Desarrollo original de todo el evento", "also": ["yokiu"]}, {"name": "ElAlas90", "role": "Ganador · 1.er lugar"}, {"name": "Yegopalth", "role": "Ganador · 1.er lugar"}, {"name": "Dramauder", "role": "3.er lugar"}, {"name": "RelamLOL", "role": "Encargado de la parte visual del evento"}, {"name": "Juliokingdom", "role": "Ideas creativas"}, {"name": "TheandreusPR", "role": "Desarrollador del plugin original"}, {"name": "Yokiu", "role": "Desarrollador del LMC Launcher, usado por primera vez en este evento"}, {"name": "Minemu Hosting", "role": "Hosting oficial"}]}},

  {name:'Sin Armadura', slug:'siarmadura', cat:'Entrevistas', img:'sinarmadura.png', date:'2026-12-12', dateLabel:'Inscripciones abiertas', dateNote:'Estado',
   desc:'Entrevistas en Minecraft con TheAndreusPR: una conversación honesta sobre la vida de la comunidad y de los creadores de contenido, dentro y fuera de cámara.',
   credit:'LMC Studios ™', status:'En curso',
   cta:{label:'Inscribir', url:'https://lmcstudios.art/inscripcion/', icon:'fa-solid fa-pen-to-square'},
   details:{
     stats:[{icon:'fa-solid fa-microphone-lines', value:'Entrevistas', label:'Formato'},{icon:'fa-solid fa-cube', value:'Minecraft', label:'Plataforma'}],
     long:['Sin Armadura es la sección de entrevistas de LMC Studios, creada y conducida por TheAndreusPR (Andreus). En cada episodio se sienta frente al micrófono, dentro de Minecraft, con una persona de la comunidad o de la creación de contenido.',
       'Aquí no se habla solo de contenido: la conversación va sobre la vida personal de cada invitado y sobre cómo es dentro y fuera de la creación de contenido. Sin armadura, sin personaje: la persona detrás del nombre.'],
     points:["Nace como una sección de entrevistas creada por TheAndreusPR para LMC Studios, con la idea de conocer a la comunidad y a los creadores de contenido más allá de lo que muestran en sus videos.", "Las conversaciones giran en torno a la vida personal de cada invitado y a cómo es dentro y fuera de la creación de contenido.", "Las entrevistas se graban dentro de Minecraft, con una identidad visual propia: logo, flyer y ambientación creados por el estudio.", "Se publica el episodio piloto en YouTube, con Raulcasual_07 como primer entrevistado, para presentar el formato.", "El proyecto se anuncia y se actualiza en X desde la cuenta de Andreus, y ya cuenta con el episodio 1 en YouTube, con An7hu como entrevistado.", "El episodio 2, con Roger como entrevistado, ya está disponible en YouTube: Roger - Minemu me Cambio la Vida.", "Sigue en curso: las inscripciones están abiertas para quienes quieran ser entrevistados."],
     xtitle:'Publicaciones en X',
     xvideos:[{label:'Publicación 1', url:'https://x.com/Andreuspf/status/2130717533959250243'},{label:'Publicación 2', url:'https://x.com/Andreuspf/status/2131934875548623010'}],
     youtube:[{id:'h00YUQah2cA', start:78, caption:'Episodio piloto · Raulcasual_07'},{id:'T_OMaSd1LM8', caption:'Episodio 1 · An7hu'},{id:'6GT68CKs_ws', start:64, caption:'Episodio 2 · Roger - Minemu me Cambio la Vida'}],
     links:[{label:'Episodio piloto', url:'https://www.youtube.com/watch?v=h00YUQah2cA&t=78s', icon:'fa-brands fa-youtube'},{label:'Episodio 1', url:'https://www.youtube.com/watch?v=T_OMaSd1LM8', icon:'fa-brands fa-youtube'},{label:'Episodio 2', url:'https://www.youtube.com/watch?v=6GT68CKs_ws&t=64s', icon:'fa-brands fa-youtube'}],
     gallery:[{src:'assets/avatars/sinarmadura-flyer.png', caption:'Flyer oficial · con TheAndreusPR'},{src:'assets/avatars/sinarmadura-logo.png', caption:'Logo de Sin Armadura · LMC Studios ™'}],
     team:[{"name": "TheAndreusPR", "role": "Creación y conducción de las entrevistas"}, {"name": "LMC Studios ™", "role": "Producción, identidad visual y promoción"}, {"name": "Minemu Hosting", "role": "Hosting oficial"}, {"name": "Raulcasual_07", "role": "Entrevistado · Episodio piloto"}, {"name": "An7hu", "role": "Entrevistado · Episodio 1"}, {"name": "Roger", "role": "Entrevistado · Episodio 2"}]}},

  {name:'ZanFirxz', cat:'Servidores y networks', img:'zanfrixz.png', date:'2024-04-20', dateLabel:'20 abr 2024', dateNote:'Apertura',
   desc:'Network con skywars, bedwars, survival, pvp y más. Hecha bajo Team LMC.',
   credit:'zFrixz y LMC Studios ™', url:'https://www.tiktok.com/@zanfrix_network', status:'Servidor terminado',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'20', label:'Jugadores simultáneos (aprox.)'},{icon:'fa-solid fa-microchip', value:'Paper 1.20.4', label:'Versión'}],
     long:['Un servidor de minijuegos (skywars, bedwars, survival, pvp y más) hecho fuera del estudio, pero considerado parte de él porque se creó bajo Team LMC Studios, antes de separarse de Team LMC en 2024.',
       'Idea de zFrixz y LMC Studios, motivados por explorar la creación de servidores y eventos. Tras una experiencia poco satisfactoria en otras networks, levantaron la propia sobre el equipo local de LMC Studios.'],
     points:["Apertura el 20 de abril de 2024 como network de minijuegos bajo Team LMC, antecedente directo del estudio.", "Plugins y sistemas personalizados desarrollados por LMC Studios; promoción en TikTok y mediante streamers invitados.", "Alcanzó cerca de 20 jugadores simultáneos, resultado acorde a lo esperado.", "La experiencia consolidó la decisión de crear nuevos proyectos y dio origen a LMC Studios ™.", "El cierre se realizó junto a la comunidad y quedó registrado en un clip."],
     twitch:{clip:'PiercingLightHawkSeemsGood-RIo9-XtNTc6wm2Er', caption:'Clip del cierre del server, por zansumi en Twitch'},
     gallery:[{src:'assets/zanfirxz.png', caption:'El server abierto'}],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · plugins"}, {"name": "zFrixz", "role": "Desarrollo y promoción desde las cuentas oficiales"}, {"name": "hola_qease201", "role": "Builder"}, {"name": "ULIMAN276", "role": "Builder"}]}},

  {name:'SumixCraft', cat:'Servidores y networks', img:'sm.png', date:'2025-11-15', dateLabel:'nov 2025 (aprox.)', dateNote:'Lanzamiento',
   desc:'Network ambiciosa con tienda web, hosting externo y 10 jugadores activos.',
   credit:'zFrixz', url:'https://www.tiktok.com/@sumixcraft', status:'Servidor terminado',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'10', label:'Pico de jugadores activos'},{icon:'fa-solid fa-microchip', value:'Paper 1.21.1', label:'Versión'}],
     long:['Una network que tomó un rumbo raro: se consolidó como uno de los primeros proyectos de Team LMC Studios, incluso antes de OshanZumi, con un presupuesto más grande y hosting externo (no mencionado por exclusividad).',
       'Producido exclusivamente por zFrixz, fue uno de sus primeros trabajos incluidos al estudio por petición suya, con ayuda de un dev, ProgamerYT.'],
     points:["Lanzamiento aproximado en noviembre de 2025, con un mes de actividad.", "Proyecto de gran alcance: tienda web, hosting externo y plugins públicos (warps, tpa, scoreboard).", "Producido por zFrixz con apoyo de ProgamerYT, quien asumió la dirección técnica tras un contratiempo del equipo.", "Cerró por falta de financiamiento para hosting, mapas y configuración; el setup quedó reservado para futuros lanzamientos."],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · dirección y soporte técnico"}, {"name": "ProgamerYT", "role": "Desarrollo y administración"}, {"name": "zFrixz", "role": "Producción, financiación y configuración"}]}},

  {name:'Skyblock de los Panas', cat:'Servidores y networks', img:'image-removebg-preview_4.png', date:'2026-04-13', dateLabel:'13 abr 2026', dateNote:'Evento privado',
   desc:'Servidor privado para amigos y para grabar el primer video oficial de Team LMC.',
   credit:'LMC Studios ™', url:'https://www.youtube.com/watch?v=ehaIvwu6S5o', status:'Evento privado terminado',
   details:{
     stats:[{icon:'fa-solid fa-microchip', value:'Paper 1.21.11', label:'Versión'},{icon:'fa-regular fa-clock', value:'1 día', label:'Activo'}],
     long:['Evento producido totalmente por LMC Studios: un servidor para amigos y para grabar un video de Team LMC. Fue muy chill y se hizo para grabar el primer video oficial con todos los miembros, en su canal de YouTube y en el de Team LMC.',
       'Hosteado por Minemu Hosting y activo un día con los miembros del team.'],
     points:["Evento privado realizado el 13 de abril de 2026, hosteado por Minemu Hosting.", "Texture pack personalizado, banners, voicechat y plugin propio, junto a plugins públicos.", "Concebido para grabar el primer video oficial de Team LMC con todos sus miembros, publicado en YouTube.", "Participaron Spritii y otros integrantes del team.", "El setup queda disponible para su venta o uso en futuros eventos."],
     gallery:[{src:'assets/sky.png', caption:'Pruebas del desarrollo'},{src:'assets/sky.jpg', caption:'Banners y desarrollo'},{src:'assets/sky2.png', caption:'Pruebas del desarrollo'}],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · plugin, banners y producción"}, {"name": "Spritii", "role": "Participante"}, {"name": "Minemu Hosting", "role": "Hosting oficial"}]}},

  {name:'OshanZumi', cat:'Survival y hardcore', img:'oshanzumi.png', date:'2025-12-15', dateLabel:'dic 2025 (aprox.)', dateNote:'Apertura',
   desc:'Nuestro primer evento con mods y plugins: 3 vidas y un mundo enorme.',
   credit:'Oshawott0M y LMC Studios ™', url:'https://www.twitch.tv/videos/2673904387', status:'Evento terminado',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'10', label:'Jugadores activos'},{icon:'fa-regular fa-clock', value:'2 semanas', label:'De actividad'},{icon:'fa-solid fa-microchip', value:'Mohist 1.20.1', label:'Versión'}],
     long:['Evento producido bajo el nombre de Team LMC Studios (hoy LMC Studios) y uno de los primeros proyectos independientes de LMC Studios: un trabajo arduo de un mes creando escenarios únicos para eventos, música custom y más. Funcionó 24/7 con eventos y actividades, 3 vidas y un mundo amplio con datapacks de dungeons y mazmorras.',
       'Gestionado promocionalmente por el estudio a través de X. Según sus comentarios, los jugadores vivieron una experiencia única y de mucho gusto.'],
     points:["Apertura prevista para diciembre de 2025, aprovechando la disponibilidad de la comunidad en vacaciones.", "Dos semanas de actividad continua con 10 jugadores activos.", "Primer evento del estudio con mods y plugins públicos; aportó una experiencia técnica decisiva.", "Hosting financiado por los desarrolladores; logo y piezas promocionales diseñados por LMC Studios.", "Trailer anunciado en X y desarrollo de escenarios documentado en la galería."],
     videos:[{src:'assets/oshansumi.mp4', caption:'El lobby'},{src:'assets/ssstwitter.com_1792110105564.mp4', caption:'Trailer anunciado en X'}],
     gallery:[{src:'assets/sohjamzumi.png', caption:'Desarrollo de escenarios'},{src:'assets/Proyecto_nuevo.png', caption:'Promocional'},{src:'assets/oshanzumi.png', caption:'Promocional'}],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · logo y promocionales"}, {"name": "Oshawott0M", "role": "Desarrollo"}]}},

  {name:'Hardcore Of Elite', cat:'Survival y hardcore', img:'logo2he.png', date:'2026-01-20', dateLabel:'20 ene 2026', dateNote:'Finalización',
   desc:'Hardcore semi vanilla con mobs e ítems custom, hecho en una semana.',
   credit:'Alicia_usu', url:'https://www.tiktok.com/@alicia_usu/video/7598013922939112716', status:'Evento terminado',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'20', label:'Pico de jugadores'},{icon:'fa-solid fa-trophy', value:'Santi', label:'Ganador · 5 USD'}],
     long:['Idea traída por Alicia_USU (Manuytgm): un proyecto hardcore semi vanilla con mobs e ítems custom, hecho con plugins por el equipo de desarrolladores del estudio. Un formato al que el estudio volvía y que resultó una experiencia única en su ámbito.',
       'Alicia gestionó la promoción por TikTok con un gran resultado, y el servidor se completó en tiempo récord: una semana.'],
     points:["Finalizó el 20 de enero de 2026, como última colaboración con su creadora.", "Desarrollado solo con plugins públicos, como ItemsAdder, con eventos constantes: invasiones zombie, PvE, guerras de clanes y sistema de tickets.", "Resultó ganador Santi, último jugador en pie, con un premio de 5 USD aportado por la creadora.", "El servicio se ofreció gratis como promoción; el setup y la programación se conservan para futuros eventos o venta."],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · plugins y logo"}, {"name": "zFrixz", "role": "Desarrollo"}, {"name": "ProgamerYT", "role": "Desarrollo"}, {"name": "Alicia_USU", "role": "Ideas creativas y promoción (Manuytgm)"}, {"name": "Santi", "role": "Ganador del evento"}]}},

  {name:'EXODO SMP', cat:'Survival y hardcore', img:'a (1).png', date:'2026-03-15', dateLabel:'mar 2026', dateNote:'Finalización',
   desc:'SMP hardcore con pvp, cambios de dificultad y streamers.',
   credit:'LMC Studios ™', url:'https://x.com/Andreuspf/status/2033276977755377756', status:'Evento terminado',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'20', label:'Pico de jugadores'},{icon:'fa-solid fa-microchip', value:'Forge 1.21.1', label:'Versión'},{icon:'fa-regular fa-clock', value:'3 días', label:'De duración'}],
     long:['Evento SMP hardcore con pvp, eventos, cambios de dificultad y cosas custom, producido y promocionado por LMC Studios junto a varios streamers que se enfrentaban entre sí.',
       'Con el respaldo de Minemu Hosting para el servidor. LMC Studios ayudó en el diseño de logotipos y la organización.'],
     points:["Desarrollado en Forge 1.21.1 con mods públicos y elementos personalizados.", "Picos de 20 jugadores durante 3 días; finalizó en marzo de 2026.", "LMC Studios colaboró con el diseño de logotipos y la organización; servidor respaldado por Minemu Hosting."],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · producción, desarrollo y logotipos"}, {"name": "Minemu Hosting", "role": "Hosting oficial"}]}},

  {name:'LMC Project', cat:'Survival y hardcore', img:'logo.png', date:'2026-04-27', dateLabel:'27 abr 2026', dateNote:'Apertura', news:true,
   desc:'Survival custom con crossplay Java y Bedrock, misiones y minijuegos.',
   credit:'LMC Studios ™', url:'https://x.com/LMCStudi0s/status/2049005507633979520', status:'Evento terminado',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'20', label:'Pico de jugadores'},{icon:'fa-solid fa-microchip', value:'Paper 1.21.11', label:'Versión'}],
     long:['Un survival custom que abrió sus puertas el 27 de abril, producido y promocionado por LMC Studios para divertir a las comunidades de los streamers invitados. Uno de los proyectos más ambiciosos del estudio.',
       'Con presupuesto de LMC Studios y zFrixz, y hosting pagado por ellos.'],
     points:["Apertura el 27 de abril de 2026 con crossplay entre Java y Bedrock y sistema de rangos.", "Modalidades adicionales (TNT Tag, Luz Verde Luz Roja), sistema de misiones e imágenes en tabulador y scoreboard.", "Picos de hasta 20 jugadores; presupuesto y hosting financiados por el propio equipo.", "Programación con apoyo de zFrixz; el avance queda documentado en la galería."],
     gallery:[{src:'assets/lmcpr.png', caption:'Pruebas del desarrollo'},{src:'assets/image.png', caption:'Pruebas del desarrollo'}],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · plugins y setup"}, {"name": "zFrixz", "role": "Programación"}]}},

  {name:'Team LMCraft Roleplay', cat:'Roleplay y experiencias', img:'TEAM LMC NEW - 2026.png', date:'2026-03-30', dateLabel:'30 mar 2026', dateNote:'Finalización',
   desc:'Serie de roleplay con mods, estadio gigante y mini ciudad. Inconclusa.',
   credit:'LMC Studios ™', url:'https://x.com/team__lmc/status/2038030653686501456', status:'Serie terminada',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'~5', label:'Jugadores'},{icon:'fa-solid fa-microchip', value:'Mohist 1.20.1', label:'Versión'}],
     long:['TeamLMCraft, una serie de roleplay con mods y cosas interesantes presentada por LMC Studios y zFrixz. Quedó inconclusa por falta de actividad y compromiso de los participantes; se desarrolló con rapidez reutilizando mods y el setup de OshanZumi.',
       'No logró avanzar mucho y se decidió cerrar y seguir guardando el setup.'],
     points:["Mapa con estadio de eventos y una mini ciudad con vehículos y locales funcionales.", "Reutilizó el setup y los mods de OshanZumi (Mohist 1.20.1), con unos 5 jugadores.", "Cerrada el 30 de marzo de 2026 por falta de actividad; el setup se conserva."],
     links:[{label:'Ver preview en X', url:'https://x.com/team__lmc/status/2038030653686501456/video/1', icon:'fa-brands fa-x-twitter'}],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · presentación, mapa y setup"}, {"name": "zFrixz", "role": "Presentación y coordinación"}, {"name": "Oshawott0M", "role": "Setup base (OshanZumi)"}]}},

  {name:'DeadLands SMP', cat:'Roleplay y experiencias', img:'COMISION_ANDREUS_WASA.png', date:'2026-05-17', dateLabel:'17 may 2026', dateNote:'Finalización', news:true,
   desc:'SMP de lore y roleplay dirigido por TheandreusPR, con mes y medio de duración y cine comunitario incluido.',
   credit:'TheandreusPR (dirección e idea original) y LMC Studios ™', url:'https://x.com/DeadLandsSMP/status/2055123133535867182', status:'Evento terminado',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'20', label:'Pico de jugadores'},{icon:'fa-regular fa-clock', value:'1.5 meses', label:'De duración'},{icon:'fa-solid fa-microchip', value:'Mohist 1.21.1', label:'Versión'}],
     long:['Dirigido y con idea original de TheandreusPR, este evento fue hecho por LMC Studios como iniciativa de nuevos proyectos en el estudio, de los primeros en concretarse y con una duración de mes y medio. Lore, roleplay y una experiencia inmersiva con mods gratuitos, producida por LMC Studios.',
       'Con aportaciones de Santiagovlog, que ayudó a LMC Studios a convertirlo en un servidor muy entretenido: cumpleaños, series en un cine comunitario y más. Marcó un antes y un después en el estudio.'],
     points:["Idea original y dirección de TheandreusPR, con aportes de Juliokingdom, ElMarcoPlays y LMC Studios; concluyó el 17 de mayo de 2026 tras mes y medio de actividad.", "Migrado de Mohist 1.20.1 a 1.21.1 con apoyo de Santiagovlog; modpack optimizado por Raulcasual_07.", "El costo del host contó con el respaldo económico de Emcant.", "Picos de 20 jugadores simultáneos, con hosting de Minemu Hosting y promoción desde @DeadLandsSMP en X.", "Fue uno de los proyectos más grandes del estudio hasta ser superado por ZOULCRAFT."],
     links:[{label:'Cine comunitario', url:'https://x.com/LMCStudi0s/status/2056803443797360729/video/1', icon:'fa-brands fa-x-twitter'},{label:'Créditos finales', url:'https://x.com/LMCStudi0s/status/2056226683246563512/video/1', icon:'fa-brands fa-x-twitter'}],
     team:[{"name": "TheandreusPR", "role": "Director e idea original"}, {"name": "LMC Studios ™", "role": "Equipo de desarrollo · producción, dirección y migración"}, {"name": "Juliokingdom", "role": "Idea original"}, {"name": "ElMarcoPlays", "role": "Idea original"}, {"name": "Santiagovlog", "role": "Apoyo en desarrollo y dinámicas"}, {"name": "Raulcasual_07", "role": "Optimización del modpack"}, {"name": "Emcant", "role": "Apoyo económico"}, {"name": "Minemu Hosting", "role": "Hosting oficial"}]}},

  {name:'ZOULCRAFT', cat:'Eventos', img:'zoulcraft.gif', date:'2026-10-09', dateLabel:'9 oct 2026', dateNote:'Finalización', news:true, status:'Evento terminado',
   desc:'Evento de supervivencia en el que 60 participantes compiten por sobrevivir a una invasión zombie.',
   credit:'LMC Studios ™', url:'https://x.com/LMCStudi0s/status/2105026597166125064',
   details:{
     stats:[{icon:'fa-solid fa-users', value:'60', label:'Participantes'},{icon:'fa-solid fa-trophy', value:'hola_qease201', label:'Ganador · 5 USD'}],
     long:['Evento de supervivencia en el que 60 participantes compiten por sobrevivir a una invasión zombie. Producido por LMC Studios ™. Nos brindó una gran exposición como estudio.',
       'Uno de los mayores eventos de LMC Studios como estudio independiente, desarrollado completamente por su equipo, con libertad creativa y una recreación inspirada en Hardcore Z 2 del creador de contenido Farfadox.'],
     points:["Plugins propios: libro de revivición y sistema de muertes personalizado.", "Desarrollo completado en 10 horas gracias a una planificación ajustada.", "De 140 formularios recibidos se seleccionaron 60 participantes; el servidor superó los 80 jugadores.", "Banners, flyers y anuncios en directo de cada tanda de participantes, a cargo de LMC Studios.", "Finalizó el 9 de octubre: hola_qease201 resistió hasta el final, sin equipo, y ganó 5 USD. Hosting oficial de Minemu Hosting."],
     videos:[{src:'assets/zoulcraftprsentacion.mp4', caption:'Presentación del evento'}],
     gallery:[{src:'assets/zoulcraft.png', caption:'Jugadores en el evento'},{src:'assets/estas invitado2.png', caption:'Invitación personalizada'},{src:'assets/zoulcraft2renders.png', caption:'Logo oficial del evento'}],
     team:[{"name": "LMC Studios ™", "role": "Equipo de desarrollo · plugins y promocionales"}, {"name": "Farfadox", "role": "Inspiración (Hardcore Z 2)"}, {"name": "hola_qease201", "role": "Ganador del evento"}, {"name": "Minemu Hosting", "role": "Hosting oficial"}]}},

];
projects.sort((a,b) => b.date.localeCompare(a.date));

const slugify = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
projects.forEach(p => p.slug = p.slug || slugify(p.name));
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* textos y unión LMC Battles + El Jale */
const TEXTOS = {"zanfirxz": [["Team LMC Network fue una network de minijuegos creada por Zansumi y zFrixz. Entre sus modalidades se encontraban SkyWars, BedWars, Survival y PvP, entre otras.", "Aunque fue desarrollada antes de la existencia de LMC Studios, forma parte de los antecedentes del estudio por la participación de personas que posteriormente continuarían trabajando juntas bajo ese nombre."], ["La idea surgió de zFrixz y del interés por explorar la creación de servidores y eventos propios. Esta iniciativa tomó fuerza después de algunas experiencias poco satisfactorias en otras networks, lo que impulsó la decisión de desarrollar una plataforma propia.", "La network abrió el 20 de abril de 2024 como un servidor de minijuegos. Durante su desarrollo se trabajó en plugins y sistemas personalizados, además de realizar promoción mediante TikTok e invitar a distintos streamers.", "El servidor llegó a reunir cerca de 20 jugadores simultáneos. La experiencia permitió al equipo explorar la administración de una network propia y contribuyó a consolidar el interés por desarrollar nuevos proyectos.", "Finalmente, la network cerró junto a su comunidad. Un clip de aquella etapa quedó conservado como parte de su registro histórico."]], "sumixcraft": [["Sumixcraft fue uno de los primeros proyectos de network desarrollados por zFrixz. Aunque LMC Studios todavía no existía durante su realización, se conserva dentro del archivo histórico por la participación de personas que posteriormente formarían parte del equipo y continuarían trabajando juntas bajo el nombre de LMC Studios."], ["El proyecto se lanzó aproximadamente en noviembre de 2025 y permaneció activo durante cerca de un mes. Fue producido exclusivamente por zFrixz, con el apoyo técnico de ProgamerYT, quien también asumió la dirección técnica después de un contratiempo durante el desarrollo.", "La network contó con hosting externo, una tienda web y plugins públicos para funciones como warps, TPA y scoreboard. El proyecto dispuso de un presupuesto mayor que otros trabajos de aquella etapa.", "Finalmente, la falta de financiamiento para mantener el hosting, los mapas y las configuraciones llevó al cierre de la network. El setup quedó reservado."]], "oshanzumi": [["OshanZumi fue uno de los primeros proyectos independientes vinculados a personas que posteriormente formarían parte de LMC Studios. Consistió en una experiencia de supervivencia con ambientación propia, escenarios diseñados para el proyecto y música personalizada.", "Aunque LMC Studios todavía no participaba como estudio formal en esta etapa, OshanZumi forma parte de sus antecedentes por la participación de personas que continuarían colaborando bajo el nombre de LMC Studios."], ["La preparación del proyecto tomó aproximadamente un mes. El servidor estaba diseñado para permanecer activo las 24 horas e incluía eventos, actividades, un sistema de tres vidas, un mundo amplio y datapacks con dungeons y mazmorras.", "Su apertura estaba prevista para diciembre de 2025 y permaneció activo durante aproximadamente dos semanas, con alrededor de 10 jugadores activos.", "El proyecto utilizó mods y plugins públicos. También contó con promoción en X y, de acuerdo con los comentarios recibidos, los jugadores disfrutaron de la experiencia.", "El hosting fue financiado por los desarrolladores. El logotipo y las piezas promocionales formaron parte del trabajo del equipo, mientras que el tráiler fue anunciado en X. Los escenarios quedaron documentados en la galería."]], "hardcore-of-elite": [["Este proyecto surgió a partir de una idea de Alicia_USU (Manuytgm) y consistió en un servidor hardcore semivainilla, complementado con mobs e ítems personalizados. El equipo de desarrollo del estudio trabajó en la preparación de plugins y sistemas para ampliar las posibilidades de la experiencia."], ["El servidor quedó preparado en aproximadamente una semana. La promoción se realizó principalmente a través de TikTok, mediante Alicia_USU, y obtuvo buenos resultados.", "La experiencia incorporó plugins públicos como ItemsAdder, además de eventos de invasiones zombie, actividades PvE, guerras entre clanes y un sistema de tickets.", "El servidor finalizó el 20 de enero de 2026. Santi se convirtió en el último jugador en pie y obtuvo el premio de 5 USD, aportado por la creadora.", "El servicio se proporcionó de manera gratuita como parte de una colaboración promocional. Tanto el setup como la programación quedaron conservados para futuros eventos o una posible venta."]], "exodo-smp": [["EXODO SMP fue un servidor de supervivencia con dificultad hardcore, PvP, eventos y diferentes modificaciones personalizadas a la experiencia de juego. Fue producido y promocionado por LMC Studios junto a varios creadores de contenido."], ["El servidor se desarrolló para Forge 1.21.1, utilizando mods públicos y elementos personalizados. Minemu Hosting proporcionó el alojamiento.", "Durante sus tres días de actividad, el proyecto alcanzó picos de aproximadamente 20 jugadores simultáneos. LMC Studios colaboró en la creación de los logotipos y en la organización del servidor.", "El proyecto terminó en marzo de 2026."]], "team-lmcraft-roleplay": [["TeamLMCraft fue una serie de roleplay con mods y elementos personalizados, presentada por LMC Studios y zFrixz. El proyecto buscaba desarrollar una experiencia de juego compartida dentro de un entorno modificado."], ["El servidor se preparó en un periodo reducido, reutilizando mods y parte del setup de OshanZumi. El mapa contaba con un estadio y una pequeña ciudad que incluía vehículos y locales funcionales.", "El proyecto funcionó sobre Mohist 1.20.1 y llegó a reunir aproximadamente cinco jugadores. Sin embargo, la falta de actividad y compromiso impidió que la serie pudiera continuar.", "TeamLMCraft cerró el 30 de marzo de 2026. El setup se conservó para posibles usos posteriores."]], "skyblock-de-los-panas": [["Este proyecto consistió en la preparación de un servidor privado para integrantes y amigos de Team LMC. Su objetivo principal fue realizar una sesión de juego y grabar el primer video oficial del equipo."], ["La producción estuvo a cargo de LMC Studios y se llevó a cabo el 13 de abril de 2026. El servidor permaneció activo durante un día y contó con el servicio de hosting de Minemu Hosting.", "Para la sesión se prepararon distintos elementos personalizados, entre ellos un texture pack, banners, voicechat y un plugin propio, además de otros plugins públicos. Entre los participantes estuvo Spritii, junto con otros integrantes del equipo.", "Una vez finalizada la actividad, el setup quedó conservado para su posible utilización en futuros eventos o para ponerse a la venta."]], "lmc-project": [["LMC Project fue un servidor de supervivencia personalizado, producido y promocionado por LMC Studios para las comunidades de distintos creadores de contenido invitados. El proyecto abrió sus puertas el 27 de abril de 2026 y buscó reunir a estas comunidades en un mismo entorno de juego.", "La propuesta incorporó compatibilidad entre Java y Bedrock, sistemas de progresión, misiones y modalidades adicionales, con el objetivo de ofrecer una experiencia distinta a la de un servidor survival convencional."], ["LMC Project fue una de las producciones de mayor alcance del estudio durante aquella etapa. El proyecto contó con presupuesto de LMC Studios y zFrixz, quienes también asumieron los gastos del alojamiento.", "El servidor abrió el 27 de abril de 2026 con compatibilidad para jugadores de Java y Bedrock. Entre sus características se incluyeron un sistema de rangos, modalidades como TNT Tag y Luz Verde, Luz Roja, un sistema de misiones y elementos visuales personalizados para el tabulador y el scoreboard.", "La programación contó con el apoyo de zFrixz, mientras que LMC Studios se encargó de la producción, promoción y organización general.", "Durante su actividad, el proyecto alcanzó picos de aproximadamente 20 jugadores simultáneos. Su desarrollo quedó documentado mediante capturas y materiales conservados en la galería del estudio."]], "deadlands-smp": [["DeadLands SMP fue un proyecto de supervivencia y roleplay dirigido originalmente por TheAndreusPR y realizado por LMC Studios como parte de una iniciativa para desarrollar nuevos proyectos. Su propuesta combinó modificaciones, lore y actividades comunitarias para construir una experiencia compartida entre sus participantes."], ["El proyecto tuvo un periodo de desarrollo de aproximadamente un mes y medio y concluyó el 17 de mayo de 2026. En su realización participaron Juliokingdom, ElMarcoPlays y LMC Studios.", "Durante su desarrollo, el servidor migró de Mohist 1.20.1 a la versión 1.21.1, con la ayuda de Santiagovlog. Raulcasual_07 colaboró en la optimización del modpack.", "Entre las actividades realizadas se incluyeron celebraciones de cumpleaños y proyecciones de series en un cine comunitario, además de otras dinámicas dentro del servidor.", "DeadLands SMP alcanzó picos de aproximadamente 20 jugadores simultáneos. El alojamiento fue proporcionado por Minemu Hosting, mientras que Emcant brindó apoyo económico para cubrir el costo del hosting de respaldo.", "Fue uno de los proyectos de mayor escala del estudio durante aquella etapa, hasta que posteriormente ZOULCRAFT lo superó."]], "pedsafio": [["PEDSAFIO fue un servidor fanmade inspirado en la serie DEDSAFIO 3, concebido para recrear sus novedades, mecánicas y nivel de dificultad dentro de Minecraft. La idea fue presentada por Axolotl Studios, mientras que LMC Studios participó en la gestión y promoción del proyecto."], ["B4m3, fundador de Axolotl Studios, y LMC Studios lideraron el desarrollo de una experiencia basada en DEDSAFIO 3. El servidor incorporó animaciones de muerte, avisos y eventos personalizados para recrear distintos elementos de la serie.", "El proyecto se lanzó el 21 de mayo de 2026, utilizando Forge 1.20.1 y mods y datapacks públicos. Durante su primera jornada alcanzó un máximo de 25 jugadores simultáneos. Los cupos se completaron y se contó con aproximadamente 40 participantes.", "Durante el desarrollo de la partida se presentó una acumulación irregular de tótems por parte de uno de los equipos. La organización decidió no intervenir para preservar la dinámica del evento.", "Al día siguiente, Axolotl Studios cesó su actividad sin previo aviso. Posteriormente, los derechos del nombre pasaron a LMC Studios™ y el evento concluyó."]], "destruye-el-nexus": [["Destruye el Nexus fue un evento de Minecraft basado en la modalidad clásica de la versión 1.8, en la que los equipos debían enfrentarse con el objetivo de conquistar y destruir el Nexus rival.", "El proyecto marcó el primer evento oficial de LMC Studios como estudio independiente, durante la inauguración de esta etapa el 12 de julio de 2026."], ["La propuesta buscó recuperar una modalidad menos habitual dentro de los eventos de aquella etapa, retomando la experiencia y la nostalgia del PvP de Minecraft 1.8.", "El servidor fue preparado sobre Paper 1.8 y contó con un plugin de modalidad desarrollado por un colaborador externo. La actividad tuvo un enfoque recreativo y no contempló premios.", "Durante el evento se alcanzó un máximo de 10 jugadores simultáneos. La producción y promoción estuvieron a cargo de LMC Studios™, mientras que el alojamiento fue proporcionado por Minemu Hosting."]], "zoulcraft": [["Este evento reunió a 60 participantes en una competencia de supervivencia frente a una invasión zombie. Producido por LMC Studios™, el proyecto tomó como inspiración Hardcore Z 2, de Farfadox."], ["Debido a la planificación ajustada, el desarrollo y la preparación del evento se llevaron a cabo en aproximadamente 10 horas. Durante el periodo de inscripción se recibieron 140 formularios, de los cuales fueron seleccionados 60 participantes.", "Para complementar la experiencia se desarrollaron plugins propios, entre ellos un libro de revivificación y un sistema personalizado de muertes. Durante la actividad, el servidor llegó a superar los 80 jugadores conectados.", "LMC Studios también estuvo a cargo de la preparación de banners, flyers y anuncios en directo, organizados por tandas para coordinar la participación.", "El evento finalizó el 9 de octubre de 2026. hola_qease201 logró resistir hasta el final sin equipo y obtuvo el premio de 5 USD.", "El alojamiento del servidor fue proporcionado por Minemu Hosting."]], "siarmadura": [["Sin Armadura es una sección de entrevistas de LMC Studios, creada y conducida por TheAndreusPR. El proyecto consiste en realizar conversaciones dentro de Minecraft con integrantes de la comunidad y creadores de contenido, buscando conocer sus experiencias, trayectorias y aspectos personales más allá de su presencia en internet.", "Su concepto se resume en una idea: «Sin armadura, sin personaje»."], ["Para dar forma al proyecto, LMC Studios desarrolló su identidad visual, incluyendo el logotipo, el flyer y la ambientación utilizada durante las entrevistas.", "La producción comenzó con un episodio piloto junto a Raulcasual_07. Posteriormente se publicó el primer episodio con An7hu y el segundo con Roger, bajo el título «Roger - Minemu me Cambio la Vida».", "Los anuncios y las actualizaciones del proyecto también fueron compartidos desde la cuenta de X de TheAndreusPR."]], "lmc-battles": [["LMC Battles fue un evento de construcción en Minecraft y el segundo evento oficial del estudio. Su dinámica se centró en la creación de construcciones dentro de una modalidad desarrollada específicamente para la competencia."], ["El proyecto fue anunciado inicialmente para el 1 de agosto de 2026. Como parte de su preparación, se desarrolló un mapa propio y un plugin diseñado para implementar la modalidad de construcción.", "ElAlas90 y Yegopalth obtuvieron los primeros lugares, mientras que Dramauder consiguió el tercer puesto. El premio del primer lugar fue de 3 USD. Los comprobantes de envío se conservaron para la página del evento, con la información personal debidamente censurada.", "En diciembre de 2026, la modalidad fue retomada mediante un reload con temática navideña, realizado en colaboración con Mira Productions bajo el nombre de El Jale."]], "lmc-boxing": [["LMC Boxing es una velada de boxeo dentro de Minecraft, presentada por Zansumi, TheAndreusPR, LMC Studios y Minemu Hosting. Su concepto consiste en enfrentar a creadores de contenido en el ring para resolver sus diferencias mediante combates.", "El evento contará con un sistema de PvP desarrollado por LMC Studios, cuyas mecánicas se diferencian considerablemente del combate tradicional de Minecraft. Tanto los boxeadores como los espectadores podrán participar de esta experiencia; el público tendrá acceso mediante el launcher oficial."], ["El proyecto fue anunciado a través de un tráiler oficial publicado en la cuenta de X de LMC Studios. La convocatoria contempla inscripciones tanto para los participantes de los combates como para quienes deseen asistir como espectadores.", "Para ser considerados, los espectadores deberán seguir las cuentas indicadas en la convocatoria. Las personas seleccionadas recibirán las instrucciones correspondientes y utilizarán el LMC Launcher oficial para acceder al evento.", "La velada está programada para el 30 de diciembre de 2026."]], "el-jale": [["El Jale fue un evento de construcción en Minecraft realizado como un reload de LMC Battles, en colaboración con Mira Productions. Esta edición retomó la estructura del evento original, incorporando una nueva identidad y una temática centrada en la construcción."], ["Para esta edición se reutilizó la base de LMC Battles, adaptándola a la nueva propuesta y a la colaboración con Mira Productions.", "[Papita21XD](https://kick.com/papita21xd) obtuvo el primer lugar, con lo que consiguió un cupo para [Salvando la Navidad](https://zansumi.github.io/Mira-Productions/#proyecto/salvando-la-navidad), evento de Mira Productions, y otro para LMC Boxing. El segundo lugar fue para [Articx2009](https://www.twitch.tv/artic2009pe), quien destacó por sus construcciones.", "El evento alcanzó un máximo de 30 jugadores simultáneos y se desarrolló sin caídas del servidor, gracias al servicio de hosting proporcionado por Minemu Hosting.", "La transmisión quedó registrada en el [canal de Twitch de LMC Studios](https://www.twitch.tv/videos/2965343142). Más información sobre la colaboración en [Mira Productions](https://zansumi.github.io/Mira-Productions/)."]]};
const slugDe = p => p.slug || p.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
(function(){
  projects.forEach(p => { const t = TEXTOS[slugDe(p)]; if (!t) return; p.details = p.details || {}; p.details.long = t[0]; p.details.points = t[1]; p.details.whole = true; p.desc = t[0][0]; });
})();
// El Jale comparte ficha con LMC Battles: no sale como tarjeta aparte
const JALE = projects.splice(projects.findIndex(p => slugDe(p) === 'el-jale'), 1)[0];
Object.assign(projects.find(p => slugDe(p) === 'lmc-battles'), {slug:'lmc-battles', name:'LMC Battles y El Jale', news:true});
const teaserHTML = (p, cls) => p.teaser ? `<span class="teaser-name${cls ? ' ' + cls : ''}" role="img" aria-label="Nombre del evento, oculto en parte">${[...p.teaser].map(c => c === ' ' ? '<span class="sp" aria-hidden="true"></span>' : `<span class="${c === '▒' ? 'off' : 'on'}" aria-hidden="true">${esc(c)}</span>`).join('')}</span>` : '';

function isVid(s){return /\.(mp4|webm|mov)(\?|#|$)/i.test(s)}
function bgUrl(s){return isVid(s) ? 'none' : `url('${s}')`}
function mediaTag(s, alt, lazy){return isVid(s)
  ? `<video src="${s}" autoplay muted loop playsinline preload="${lazy ? 'metadata' : 'auto'}" aria-label="${esc(alt)}"></video>`
  : `<img src="${s}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''}>`}
const grid = document.getElementById('grid');
projects.forEach(p => {
  const el = document.createElement('article');
  el.className = 'card' + (p.censored ? ' censored' : '') + (p.soon ? ' soon-card' : '');
  el.dataset.cat = p.cat; el.dataset.date = p.date;
  el.innerHTML =
    `<div class="media${p.blurImg ? ' blur' : ''}" style="--bg:${bgUrl(encodeURI(p.blurImg || A + (p.cardImg || p.img)))}">${mediaTag(encodeURI(p.blurImg || A + (p.cardImg || p.img)), 'Imagen de ' + p.name, true)}</div>
     <div class="body">
       ${p.status ? `<span class="status"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${esc(p.status)}</span>` : ''}
       <span class="cat">${esc(p.cat)} <span class="date">· ${esc(p.dateLabel)}</span></span>
       <h3>${esc(p.name)}</h3>${teaserHTML(p, 'sm')}
       <p class="brief">${esc(p.desc.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚ¿¡])/)[0])}</p>
       <a class="more" href="/proyecto/${p.slug}" aria-label="Ver detalles: ${esc(p.name)}">Clic para más detalles<i class="fa-solid fa-arrow-right"></i></a>
     </div>`;
  grid.appendChild(el);
});

(function(){
  const box = document.getElementById('evt-box'), tabs = document.getElementById('evt-tabs'), stage = document.getElementById('evt-stage');
  if (!box) return;
  const list = projects.filter(p => p.cat === 'Eventos' && !p.news && !p.censored && !p.soon);
  if (!list.length) { box.hidden = true; return; }
  tabs.innerHTML = list.map((p, i) =>
    `<button type="button" class="evt-tab" role="tab" id="evt-t${i}" data-i="${i}" aria-selected="false" aria-controls="evt-stage" tabindex="-1">${p.censored ? 'Próximamente' : esc(p.name)}</button>`).join('');
  const tabEls = [...tabs.children];
  function panel(p){
    const img = encodeURI(A + p.img);
    return `<div class="evt-media${p.censored ? ' secret' : ''}" style="--bg:url('${img}')"><img src="${img}" alt="${p.censored ? 'Próximo evento (secreto)' : 'Imagen de ' + esc(p.name)}"></div>
      <div class="evt-info">
        <span class="cat">${p.censored ? 'Muy pronto' : esc(p.cat) + ' · ' + esc(p.dateLabel)}</span>
        <h3>${p.censored ? 'Un nuevo evento se acerca' : esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <a class="evt-go" href="/proyecto/${p.slug}">${p.censored ? 'Ver adelanto' : 'Ver evento'}<i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
      </div>`;
  }
  let cur = -1;
  function show(i){
    cur = i;
    tabEls.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    stage.setAttribute('aria-labelledby', 'evt-t' + i);
    stage.innerHTML = panel(list[i]);
    const t = tabEls[i], r = tabs.getBoundingClientRect(), q = t.getBoundingClientRect();
    tabs.scrollLeft += (q.left - r.left) - (r.width - q.width) / 2;
  }
  const stop = () => box.classList.add('manual');
  tabs.addEventListener('click', e => { const b = e.target.closest('.evt-tab'); if (b) { stop(); show(+b.dataset.i); } });
  tabs.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault(); stop();
    const n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
    show(n); tabEls[n].focus();
  });
  tabs.addEventListener('animationend', e => { if (e.animationName === 'evtbar') show((cur + 1) % list.length); });
  stage.addEventListener('pointerdown', stop); tabs.addEventListener('pointerdown', stop);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) stop();
  show(0);
})();

const sortBtn = document.getElementById('sort');
let newestFirst = true;
sortBtn.addEventListener('click', () => {
  newestFirst = !newestFirst;
  sortBtn.querySelector('span').textContent = newestFirst ? 'Más recientes primero' : 'Más antiguos primero';
  sortBtn.querySelector('i').className = newestFirst ? 'fa-solid fa-arrow-down-wide-short' : 'fa-solid fa-arrow-up-wide-short';
  [...grid.children].sort((a, b) => (newestFirst ? -1 : 1) * a.dataset.date.localeCompare(b.dataset.date)).forEach(c => grid.appendChild(c));
});

const DISCORD_ANUNCIO = {
  fecha: '',
  titulo: 'Actualización de nuestra página web | LMC Studios ™',
  texto: 'Hemos renovado nuestra página web con un diseño más minimalista, profesional y agradable para el público, buscando ofrecer una mejor experiencia y presentar nuestros proyectos de una forma más clara.\n\nNos gustaría conocer su opinión. Si tienen sugerencias o comentarios, pueden compartirlos mediante un ticket en nuestro Discord.\n\nAgradecemos su apoyo y feedback para seguir mejorando.',
  link: 'https://lmcstudios.art/',
  firma: 'LMC Studios ™ — Creando experiencias',
  img: '',
  url: 'https://discord.gg/jCFjYJ5Eye'
};
(function(){
  const d = DISCORD_ANUNCIO, root = document.getElementById('news');
  const tweetSlide = `<div class="nv-slide nv-tweet">
    <div class="nv-tw-head"><i class="fa-brands fa-x-twitter" aria-hidden="true"></i><div><h3>Noticias del estudio <span class="tag-new" data-until="2026-12-22">Nuevo</span></h3><span>Lo más reciente de @LMCStudi0s</span></div></div>
    <div class="nv-tw-body" id="tw-embed"><blockquote class="twitter-tweet" data-theme="dark" data-dnt="true" data-conversation="none" data-lang="es"><a href="https://twitter.com/LMCStudi0s/status/2132916313106305082">Ver el último tuit del estudio</a></blockquote></div>
    <a class="nv-tw-foot" href="https://x.com/LMCStudi0s/status/2132916313106305082?a=1KIO2cAQMkPG65iGn7s&s=20" target="_blank" rel="noopener">Ver en X<i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></div>`;
  const bfSlide = `<div class="nv-slide nv-tweet nv-bf"><div class="bf-post"><div class="bf-ph"><img src="assets/avatars/lmcstudios.png" alt="" onerror="this.style.visibility='hidden'"><div><b>LMC Studios ™<i class="fa-solid fa-circle-check" aria-hidden="true"></i></b><span class="h">@LMCStudi0s · Noticias del estudio</span></div><span class="tag-new">Finalizado</span></div><p class="bf-pt"><b>🔥 Black Friday en LMC Studios · Finalizado.</b> La campaña del 99% de descuento terminó el 3 de diciembre. Gracias por el apoyo y la paciencia.</p></div></div>`;
  const videoSlide = `<a class="nv-slide nv-video" href="https://x.com/LMCStudi0s/status/2128200867492856058?a=sfADxk_d1XE7Qu65umg&s=20" target="_blank" rel="noopener" aria-label="Ver el Teaser Trailer en X"><video muted loop autoplay playsinline preload="metadata" src="assets/teaser.mp4"></video><span class="nv-vt"><span class="nv-badge"><i></i><b>Teaser Trailer</b></span></span></a>`;
  const slide = s => s.bf ? bfSlide : s.video ? videoSlide : s.tweet ? tweetSlide : `<a class="nv-slide${s.img ? '' : ' tease'}" href="${esc(s.href)}"${s.ext ? ' target="_blank" rel="noopener"' : ''}>
    <div class="nv-img${s.logo ? ' nv-logo' : ''}"${s.img ? ` style="--bg:url('${encodeURI(s.img)}')"` : ''}>${s.img ? `<img src="${encodeURI(s.img)}" alt="" loading="lazy">` : ''}</div>
    <div class="nv-txt"><span class="nv-badge"><i></i><b>${esc(s.badge)}</b></span><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p><span class="nv-more">Ver detalles</span></div></a>`;

  const list = [
    ...projects.filter(p => p.slug === 'lmc-battles').map(p => ({badge:'Evento finalizado', title:p.name, desc:'Ya tenemos ganadores: ElAlas90 y Yegopalth. Tercer lugar: Dramauder.', href:'/proyecto/' + p.slug, img:A + 'lmc-battles-ganadores.png', logo:true})),
    {bf:true},
    {video:true},
    {tweet:true},
    {badge:'Beta', title:'LMC Launcher', desc:'Launcher de uso exclusivo para eventos. La descarga estará disponible en el próximo evento.', href:'/launcher', img:A + 'lmcstudios.png', logo:true},
    ...projects.filter(p => p.news).slice(0, 4).map(p => ({badge:p.status || p.cat, title:p.name, desc:p.desc, href:'/proyecto/' + p.slug, img:A + p.img})),
  ];
  root.innerHTML = `<div class="nv" role="region" aria-roledescription="carrusel" aria-label="Novedades">
    <div class="nv-stage">${list.map(slide).join('')}
      <button class="nv-arrow pv" type="button" aria-label="Anterior"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
      <button class="nv-arrow nx" type="button" aria-label="Siguiente"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
      <div class="nv-bar" aria-hidden="true"><i></i></div>
    </div>
    <div class="nv-dots">${list.map((_, k) => `<button type="button" data-k="${k}" aria-label="Ir a la novedad ${k + 1}"></button>`).join('')}</div>
  </div>`;
  const nv = root.querySelector('.nv'), els = [...root.querySelectorAll('.nv-slide')], dots = [...root.querySelectorAll('.nv-dots button')], bar = root.querySelector('.nv-bar i');
  const n = els.length, DUR = 10000; let cur = 0, t = 0, hold = false, vhold = false;
  function show(k){
    cur = (k + n) % n; t = 0;
    els.forEach((el, i) => { const on = i === cur; el.classList.toggle('on', on); el.tabIndex = on ? 0 : -1; el.setAttribute('aria-hidden', !on); });
    els.forEach((el, i) => { if (i !== cur) { const v = el.querySelector('video'); if (v) v.pause(); } });
    dots.forEach((b, i) => b.setAttribute('aria-current', i === cur));
    bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)'; void bar.offsetWidth; bar.style.transition = '';
  }
  setInterval(() => {
    if (hold || vhold || document.hidden || !nv.offsetParent) return;
    t += 100; bar.style.transform = `scaleX(${Math.min(t / DUR, 1)})`;
    if (t >= DUR) show(cur + 1);
  }, 100);
  root.querySelector('.pv').addEventListener('click', () => show(cur - 1));
  root.querySelector('.nx').addEventListener('click', () => show(cur + 1));
  dots.forEach(b => b.addEventListener('click', () => show(+b.dataset.k)));
  nv.addEventListener('mouseenter', () => hold = true); nv.addEventListener('mouseleave', () => hold = false);
  nv.addEventListener('pointerdown', () => hold = true); nv.addEventListener('pointerup', () => setTimeout(() => hold = false, 5000)); nv.addEventListener('pointercancel', () => hold = false);
  nv.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hold = true; }); nv.addEventListener('focusout', () => hold = false);
  show(0);
})();

document.querySelectorAll('[data-count]').forEach(el => el.textContent = projects.filter(p => !p.censored && !p.soon).length);

(function(){
  const box = document.getElementById('tw-embed'); if (!box) return;
  const go = () => window.twttr && twttr.widgets && twttr.widgets.load(box);
  const start = () => { loadTwitter(go); };
  'requestIdleCallback' in window ? requestIdleCallback(start, {timeout:2500}) : setTimeout(start, 800);
})();

const PEOPLE = {
  'zansumi':{src:A+'zansumi.png', url:'https://zansumi.github.io/'},
  'theandreuspr':{src:A+'andreus.png'},
  'lmc studios ™':{src:A+'lmcstudios.png', logo:1, url:'/'},
  'team lmc ™':{src:A+'sas.png', logo:1, url:'https://team-lmc.github.io/'},
  'santiagovlog':{src:'assets/santiagovlog.gif', url:'https://santiivlog.netlify.app/'},
  'zfrixz':{src:'assets/zfrixz.jpg', try:['assets/avatars/zfrixz.png'], label:'zFrixz', url:'https://www.youtube.com/channel/UCXgx_X4FqE1tAkxXnnhTfLw'},
  'fhideo2o2l':{src:'assets/fideo.png', try:['assets/avatars/fideo.png','assets/fhideo2o2l.png'], label:'fhideo2o2l', url:'https://solo.to/fhideo2o2l'},
  'tutoxtv':{src:'assets/tutox.png', try:['assets/avatars/tutox.png'], label:'ᴛᴜᴛᴏxᴛᴠ'},
  'narell':{src:A+'narel.png', try:['assets/narel.png','assets/avatars/narell.png'], label:'Narell', url:'https://www.twitch.tv/narellyt'},
  'yokiu':{src:A+'yoki.png', try:['assets/yoki.png','yoki.png','assets/avatars/yokiu.png'], label:'Yokiu'},
  'makipow':{src:'assets/7TVSJAlh_400x400.jpg', url:'https://x.com/Makipow03'},
  'oshawott0m':{src:'assets/osha.png', url:'https://www.youtube.com/channel/UC4huuB0xXvwjcyXt_ZSNj-g'},
  'raulcasual_07':{src:'assets/raul.png', url:'https://x.com/Raulcasual7'},
  'an7hu':{src:A+'an7hu.jpg', url:'https://x.com/An7huCYT'},
  'roger':{src:A+'roger.png'},
  'papita21xd':{src:A+'papita21xd.png', url:'https://kick.com/papita21xd'},
  'articx2009':{src:A+'articx2009.png', url:'https://www.twitch.tv/artic2009pe'},
  'elalas90':{src:A+'elalas90.png'},
  'yegopalth':{src:A+'yegopalth.png'},
  'relamlol':{src:A+'relamlol.png', url:'https://zansumi.github.io/RelamLOL/'},
  'juliokingdom':{src:'assets/julio.png', url:'https://www.twitch.tv/juliokingdom21'},
  'elmarcoplays':{src:'assets/elmarcoplays.png', url:'https://www.twitch.tv/elmarcoplays'},
  'emcant':{src:'assets/emcant.png', url:'https://www.twitch.tv/emcant'},
  'farfadox':{src:'assets/farfa.png', url:'https://www.youtube.com/watch?v=_CzWhEbVUaw&t=2863s'},
  'hola_qease201':{src:'assets/hks.png'},
  'minemu hosting':{src:'assets/color%20degradado.png', logo:1, wide:1, url:'https://www.minemu.net/'}
};

const xurl = u => u.replace(/\/video\/\d+.*$/, '').replace('x.com', 'twitter.com');
function xvHTML(list, title){
  return `<figure class="xv" data-list="${esc(JSON.stringify(list.map(l => ({u:l.url, c:l.label || l.caption || ''}))))}">
    <div class="xv-head"><i class="fa-brands fa-x-twitter" aria-hidden="true"></i><b>${esc(title || 'Vídeos en X')}</b></div>
    ${list.length > 1 ? `<div class="xv-tabs">${list.map((l,k) => `<button type="button" class="xv-tab" data-i="${k}" aria-pressed="${k===0}">${esc(l.label || l.caption || 'Video ' + (k+1))}</button>`).join('')}</div>` : ''}
    <div class="xv-stage"></div>
    <a class="xv-open" target="_blank" rel="noopener"></a></figure>`;
}
function xvShow(fig, i){
  const it = JSON.parse(fig.dataset.list)[i], st = fig.querySelector('.xv-stage');
  fig.querySelectorAll('.xv-tab').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
  st.innerHTML = CONSENT.get() === 'all'
    ? `<blockquote class="twitter-tweet" data-theme="dark" data-dnt="true" data-conversation="none"><a href="${esc(xurl(it.u))}">Ver publicación en X</a></blockquote>`
    : `<div class="consent-ph"><p>Esta publicación de X está bloqueada hasta que aceptes el contenido de terceros.</p><button type="button" class="btn" data-consent="all">Aceptar y ver</button><a href="${esc(it.u)}" target="_blank" rel="noopener">Abrir en X</a></div>`;
  const o = fig.querySelector('.xv-open'); o.href = it.u; o.innerHTML = 'Abrir en X <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>';
  loadTwitter(() => window.twttr && twttr.widgets && twttr.widgets.load(st));
}
const srcLabel = u => /x\.com|twitter/.test(u) ? ['Ver publicación en X','fa-brands fa-x-twitter']
  : /tiktok/.test(u) ? ['Ver en TikTok','fa-brands fa-tiktok']
  : /youtube|youtu\.be/.test(u) ? ['Ver en YouTube','fa-brands fa-youtube']
  : /twitch/.test(u) ? ['Ver en Twitch','fa-brands fa-twitch']
  : ['Ver publicación','fa-solid fa-arrow-up-right-from-square'];
const fsrc = s => /^https?:|^assets\//.test(s) ? s : 'assets/' + s;
let shots = [], curP = null, sliderSpread = false, galTimer = null, thumbsOn = false;

function lmcCard(m){
  const who = [['zansumi','zansumi.png','Zansumi'],['theandreuspr','andreus.png','TheandreusPR'],
    ...(m.also || []).map(k => [k, PEOPLE[k].src, PEOPLE[k].label, (PEOPLE[k].try || []).join(',')])];
  const wsrc = w => /^assets\//.test(w[1]) ? w[1] : A + w[1];
  return `<div class="crew-m lmc"><img class="av logo" src="${A}lmcstudios.png" alt=""><div><h3>${esc(m.name)}</h3>${m.role ? `<p>${esc(m.role)}</p>` : ''}</div><div class="who-list">${who.map(w => { const u = PEOPLE[w[0]].url, t = u ? 'a' : 'div'; return `<${t} class="who"${u ? ` href="${esc(u)}" target="_blank" rel="noopener"` : ''}><img src="${wsrc(w)}" alt="" loading="lazy"${w[3] ? ` data-try="${w[3]}" onerror="var n=(this.dataset.try||'').split(',').filter(Boolean);if(n.length){this.src=n.shift();this.dataset.try=n.join(',')}else{this.style.visibility='hidden'}"` : ''}><b>${w[2]}</b>${u ? '<i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>' : ''}</${t}>`; }).join('')}</div></div>`;
}
function miraCard(m){
  const M = 'https://zansumi.github.io/Mira-Productions/', logo = M + 'assets/logopage.webp';
  const av = A + 'shiro.png';
  return `<div class="crew-m lmc"><img class="av logo" src="${logo}" alt=""><div><h3><a href="${M}" target="_blank" rel="noopener">${esc(m.name)}</a></h3><p>${esc(m.role)}</p></div><div class="who-list"><a class="who" href="https://x.com/TheArticShiro" target="_blank" rel="noopener"><img src="${av}" alt=""><b>Shiro · Owner</b><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></div></div>`;
}
function renderProject(p){
  const d = p.details || {};
  clearInterval(galTimer);
  if (!curP || curP.slug !== p.slug) sliderSpread = false;
  const galN = (d.gallery || []).length + (d.comments || []).length + (d.proofs || []).length;
  const useSl = false; // sin carrusel: las imágenes van repartidas en la página
  curP = p; thumbsOn = useSl;
  const asSlider = useSl && !sliderSpread;
  document.getElementById('proj').className = p.censored ? 'censored' : '';
  const img = encodeURI(p.blurImg || A + p.img);
  const stats = [
    {icon:'fa-regular fa-calendar', value:p.dateLabel, label:p.dateNote || ''},
    {icon:'fa-solid fa-layer-group', value:p.cat, label:'Categoría'},
    ...(p.credit ? [{icon:'fa-solid fa-people-group', value:p.credit, label:'Producción'}] : []),
    ...(p.status ? [{icon:'fa-solid fa-circle-check', value:p.status, label:''}] : []),
    ...(d.stats || [])
  ];
  const paras = (d.long && d.long.length ? d.long : [p.desc]).filter(Boolean);
  const team = d.team && d.team.length ? d.team
    : (p.credit ? p.credit.split(/\s+y\s+/).map(n => ({name:n.trim()})) : []);
  const [lbl, ico] = srcLabel(p.url || '');
  shots = (d.gallery || []).map(g => typeof g === 'string' ? {src:g} : g)
    .map(g => ({src: /^https?:|^assets\//.test(g.src) ? g.src : G + g.src, caption: g.caption || ''}));
  const xl = [...(d.links || []).filter(l => /\/video\/\d+/.test(l.url)), ...(d.xvideos || [])];
  const cap = c => c ? `<figcaption>${esc(c)}</figcaption>` : '';
  const box = inner => `<div class="gi-box">${inner}</div>`;
  const clips = [
    ...(d.videos || []).map(v => typeof v === 'string' ? {src:v} : v).map(v => ({inner:`<video controls preload="metadata" playsinline src="${encodeURI(fsrc(v.src))}"></video>`, c:v.caption})),
    ...(d.twitch ? [{inner:twitchEmbed(d.twitch.clip, 'Clip de ' + esc(p.name)), c:d.twitch.caption}] : []),
    ...(d.youtube || []).map(y => ({inner:ytEmbed(y.id, esc(y.caption || 'Video de ' + p.name), y.start), c:y.caption})),
    ...(d.video ? [{inner:`<iframe src="https://www.youtube-nocookie.com/embed/${esc(d.video)}" title="Video de ${esc(p.name)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>`}] : [])
  ];
  const clipFig = (it, cls) => `<figure class="${cls}">${box(it.inner)}${cap(it.c)}</figure>`;
  const shotFig = (g, i, cls) => `<figure class="${cls}"><button class="shot gi-box" type="button" data-i="${i}" aria-label="Ampliar imagen ${i+1}" style="--bg:url('${encodeURI(g.src)}')"><img src="${encodeURI(g.src)}" alt="${esc(g.caption || 'Captura de ' + p.name)}" loading="lazy" draggable="false"></button>${cap(g.caption)}</figure>`;
  const items = [...(xl.length ? [xvHTML(xl, d.xtitle)] : []), ...clips.map(c => clipFig(c, 'gi')), ...(asSlider ? [] : shots.map((g, i) => shotFig(g, i, 'gi')))];
  const g0 = shots.length;
  const cmList = (d.comments || []).map(g => ({src:g.src, caption:g.caption || ''}));
  const pfList = (d.proofs || []).map(g => ({src:g.src, caption:g.caption || ''}));
  shots = [...shots, ...cmList, ...pfList];
  const cmFig = (g, i) => `<figure class="cm-fig"><button class="shot cm" type="button" data-i="${g0 + i}" aria-label="Ampliar: ${esc(g.caption)}"><img src="${encodeURI(g.src)}" alt="${esc(g.caption)}" loading="lazy" draggable="false"></button><figcaption>${esc(g.caption)}</figcaption></figure>`;
  const cmSec = (title, list, off) => list.length ? `<div class="proj-sec"><h2>${title}</h2><div class="cm-grid">${list.map((g, i) => cmFig(g, off + i)).join('')}</div></div>` : '';
  const thumbH = shots.map((g, i) => `<button type="button" class="pgx-th${i ? '' : ' on'}" data-go="${i}" aria-label="Ver imagen ${i + 1}: ${esc(g.caption)}"><img src="${encodeURI(g.src)}" alt="" loading="lazy" draggable="false"></button>`).join('');
  const slidesH = shots.map((g, i) => `<button type="button" class="pgx-slide${i ? '' : ' on'}" data-i="${i}" aria-label="Ampliar: ${esc(g.caption)}" style="--bg:url('${encodeURI(g.src)}')"><img src="${encodeURI(g.src)}" alt="${esc(g.caption)}" loading="${i ? 'lazy' : 'eager'}" draggable="false"></button>`).join('');
  const multi = shots.length > 1;
  const sliderSec = `<div class="proj-sec" id="galeria-proyecto"><h2>Galería</h2><div class="pgx" role="region" aria-roledescription="carrusel" aria-label="Galería de ${esc(p.name)}">
    <div class="pgx-stage">${slidesH}${multi ? '<button type="button" class="pgx-btn pgx-pv" aria-label="Anterior"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" class="pgx-btn pgx-nx" aria-label="Siguiente"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button><button type="button" class="pgx-btn pgx-pp" aria-label="Pausar"><i class="fa-solid fa-pause" aria-hidden="true"></i></button>' : ''}</div>
    <div class="pgx-bar"><p class="pgx-cap">${esc(shots[0] ? shots[0].caption : '')}</p>${multi ? `<span class="pgx-count">1 / ${shots.length}</span>` : ''}</div>
    ${multi ? `<div class="pgx-thumbs">${thumbH}</div>
    <div class="pgx-tools"><button type="button" class="btn ghost" data-gal-toggle><i class="fa-solid fa-table-cells-large" aria-hidden="true"></i>Distribuir por la página</button></div>` : ''}
  </div></div>`;
  const extraSecs = asSlider ? sliderSec : cmSec('Comentarios de la comunidad', cmList, 0) + cmSec('Comprobantes del premio', pfList, cmList.length);
  const toggleBtn = useSl && sliderSpread ? '<button type="button" class="btn ghost" data-gal-toggle><i class="fa-solid fa-images" aria-hidden="true"></i>Ver como galería</button>' : '';
  const two = items.length > 1;
  const L = two ? items.filter((_, i) => i % 2 === 0) : [], R = two ? items.filter((_, i) => i % 2) : items.slice();
  if (p.soon) { L.length = 0; R.length = 0; }
  const cls = p.soon ? 'pm-1' : two ? 'pm-3' : items.length ? 'pm-2' : 'pm-1';
  const extra = (d.links || []).filter(l => !/\/video\/\d+/.test(l.url)).map(l => `<a class="btn ghost" href="${esc(l.url)}" target="_blank" rel="noopener"><i class="${l.icon || 'fa-solid fa-link'}" aria-hidden="true"></i>${esc(l.label)}</a>`).join('');

  document.getElementById('proj').innerHTML =
  `<div class="proj-hero${p.soon && !p.blurImg ? ' no-ico' : ''}" style="--bgimg:${bgUrl(img)}">${p.soon && !p.blurImg ? '' : `<div class="ph-img${p.blurImg ? ' blur' : ''}">${mediaTag(img, 'Imagen de ' + p.name, false)}</div>`}<div class="ph-txt"><span class="cat">${esc(p.cat)}</span><h1>${esc(p.name)}</h1>${teaserHTML(p)}</div></div>
   <div class="proj-wrap">
     <a class="back" href="/proyectos"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Todos los proyectos</a>
     ${p.censored ? '<div class="cens-banner"><i class="fa-solid fa-eye-slash" aria-hidden="true"></i>Información censurada · ???</div>' : ''}
     <div class="stats">${stats.map(x => `<div class="stat"><i class="${x.icon}" aria-hidden="true"></i><span>${x.label ? `<b class="st-l"><span>${esc(x.label)}</span>:</b> <span class="st-v">${esc(x.value)}</span>` : `<b>${esc(x.value)}</b>`}</span></div>`).join('')}</div>
     <div class="proj-main ${cls}${p.soon ? ' soon' : ''}">
       <div class="proj-text">
         ${p.soon ? items.join('') : ''}<div class="proj-desc">${paras.map(t => `<p>${esc(t).replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')}</p>`).join('')}</div>
         ${d.points && d.points.length ? `<h2 class="dev-h">Historia de desarrollo</h2><div class="story">${d.points.reduce((a,t,k) => (!d.whole && k % 3 ? a[a.length-1].push(t) : a.push([t]), a), []).map(g => `<p>${esc(g.join(' ')).replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')}</p>`).join('')}</div>` : ''}
         <div class="proj-actions">
           ${p.cta ? `<a class="btn primary" href="${esc(p.cta.url)}"><i class="${p.cta.icon || 'fa-solid fa-pen-to-square'}" aria-hidden="true"></i>${esc(p.cta.label)}</a>` : ''}
           ${p.censored ? '<span class="btn ghost off"><i class="fa-solid fa-lock" aria-hidden="true"></i>???</span>' : !p.url ? '' : `<a class="btn primary" href="${esc(p.url)}" target="_blank" rel="noopener"><i class="${ico}" aria-hidden="true"></i>${lbl}</a>`}
           ${extra}
           ${toggleBtn}
           <a class="btn ghost" href="/contacto">Quiero algo así</a>
         </div>
       </div>
       ${!p.soon && items.length ? `<div class="pm-side">${items.join('')}</div>` : ''}
     </div>
     ${d.tools && d.tools.length ? `<div class="proj-sec"><h2>Herramientas y mods</h2><div class="tools">${d.tools.map(t => `<div class="tool"><i class="${t.icon || 'fa-solid fa-puzzle-piece'}" aria-hidden="true"></i><div><h3>${esc(t.name)}</h3>${t.note ? `<p>${esc(t.note)}</p>` : ''}</div></div>`).join('')}</div></div>` : ''}
     ${extraSecs}
     ${team.length ? `<div class="proj-sec"><h2>Equipo</h2><div class="crew">${team.map(m => {
        if (m.name === 'LMC Studios ™') return lmcCard(m);
        if (m.name === 'Mira Productions') return miraCard(m);
        const f = PEOPLE[m.name.toLowerCase()] || PEOPLE[m.name.toLowerCase().replace(/[^a-z0-9_]/g, '')] || {}, tag = f.url ? 'a' : 'div', ext = /^https?:/.test(f.url || '');
        return `<${tag} class="crew-m${f.url ? ' lnk' : ''}"${f.url ? ` href="${esc(f.url)}"${ext ? ' target="_blank" rel="noopener"' : ''}` : ''}>${f.src ? `<img class="av${f.logo ? ' logo' : ''}${f.wide ? ' wide' : ''}" src="${esc(f.src)}"${f.try ? ` data-try="${esc(f.try.join(','))}"` : ''} alt="" loading="lazy">` : `<span class="av" aria-hidden="true">${esc((m.name.match(/[A-Za-z0-9\u00C0-\u024F]/) || ['?'])[0]).toUpperCase()}</span>`}<div><h3>${esc(m.name)}</h3>${m.role ? `<p>${esc(m.role)}</p>` : ''}${f.tag ? `<p class="crew-tag"><i class="fab fa-discord" aria-hidden="true"></i> ${esc(f.tag)}</p>` : ''}</div>${f.url ? '<i class="fa-solid fa-arrow-up-right-from-square go" aria-hidden="true"></i>' : ''}</${tag}>`;
      }).join('')}</div></div>` : ''}
   </div>`;
  initGal();
}

const renderUno = renderProject;
renderProject = function(p){
  if (p.slug !== 'lmc-battles') return renderUno(p);
  const box = document.getElementById('proj');
  const titulo = t => { const h = document.createElement('h2'); h.className = 'parte'; h.textContent = t; return h; };
  renderUno(JALE);
  const jale = [...box.querySelector('.proj-wrap').children].filter(e => !e.matches('.back')), jShots = shots.slice();
  renderUno(p);
  const wrap = box.querySelector('.proj-wrap'), n = shots.length;
  wrap.querySelector('.stats').before(titulo('LMC Battles · 17 dic 2026'));
  jale.forEach(e => e.querySelectorAll('[data-i].shot').forEach(x => x.dataset.i = +x.dataset.i + n));
  wrap.append(titulo('El Jale · 21 dic 2026'), ...jale);
  shots = shots.concat(jShots);
};

function initGal(){
  clearInterval(galTimer);
  const g = document.querySelector('#proj .pgx'); if (!g) return;
  const slides = [...g.querySelectorAll('.pgx-slide')], ths = [...g.querySelectorAll('.pgx-th')];
  const cap = g.querySelector('.pgx-cap'), cnt = g.querySelector('.pgx-count'), pp = g.querySelector('.pgx-pp'), box = g.querySelector('.pgx-thumbs');
  if (slides.length < 2) return;
  const n = slides.length, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, GAP = 4500;
  let i = 0, paused = reduce, hover = false, last = Date.now();
  const icon = () => { pp.innerHTML = `<i class="fa-solid ${paused ? 'fa-play' : 'fa-pause'}" aria-hidden="true"></i>`; pp.setAttribute('aria-label', paused ? 'Reanudar' : 'Pausar'); };
  function go(k){
    i = (k + n) % n; last = Date.now();
    slides.forEach((s, j) => { s.classList.toggle('on', j === i); s.tabIndex = j === i ? 0 : -1; });
    ths.forEach((t, j) => t.classList.toggle('on', j === i));
    cap.textContent = shots[i].caption; cnt.textContent = (i + 1) + ' / ' + n;
    const t = ths[i]; if (t && box) box.scrollTo({left: t.offsetLeft - box.clientWidth / 2 + t.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth'});
  }
  icon();
  g.querySelector('.pgx-pv').addEventListener('click', () => go(i - 1));
  g.querySelector('.pgx-nx').addEventListener('click', () => go(i + 1));
  pp.addEventListener('click', () => { paused = !paused; last = Date.now(); icon(); });
  box.addEventListener('click', e => { const t = e.target.closest('.pgx-th'); if (t) go(+t.dataset.go); });
  const stage = g.querySelector('.pgx-stage');
  stage.addEventListener('mouseenter', () => { hover = true; });
  stage.addEventListener('mouseleave', () => { hover = false; last = Date.now(); });
  g.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(i - 1); else if (e.key === 'ArrowRight') go(i + 1); });
  let tx = null;
  stage.addEventListener('touchstart', e => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; }, {passive: true});
  stage.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); }, {passive: true});
  galTimer = setInterval(() => {
    if (!document.body.contains(g)) { clearInterval(galTimer); return; }
    if (paused || hover || document.hidden || lb.classList.contains('open')) { last = Date.now(); return; }
    if (Date.now() - last >= GAP) go(i + 1);
  }, 500);
}

document.getElementById('proj').addEventListener('click', e => {
  const t = e.target.closest('[data-gal-toggle]'); if (!t || !curP) return;
  const y = window.scrollY;
  sliderSpread = !sliderSpread;
  renderProject(curP); document.querySelectorAll('#proj .xv').forEach(f => xvShow(f, 0));
  if (!sliderSpread) { const el = document.getElementById('galeria-proyecto'); if (el) el.scrollIntoView({block: 'start'}); } else window.scrollTo(0, y);
});

document.getElementById('proj').addEventListener('click', e => { const b = e.target.closest('.xv-tab'); if (b) xvShow(b.closest('.xv'), +b.dataset.i); });
document.getElementById('proj').addEventListener('loadedmetadata', e => { const v = e.target; if (v.tagName === 'VIDEO' && v.videoWidth) { const b = v.closest('.gi-box'); if (b && b.closest('.proj-main.soon')) b.style.aspectRatio = v.videoWidth + '/' + v.videoHeight; } }, true);
document.getElementById('proj').addEventListener('error', e => { const im = e.target; if (im.classList && im.classList.contains('av')) { const nx = (im.dataset.try || '').split(',').filter(Boolean); if (nx.length) { im.src = nx.shift(); im.dataset.try = nx.join(','); return; } const sp = document.createElement('span'); sp.className = 'av'; sp.textContent = ((im.closest('.crew-m').querySelector('h3').textContent.match(/[A-Za-z0-9\u00C0-\u024F]/) || ['?'])[0]).toUpperCase(); im.replaceWith(sp); } }, true);

const lb = document.getElementById('lb'); let lbI = 0;
function lbShow(i){
  lbI = (i + shots.length) % shots.length;
  document.getElementById('lb-img').src = encodeURI(shots[lbI].src);
  document.getElementById('lb-cap').textContent = shots[lbI].caption;
  const multi = shots.length > 1;
  document.getElementById('lb-pv').hidden = document.getElementById('lb-nx').hidden = !multi;
  lbThumbs();
  lb.classList.add('open');
}
let lbTh = null, lbThKey = '';
function lbThumbs(){
  if (!thumbsOn || shots.length < 2) { if (lbTh) lbTh.hidden = true; lb.classList.remove('has-th'); return; }
  if (!lbTh) {
    lbTh = document.createElement('div'); lbTh.className = 'lb-th'; lbTh.setAttribute('aria-label', 'Elegir imagen'); lb.appendChild(lbTh);
    lbTh.addEventListener('click', e => { const t = e.target.closest('.lb-t'); if (t) lbShow(+t.dataset.i); });
    lbTh.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('lb-t')) { e.preventDefault(); lbShow(+e.target.dataset.i); } });
  }
  const key = shots.map(x => x.src).join('|');
  if (key !== lbThKey) { lbThKey = key; lbTh.innerHTML = shots.map((x, i) => `<img class="lb-t" src="${encodeURI(x.src)}" alt="${esc(x.caption)}" title="${esc(x.caption)}" tabindex="0" data-i="${i}" draggable="false">`).join(''); }
  lbTh.hidden = false; lb.classList.add('has-th');
  [...lbTh.children].forEach((t, j) => t.classList.toggle('on', j === lbI));
  const t = lbTh.children[lbI]; if (t) lbTh.scrollTo({left: t.offsetLeft - lbTh.clientWidth / 2 + t.clientWidth / 2});
}
const lbClose = () => lb.classList.remove('open');
document.getElementById('proj').addEventListener('click', e => { const b = e.target.closest('.shot, .pgx-slide'); if (b) lbShow(+b.dataset.i); });
document.getElementById('lb-x').addEventListener('click', lbClose);
document.getElementById('lb-pv').addEventListener('click', () => lbShow(lbI - 1));
document.getElementById('lb-nx').addEventListener('click', () => lbShow(lbI + 1));
/* Cierre por fondo solo si el toque/clic empezó Y terminó en el fondo (arrastrar desde la imagen ya no cierra ni traba) */
let lbDown = null;
lb.addEventListener('pointerdown', e => { lbDown = e.target; });
lb.addEventListener('click', e => { if (e.target === lb && lbDown === lb) lbClose(); lbDown = null; });
/* Sin "arrastrar y soltar" nativo de imágenes: era lo que dejaba la página sin responder hasta recargar */
const lbImgEl = document.getElementById('lb-img'); lbImgEl.draggable = false;
lb.addEventListener('dragstart', e => e.preventDefault());
lb.addEventListener('dragover', e => e.preventDefault());
lb.addEventListener('drop', e => e.preventDefault());
document.getElementById('proj').addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('.shot')) e.preventDefault(); });
['dragend', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => { lbDown = null; }));
/* Deslizar a los lados para ver el recurso anterior/siguiente */
let lbX = null, lbY = 0;
lb.addEventListener('touchstart', e => { if (e.touches.length === 1) { lbX = e.touches[0].clientX; lbY = e.touches[0].clientY; } else lbX = null; }, {passive: true});
lb.addEventListener('touchend', e => {
  if (lbX === null) return;
  const q = e.changedTouches[0], dx = q.clientX - lbX, dy = q.clientY - lbY; lbX = null;
  if (shots.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) lbShow(lbI + (dx < 0 ? 1 : -1));
}, {passive: true});
lb.addEventListener('touchcancel', () => { lbX = null; }, {passive: true});
/* Si la pestaña pierde el foco con el visor abierto, no deja nada atascado */
document.addEventListener('visibilitychange', () => { lbDown = null; lbX = null; });
document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') lbClose();
  if (e.key === 'ArrowLeft') lbShow(lbI - 1);
  if (e.key === 'ArrowRight') lbShow(lbI + 1);
});

const chips = document.querySelectorAll('.chip');
chips.forEach(chip => chip.addEventListener('click', () => {
  chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
  const f = chip.dataset.f;
  let k = 0;
  grid.querySelectorAll('.card').forEach(card => {
    const show = f === 'all' || card.dataset.cat === f;
    card.hidden = !show;
    card.classList.remove('pop');
    if (show) { void card.offsetWidth; card.style.setProperty('--k', k++); card.classList.add('pop'); }
  });
}));

const pages = [...document.querySelectorAll('.page')];
const titles = {inicio:'', servicios:'Servicios', proyectos:'Proyectos', launcher:'Launcher', estudio:'Equipo', partners:'Partners', contacto:'Contacto', 'aviso-legal':'Aviso legal', privacidad:'Aviso de privacidad', cookies:'Política de cookies', proyecto:''};
const ORDER = ['inicio','servicios','proyectos','launcher','estudio','partners','contacto'];
const base = 'LMC Studios ™ | Estudio creativo de eventos y experiencias de Minecraft';
let firstLoad = true, prevId = '', savedY = 0;
const pgPrev = document.getElementById('pg-prev'), pgNext = document.getElementById('pg-next');

function updatePager(id){
  const i = ORDER.indexOf(id === 'proyecto' ? 'proyectos' : id);
  const set = (a, target) => {
    a.hidden = !target;
    if (!target) return;
    const name = target === 'inicio' ? 'Inicio' : titles[target];
    a.setAttribute('href', target === 'inicio' ? '/' : '/' + target);
    a.querySelector('span').textContent = name;
    a.setAttribute('aria-label', 'Ir a ' + name);
    a.title = name;
  };
  set(pgPrev, ORDER[i - 1]);
  set(pgNext, ORDER[i + 1]);
}

function route(){
  const [rawId, arg] = (location.pathname.replace(/^\/+|\/+$/g, '') || 'inicio').split('/');
  let id = rawId, proj = null;
  if (!(id in titles)) id = 'inicio';
  if (id === 'proyecto') {
    proj = projects.find(p => p.slug === arg);
    if (!proj) { history.replaceState(null, '', '/proyectos'); route(); return; }
    renderProject(proj); document.querySelectorAll('#proj .xv').forEach(f => xvShow(f, 0));
  }
  if (id === 'proyecto' && prevId === 'proyectos') savedY = window.scrollY;
  lbClose();
  pages.forEach(p => p.classList.toggle('active', p.dataset.page === id));
  const navId = id === 'proyecto' ? 'proyectos' : id;
  document.querySelectorAll('[data-link]').forEach(a =>
    a.dataset.link === navId ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = proj ? proj.name + ' | LMC Studios ™' : id === 'inicio' ? base : titles[id] + ' | LMC Studios ™';
  updatePager(id);
  adsRoute(id);
  const back = id === 'proyectos' && prevId === 'proyecto';
  window.scrollTo({top: back ? savedY : 0, behavior:'instant'});
  if (location.hash) { const ht = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (ht) ht.scrollIntoView({behavior:'instant', block:'center'}); }
  if (!firstLoad) document.querySelector('.page.active').focus({preventScroll:true});
  firstLoad = false; prevId = id;
  setMenu(false);
}

let sklT;
function lmcTxt(p){
  const vh = innerHeight * 1.1; let n = 0;
  p.querySelectorAll('h1,h2,h3,h4,p,li,.btn,.lead,.chip').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh || !r.height) return;
    el.style.setProperty('--d', Math.min(n++ * 35, 420) + 'ms');
    el.classList.add('txt-in');
    el.addEventListener('animationend', () => { el.classList.remove('txt-in'); el.style.removeProperty('--d'); }, {once:true});
  });
}
function lmcGo(fn){
  fn();
  const p = document.querySelector('.page.active');
  if (!p || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  clearTimeout(sklT); document.querySelectorAll('.page.skl').forEach(x => x.classList.remove('skl'));
  p.classList.add('skl');
  sklT = setTimeout(() => { p.classList.remove('skl'); lmcTxt(p); }, 300);
}
/* (Quitado) Antes se re-animaba el texto en el evento 'load': la página ya mostraba el texto y, al terminar de cargar
   los recursos (~2 s), desaparecía y reaparecía (parpadeo). La carga inicial ya tiene sus propias animaciones de entrada. */

(function(){
  const done = el => { el.classList.remove('sk'); };
  function img(i){
    if (i.complete || i.dataset.skd) return; i.dataset.skd = '1'; i.classList.add('sk');
    i.addEventListener('load', () => done(i)); i.addEventListener('error', () => done(i));
  }
  function frame(f){
    if (f.dataset.skd) return; f.dataset.skd = '1';
    const box = f.closest('.vbox') || f.parentElement; box.classList.add('sk');
    f.addEventListener('load', () => done(box));
    setTimeout(() => done(box), 8000);
  }
  function scan(r){ (r.querySelectorAll ? r : document).querySelectorAll('main img, .vbox iframe').forEach(n => n.tagName === 'IMG' ? img(n) : frame(n)); }
  const tw = document.getElementById('tw-embed');
  if (tw) { tw.classList.add('sk'); const mo = new MutationObserver(() => { if (tw.querySelector('iframe,.twitter-tweet-rendered')) { done(tw); mo.disconnect(); } }); mo.observe(tw, {childList:true, subtree:true}); setTimeout(() => done(tw), 8000); }
  scan(document);
  new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.tagName === 'IMG') img(n); else scan(n); } }))).observe(document.body, {childList:true, subtree:true});
})();
window.addEventListener('popstate', () => lmcGo(route));

document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="/"]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target && a.target !== '_self') return;
  const href = a.getAttribute('href');
  if (href.startsWith('//')) return;
  /* Solo las secciones de esta página se manejan aquí; el resto (/inscripcion, /terminos-black-friday...)
     son páginas independientes y el navegador debe cargarlas normalmente. */
  const seg = href.replace(/^\/+/, '').split(/[/?#]/)[0];
  if (seg && !(seg in titles)) return;
  e.preventDefault();
  if (href === location.pathname.replace(/(.)\/+$/, '$1')) { window.scrollTo({top:0, behavior:'smooth'}); return; }
  history.pushState(null, '', href);
  lmcGo(route);
});

const nav = document.getElementById('nav'), burger = document.getElementById('burger');
function setMenu(open){
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add('in');
    io.unobserve(el);
    el.addEventListener('transitionend', e => {
      if (e.propertyName === 'opacity') el.classList.remove('reveal');
    }, {once:true});
  });
}, {threshold:.12, rootMargin:'0px 0px -40px 0px'}) : null;

if (io) {
  document.querySelectorAll('.sec-head,.svc,.step,.member,.division,.logo-card,.studio .txt,.studio figure,.story-side,.story .txt,.note,.contact-sec .contact>*,.filters,.card,.sv,.svc-video,.hist-tl li,.dl-card,.beta-note,.facts,.mini-tl,.tw-card,.partner-hero,.p-feat,.promo').forEach(el => {
    el.style.setProperty('--i', Math.min([...el.parentElement.children].indexOf(el) % 6, 5));
    el.classList.add('reveal');
    io.observe(el);
  });
}

document.querySelectorAll('[data-jump]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const t = document.getElementById(a.dataset.jump);
  if (t) t.scrollIntoView({behavior:'smooth', block:'start'});
}));

const CONTACT = {
  email: 'LMC-Studios-business@hotmail.com',
  endpoint: 'https://formsubmit.co/ajax/LMC-Studios-business@hotmail.com',

  discord: 'https://crimson-credit-c1f7.lmc-studios-business.workers.dev'
};
(function(){

  const f = document.getElementById('cform'), st = document.getElementById('cform-status');
  const build = () => { const d = new FormData(f); return { subject: d.get('asunto'), body: `Nombre: ${d.get('nombre')}\nCorreo: ${d.get('correo')}\nPresupuesto: ${d.get('presupuesto')}\nContacto: ${d.get('plataforma')} ${d.get('usuario')}\n\n${d.get('mensaje')}` }; };
  const mail = f.correo;
  mail.addEventListener('input', () => mail.setCustomValidity(''));
  mail.addEventListener('invalid', () => mail.setCustomValidity(document.documentElement.lang === 'en' ? (mail.validity.valueMissing ? 'Enter your email so we can reply.' : 'Enter a valid email, for example name@email.com.') : (mail.validity.valueMissing ? 'Escribe tu correo para poder responderte.' : 'Escribe un correo válido, por ejemplo nombre@correo.com.')));
  const valid = () => f.checkValidity() || (f.reportValidity(), false);
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (!valid()) return;
    const { subject } = build();
    st.textContent = 'Enviando…';
    const fd = new FormData(f);
    const post = (url, opts, ms) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); return fetch(url, { ...opts, signal: c.signal }).finally(() => clearTimeout(t)); };
    const viaMail = async () => {
      try {
        const data = JSON.stringify({
          Nombre: fd.get('nombre'), Correo: fd.get('correo'), Asunto: fd.get('asunto'), Presupuesto: fd.get('presupuesto'), 'Contacto (Discord/X)': fd.get('plataforma') + ' ' + fd.get('usuario'), Mensaje: fd.get('mensaje'),
          _honey: fd.get('_honey') || '',
          _subject: 'LMC Studios ™ · ' + subject, _replyto: fd.get('correo'), _template: 'table', _captcha: 'false'
        });
        const r = await post(CONTACT.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: data }, 30000);
        const j = await r.json().catch(() => ({}));
        const msg = String(j.message || '').toLowerCase();

        if (/activat|activa/.test(msg)) {
          console.warn('FormSubmit necesita activación: abre el correo de activación en ' + CONTACT.email + ' (revisa spam) y pulsa «Activate Form».', j);
          return false;
        }
        if (r.ok && j.success !== 'false' && j.success !== false) return true;
        console.warn('FormSubmit:', r.status, j);
      } catch (err) { console.warn(err && err.name === 'AbortError' ? 'FormSubmit tardó más de 30 s (puede que el correo llegue igual, revisa tu bandeja).' : 'FormSubmit:', err); }
      return false;
    };
    const viaDiscord = async () => {
      if (!CONTACT.discord) return false;
      try {
        const r = await post(CONTACT.discord, { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre: fd.get('nombre'), correo: fd.get('correo'), asunto: fd.get('asunto'), mensaje: fd.get('mensaje') + '\n\nPresupuesto: ' + fd.get('presupuesto') + '\nContacto: ' + fd.get('plataforma') + ' ' + fd.get('usuario') + ' (seguimiento por ticket de Discord)', presupuesto: fd.get('presupuesto'), plataforma: fd.get('plataforma'), usuario: fd.get('usuario'), _honey: fd.get('_honey') }) }, 10000);
        if (r.ok) return true;
        console.warn('Discord:', r.status);
      } catch (err) { console.warn('Discord:', err); }
      return false;
    };

    const ok = await new Promise(res => {
      let left = 2, done = false;
      [viaMail(), viaDiscord()].forEach((pr, i) => pr.then(v => {
        console.info((i ? 'Discord' : 'Correo') + ':', v ? 'enviado' : 'falló');
        if (v && !done) { done = true; res(true); }
        if (--left === 0 && !done) res(false);
      }));
    });
    if (ok) { f.reset(); st.textContent = '¡Mensaje enviado! Te responderemos pronto.'; return; }
    st.textContent = 'No pudimos enviar tu mensaje en este momento. Usa «Copiar mensaje» y mándalo a nuestro correo.';
  });
  document.getElementById('copy-msg').addEventListener('click', () => {
    if (!valid()) return;
    const { subject, body } = build(), txt = `Para: ${CONTACT.email}\nAsunto: ${subject}\n\n${body}`;
    if (!navigator.clipboard) { st.textContent = 'Tu navegador no permite copiar.'; return; }
    navigator.clipboard.writeText(txt).then(() => st.textContent = 'Mensaje copiado.', () => st.textContent = 'No se pudo copiar.');
  });
})();

route();
