(function(){

const LMC_BAD = new Set((

 'puta putas puto putos putita putito putear puteada pendejo pendeja pendejos pendejas pendejada cabron cabrona cabrones '+
 'chingar chingada chingado chingadera chingatumadre chinga chingue verga vergas culero culera culeros culeras culiao culiado '+
 'mierda mierdas joto jotos maricon maricones marica maricas mamon mamona mamones imbecil imbeciles idiota idiotas '+
 'estupido estupida estupidos estupidas tarado tarada pelotudo pelotuda boludo boluda huevon huevona weon aweonao '+
 'gilipollas gilipolla capullo subnormal subnormales retrasado retrasada retrasados retrasadas mongolo mongolos mongolico tarados taradas pelotudos boludos zorra zorras perra perras naco naca nacos pinche pinches '+
 'hdp ctm ptm vtlv hijueputa hijodeputa conchetumadre conchesumadre matate suicidate muerete '+

 'fuck fucks fucked fucker fuckers fucking fuk fuking fck fcking motherfucker motherfuckers shit shits shitty bullshit bitch bitches '+
 'bastard bastards asshole assholes arsehole dick dicks dickhead cocksucker pussy cunt cunts whore whores slut sluts '+
 'nigger niggers nigga niggas faggot faggots fag fags retard retarded retards tard moron morons idiot idiots dumbass jackass '+
 'douche douchebag wanker twat tranny chink spic kike gook kys stfu'
).split(/\s+/).filter(Boolean));
const LMC_BAD_PLAIN = new Set([...LMC_BAD].filter(w => !/(.)\1/.test(w)));
const LMC_BAD_PHRASES = [
  /kill\s*(your|ur)\s*self/, /go\s+die\b/, /hope\s+you\s+die/, /ojala\s+te\s+mueras/, /te\s+voy\s+a\s+matar/,
  /chinga\s+tu\s+madre/, /hijo\s+de\s+(tu\s+)?(puta|perra)/, /vete\s+a\s+la\s+verga/
];
function lmcNorm(t){
  return String(t == null ? '' : t)
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, '')
    .toLowerCase()
    .replace(/[@]/g,'a').replace(/\$/g,'s').replace(/!/g,'i')
    .replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t');
}
function lmcBad(text){
  const n = lmcNorm(text);
  const toks = n.split(/[^a-z*]+/).filter(Boolean);

  const RUN = /(^|[^a-z])((?:[a-z][\s.\-_*,]+){2,}[a-z])(?=$|[^a-z])/g;
  const spaced = n.match(RUN);
  if (spaced) spaced.forEach(m => toks.push(m.replace(/[^a-z]/g,'')));
  const joined = n.replace(RUN, (m, a, b) => a + b.replace(/[^a-z]/g,''));
  if (LMC_BAD_PHRASES.some(r => r.test(n) || r.test(joined))) return true;
  return toks.some(t => {
    if (LMC_BAD.has(t)) return true;
    if (t.indexOf('*') > -1) {
      if (t.length < 3 || !/[a-z]/.test(t)) return false;
      const re = new RegExp('^' + t.replace(/\*/g,'.') + '$');
      return [...LMC_BAD].some(w => w.length === t.length && re.test(w));
    }
    const v1 = t.replace(/(.)\1{2,}/g,'$1'), v2 = t.replace(/(.)\1{2,}/g,'$1$1'), v3 = t.replace(/(.)\1+/g,'$1');
    return LMC_BAD.has(v1) || LMC_BAD.has(v2) || LMC_BAD_PLAIN.has(v3);
  });
}

const OPINIONES = [
  {name:"𝐓𝐨𝐧𝐲jeje", img:["assets/2tony.png"], text:"Me gusta que sea con mods públicos y eventos sin tanta cosa innecesaria."},
  {name:"ElMarcoPlays", img:["assets/elmarcoplays.png", "assets/avatars/elmarcoplays.png"], text:"Zansumi es responsable, entregan los eventos a tiempo y con mecánicas interesantes. Hacen un gran trabajo."},
  {name:"AXEL010mxd", img:["assets/axel.png", "assets/avatars/axel.png"], text:"La verdad, aunque no he estado en muchos eventos, se nota que tienen trabajos bien hechos. Por ejemplo, el de zombis lo disfruté, aunque duró poco. Tienen muy buena calidad, pero siento que falta más administración. Del resto, me parece muy bueno."},
  {name:"rJaneitv", img:["assets/janei.png", "assets/avatars/janei.png"], text:"Me gustan los eventos, pero siento que falta más empeño y más disposición: les salen bien, pero llevan como 5 meses sin hacer uno. Fuera de eso, todo bien."},
  {name:"Anonimo7", img:[], text:"Un gran studio con un gran potencial para llegar a ser de los más grandes algún día."},
  {name:"isa_", img:[], text:"Zoulcraft fue clave"},
];

const grid = document.getElementById('rv-grid');
if (!grid) return;
function initial(name){ const c = lmcNorm(name).replace(/[^a-z0-9]/g,'').charAt(0); return c ? c.toUpperCase() : '?'; }
function avatar(o){
  const w = document.createElement('span'); w.className = 'rv-av'; w.setAttribute('aria-hidden','true');
  const fallback = () => { w.textContent = ''; if (o.img && o.img.length) { w.textContent = initial(o.name); } else { const i = document.createElement('i'); i.className = 'fa-solid fa-user'; w.appendChild(i); } };
  if (!o.img || !o.img.length) { fallback(); return w; }
  const im = new Image(); let k = 0; im.alt = ''; im.width = 46; im.height = 46; im.decoding = 'async'; im.loading = 'lazy';
  im.onerror = () => { k++; if (k < o.img.length) im.src = o.img[k]; else { im.remove(); fallback(); } };
  im.src = o.img[0]; w.appendChild(im); return w;
}

function card(o){
  const fig = document.createElement('figure'); fig.className = 'rev';
  const bq = document.createElement('blockquote'), p = document.createElement('p'); p.textContent = o.text; bq.appendChild(p);
  const cap = document.createElement('figcaption'), b = document.createElement('b'); b.textContent = o.name;
  cap.appendChild(avatar(o)); cap.appendChild(b);
  fig.appendChild(bq); fig.appendChild(cap); return fig;
}
OPINIONES.filter(o => !lmcBad(o.name) && !lmcBad(o.text)).forEach(o => grid.appendChild(card(o)));

/* Opiniones nuevas: Firebase (se publican al iniciar sesión y enviar) */
let live = null, fbo = null;
function renderLive(){
  grid.querySelectorAll('.rev.live').forEach(n => n.remove());
  if (!live || !fbo) return;
  const first = grid.firstChild, u = fbo.auth.currentUser, adm = window.LMCFB.isAdmin(fbo);
  live.docs.forEach(d => {
    const x = d.data();
    if (!x.n || !x.txt || lmcBad(x.n) || lmcBad(x.txt)) return;
    const fig = card({ name: x.n, text: x.txt, img: [] }); fig.classList.add('live');
    if (u && (u.uid === x.uid || adm)) {
      const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'rv-del'; bt.textContent = 'Eliminar';
      bt.onclick = () => { if (confirm('¿Eliminar esta opinión?')) fbo.fs.deleteDoc(d.ref); };
      fig.appendChild(bt);
    }
    grid.insertBefore(fig, first);
  });
}
function listen(){
  window.LMCFB.load().then(o => {
    fbo = o; const fs = o.fs;
    fs.onSnapshot(fs.query(fs.collection(o.db, 'lmc_opiniones'), fs.orderBy('t', 'desc'), fs.limit(60)), sn => { live = sn; renderLive(); }, () => {});
    document.addEventListener('lmcauth', renderLive);
  }).catch(() => {});
}
if (window.LMCFB) {
  if ('IntersectionObserver' in window) new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { ob.disconnect(); listen(); } }, { rootMargin: '500px' }).observe(grid);
  else listen();
}

const open = document.getElementById('rv-open'), box = document.getElementById('rv-form-box'), f = document.getElementById('rv-form'),
      st = document.getElementById('rv-status'), cnt = document.getElementById('rv-count'), ta = f.mensaje;
const say = (t, err) => { st.textContent = t; st.classList.toggle('err', !!err); };
open.addEventListener('click', () => { const show = box.hidden; box.hidden = !show; open.setAttribute('aria-expanded', String(show)); if (show) { say(''); f.nombre.focus(); } });
document.getElementById('rv-cancel').addEventListener('click', () => { box.hidden = true; open.setAttribute('aria-expanded','false'); open.focus(); });
ta.addEventListener('input', () => { cnt.textContent = ta.value.length + '/400'; });
f.addEventListener('submit', async e => {
  e.preventDefault();
  const name = f.nombre.value.trim().replace(/\s+/g,' '), text = ta.value.trim().replace(/\s+/g,' ');
  if (name.length < 2 || name.length > 30) return say('Escribe tu nombre o apodo (de 2 a 30 caracteres).', true);
  if (text.length < 20 || text.length > 400) return say('Tu opinión debe tener entre 20 y 400 caracteres.', true);
  if (/(https?:\/\/|www\.|discord\.gg|\b[a-z0-9-]+\.(com|net|org|gg|xyz|io|me|ly|tv)\b)/i.test(name + ' ' + text)) return say('No incluyas enlaces en tu opinión.', true);
  if (lmcBad(name) || lmcBad(text)) return say('Tu opinión incluye lenguaje ofensivo y no se puede enviar. Escríbela de nuevo sin insultos.', true);
  if (!window.LMCFB) return say('El inicio de sesión no está disponible ahora. Inténtalo más tarde.', true);
  const btn = f.querySelector('button[type=submit]'); btn.disabled = true; say('');
  try {
    const o = await window.LMCFB.need(), u = o.auth.currentUser, fs = o.fs;
    say('Publicando…');
    await window.LMCHist(fs.setDoc(fs.doc(o.db, 'lmc_opiniones', u.uid), { uid: u.uid, n: name, txt: text, t: fs.serverTimestamp() }),text);
    f.reset(); cnt.textContent = '0/400'; say('¡Gracias! Tu opinión ya está publicada.');
  } catch (x) {
    say(x && x.message === 'cancel' ? 'Inicia sesión para publicar tu opinión.' : 'No pudimos publicar tu opinión. Revisa tu sesión e inténtalo de nuevo.', true);
  }
  btn.disabled = false;
});
})();
