(()=>{const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,fine=matchMedia("(pointer:fine)").matches;
const CARDS=".mc,.sp,.pil,.ct,.stat,.member,.sv,.p-feat,.prod,.faq,.rank",HERO=".hero h1,.hero h1~*";
const ease="cubic-bezier(.2,.7,.2,1)",seen=new WeakSet();
document.body.insertAdjacentHTML("beforeend",'<div class="lmc-bar" aria-hidden="true"></div>');
if(calm||!("IntersectionObserver" in window))return;
const io=new IntersectionObserver(es=>{let i=0;es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
if(e.target.tagName==="H2")return e.target.classList.add("lmc-on");
e.target.animate([{translate:"0 30px",scale:".97",opacity:.15},{translate:"0 0",scale:"1",opacity:1}],{duration:650,delay:Math.min(i++,6)*80,easing:ease,fill:"backwards"})})});
function scan(){document.querySelectorAll(CARDS+",section h2").forEach(el=>{if(seen.has(el))return;seen.add(el);io.observe(el);
if(el.tagName!=="H2"&&fine&&!el.matches(".faq")){el.classList.add("lmc-fx");el.insertAdjacentHTML("beforeend",'<i class="lmc-glow" aria-hidden="true"></i>')}})}
scan();let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(scan,200)}).observe(document.body,{childList:true,subtree:true});
document.querySelectorAll(HERO).forEach((el,i)=>el.animate([{translate:"0 24px",opacity:0},{translate:"0 0",opacity:1}],{duration:700,delay:i*110,easing:ease,fill:"backwards"}));
if(fine)addEventListener("pointermove",e=>{const c=e.target.closest?.(".lmc-fx");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--x",e.clientX-r.left+"px");c.style.setProperty("--y",e.clientY-r.top+"px")},{passive:true})})();
