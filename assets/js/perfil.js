/* Perfil personalizable LMC: decoraciones, portada, bio, redes e invitados */
(()=>{const DECO={none:"Ninguna",neon:"Neón",fuego:"Fuego",hielo:"Hielo",arco:"Arcoíris",oro:"Corona",gamer:"Gamer",estrellas:"Estrellas",amor:"Corazones"};
const BAN={rojo:"linear-gradient(120deg,#000,#7a0b1c,#e3283d)",plata:"linear-gradient(120deg,#222,#9a9a9a,#eee)",noche:"linear-gradient(120deg,#020024,#2a1a6e,#00b4d8)",bosque:"linear-gradient(120deg,#021b0f,#0f7a46,#8ee66b)",ocaso:"linear-gradient(120deg,#3a0a45,#ff4a56,#ffc233)",negro:"linear-gradient(120deg,#000,#1a1a1a)"};
const NET={youtube:"https://youtube.com/@",twitch:"https://twitch.tv/",kick:"https://kick.com/",tiktok:"https://tiktok.com/@",instagram:"https://instagram.com/",x:"https://x.com/",discord:""};
const F=window.LMCFB,K="lmc-perfil";
const okPic=f=>typeof f==="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f)?f:"";
const clean=p=>{p=p||{};const l={};Object.keys(NET).forEach(k=>{const v=p.links?.[k];if(typeof v==="string"&&/^[\w.\-]{1,30}$/.test(v))l[k]=v});return{deco:DECO[p.deco]?p.deco:"none",ban:BAN[p.ban]?p.ban:"rojo",color:/^#[0-9a-f]{6}$/i.test(p.color)?p.color:"#ffffff",bio:String(p.bio||"").slice(0,120),links:l}};
const local=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}},keep=p=>{try{localStorage.setItem(K,JSON.stringify(p))}catch(e){}};
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
function avatar(name,pic,deco,size){const a=el("span","pfd");a.dataset.deco=deco;a.style.setProperty("--s",size+"px");const i=el("span","pfi");if(okPic(pic)){const m=el("img");m.src=pic;m.alt="";i.append(m)}else i.textContent=(name||"?")[0].toUpperCase();a.append(i);return a}
function card(name,pic,p,guest){p=clean(p);const c=el("div","pfc");const b=el("div","pfb");b.style.background=BAN[p.ban];const n=el("h3",null,name);n.style.color=p.color;c.append(b,avatar(name,pic,p.deco,84),n);if(guest)c.append(el("small",null,"Invitado, sin cuenta"));if(p.bio)c.append(el("p",null,p.bio));const l=el("div","pfl");
Object.entries(p.links).forEach(([k,v])=>{if(!NET[k])return l.append(el("span",null,"Discord: "+v));const a=el("a",null,k[0].toUpperCase()+k.slice(1));a.href=NET[k]+v;a.target="_blank";a.rel="noopener nofollow";l.append(a)});c.append(l);return c}
function modal(){const d=el("dialog","fbd pfm"),x=el("button","fbd-x","×");x.type="button";x.setAttribute("aria-label","Cerrar");x.onclick=()=>d.close();d.append(x);d.onclose=()=>d.remove();document.body.append(d);return d}
const read=(o,col,id)=>o.fs.getDoc(o.fs.doc(o.db,col,id)).then(s=>s.exists()?s.data():null);
/* guest: {name, done(name,pic,perfil)} */
async function edit(guest){let o,u,p=local(),name,pic="";
if(guest){name=guest.name;pic=okPic(p.pic)}else{try{o=await F.need()}catch(e){return}u=o.auth.currentUser;name=u.displayName||"";pic=await F.pic(o,u.uid).catch(()=>"");p=await read(o,"lmc_perfil",u.uid).catch(()=>null)||{}}
let s=clean(p);const en=document.documentElement.lang?.startsWith("en"),t=en?["Edit profile","Name","Photo","Bio","Decoration","Banner","Name color","Social links (username only)","Save"]:["Editar perfil","Nombre","Foto","Sobre mí","Decoración","Portada","Color del nombre","Redes (solo tu usuario)","Guardar cambios"];
const d=modal(),prev=el("div"),f=el("form","fbd-f"),msg=el("p","fbd-m");msg.setAttribute("role","status");d.append(el("h3",null,t[0]),prev,f,msg);
const show=()=>prev.replaceChildren(card(name||"Tu nombre",pic,s,!!guest));
const field=(label,input)=>{const l=el("label",null,label);l.append(input);f.append(l);return input};
const inp=(v,max,type="text")=>{const i=el("input");i.type=type;i.maxLength=max;i.value=v;return i};
const nm=field(t[1],inp(name,30));nm.oninput=()=>{name=nm.value;show()};
const file=field(t[2],el("input"));file.type="file";file.accept="image/*";file.onchange=()=>{const img=new Image(),url=URL.createObjectURL(file.files[0]);img.onload=()=>{const c=el("canvas");c.width=c.height=128;const m=Math.min(img.width,img.height);c.getContext("2d").drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,128,128);pic=c.toDataURL("image/jpeg",.8);URL.revokeObjectURL(url);show()};img.onerror=()=>msg.textContent="No se pudo leer esa imagen.";img.src=url};
const bio=field(t[3],inp(s.bio,120));bio.oninput=()=>{s.bio=bio.value;show()};
const pick=(label,key,map,paint)=>{const w=el("div","pfp");f.append(el("span",null,label),w);Object.keys(map).forEach(k=>{const b=el("button");b.type="button";b.title=b.ariaLabel=key==="deco"?map[k]:k;paint(b,k);b.setAttribute("aria-pressed",s[key]===k);b.onclick=()=>{s[key]=k;w.querySelectorAll("button").forEach(q=>q.setAttribute("aria-pressed",q===b));show()};w.append(b)})};
pick(t[4],"deco",DECO,(b,k)=>b.append(avatar("A","",k,34)));pick(t[5],"ban",BAN,(b,k)=>{b.style.background=BAN[k];b.className="pfs"});
const col=field(t[6],inp(s.color,7,"color"));col.oninput=()=>{s.color=col.value;show()};
f.append(el("span",null,t[7]));Object.keys(NET).forEach(k=>{const i=inp(s.links[k]||"",30);i.placeholder=k[0].toUpperCase()+k.slice(1);i.setAttribute("aria-label",k);i.oninput=()=>{const v=i.value.trim().replace(/^@/,"");if(v)s.links[k]=v;else delete s.links[k];show()};f.append(i)});
const go=el("button","btn primary",t[8]);go.type="submit";f.append(go);show();
f.onsubmit=async e=>{e.preventDefault();name=nm.value.trim();if(name.length<2){msg.textContent="Escribe al menos 2 letras.";return}go.disabled=true;s=clean(s);
try{if(guest){keep({...s,pic});guest.done(name,pic,s)}else{await F.save(o,u,name,pic);await o.fs.setDoc(o.fs.doc(o.db,"lmc_perfil",u.uid),{uid:u.uid,...s,t:o.fs.serverTimestamp()});keep({...s,uid:u.uid});deco()}d.close()}
catch(x){go.disabled=false;msg.textContent=x.code==="permission-denied"?"Faltan publicar las reglas nuevas de Firebase.":"No se pudo guardar. Inténtalo de nuevo."}};
d.showModal()}
function deco(){const a=document.querySelector(".lmc-acc-av");if(a){a.classList.add("pfd");a.dataset.deco=clean(local()).deco}}
document.addEventListener("lmcauth",e=>{const u=e.detail;if(u?.emailVerified)F.load().then(o=>read(o,"lmc_perfil",u.uid)).then(p=>{if(p){keep({...clean(p),uid:u.uid});deco()}else{const k="lmc-perfil-visto-"+u.uid;try{if(localStorage.getItem(k))return;localStorage.setItem(k,"1")}catch(e){return}document.querySelectorAll("dialog.fbd[open]").forEach(d=>d.close());edit()}}).catch(()=>{})});
new MutationObserver(()=>{const a=document.querySelector(".lmc-acc-av:not(.pfd)");if(a&&local().uid)deco()}).observe(document.body,{childList:true,subtree:true});
F.profile=()=>edit();window.LMCPerfil={edit,card,avatar,modal,read,clean,local,okPic}})();
