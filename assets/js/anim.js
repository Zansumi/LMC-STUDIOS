(()=>{const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,fine=matchMedia("(pointer:fine)").matches;
const CARDS=".mc,.sp,.pil,.ct,.stat,.member,.sv,.p-feat,.prod,.faq,.rank",HERO=".hero h1,.hero h1~*";
const ease="cubic-bezier(.16,1,.3,1)",seen=new WeakSet();
document.body.insertAdjacentHTML("beforeend",'<div class="lmc-bar" aria-hidden="true"></div>');
if(calm||!("IntersectionObserver" in window))return;
const io=new IntersectionObserver(es=>{let i=0;es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
if(e.target.tagName==="H2")return e.target.classList.add("lmc-on");
e.target.animate([{translate:"0 56px",scale:".92",opacity:0,clipPath:"inset(0 0 100% 0)"},{translate:"0 0",scale:"1",opacity:1,clipPath:"inset(-20% -20% -20% -20%)"}],{duration:900,delay:Math.min(i++,6)*90,easing:ease,fill:"backwards"})})});
function scan(){document.querySelectorAll(CARDS+",section h2").forEach(el=>{if(seen.has(el))return;seen.add(el);io.observe(el);
if(el.tagName!=="H2"&&fine&&!el.matches(".faq")){el.classList.add("lmc-fx");el.insertAdjacentHTML("beforeend",'<i class="lmc-glow" aria-hidden="true"></i>')}})}
scan();let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(scan,200)}).observe(document.body,{childList:true,subtree:true});
document.querySelectorAll(HERO).forEach((el,i)=>{if(el.tagName!=="H1")return el.animate([{clipPath:"inset(0 100% 0 0)",translate:"-24px 0"},{clipPath:"inset(0 0 0 0)",translate:"0 0"}],{duration:900,delay:350+i*90,easing:ease,fill:"backwards"});
const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),txt=[];while(tw.nextNode())txt.push(tw.currentNode);let n=0;
txt.forEach(t=>{const f=document.createDocumentFragment();t.textContent.split(/(\s+)/).forEach(w=>{if(!w.trim())return f.append(w);const o=document.createElement("span"),c=document.createElement("i");o.className="lmc-w";c.textContent=w;o.append(c);f.append(o);
c.animate([{translate:"0 115%",rotate:"8deg"},{translate:"0 0",rotate:"0deg"}],{duration:1000,delay:n++*90,easing:ease,fill:"backwards"})});t.replaceWith(f)})});
if(fine)addEventListener("pointermove",e=>{const c=e.target.closest?.(".lmc-fx");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--x",e.clientX-r.left+"px");c.style.setProperty("--y",e.clientY-r.top+"px")},{passive:true})})();
