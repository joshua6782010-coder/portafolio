import {P} from './datos.js';
import {crear,TINTA,CLIPS} from './escena.js';
import {PISTAS} from './musica.js';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],raiz=document.documentElement;
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,raton=matchMedia('(hover:hover)').matches;
const NOM={video:'Video','3d':'3D',web:'Web',diseno:'Diseño'},mil=n=>n.toLocaleString('es-MX');
const cuantos=t=>t==='total'?P.length:P.filter(p=>p.tipo===t).length;
$$('[data-n]').forEach(e=>e.textContent=cuantos(e.dataset.n));

/* ---------- el nombre: cada letra se enciende cuando pasa el cursor */
const nombre=$('.nombre');
nombre.innerHTML='Josué Sánchez'.split(' ').map(p=>`<span class="palabra" aria-hidden="true">${[...p].map(l=>`<span>${l}</span>`).join('')}</span>`).join('');
const letras=$$('.palabra span',nombre),brillo=letras.map(()=>0);let ratonX=-1,ratonY=0,cajas=[];
function ola(dt){letras.forEach((l,i)=>{const c=cajas[i];if(!c)return;const d=ratonX<0?9:Math.hypot(ratonX-c.x,ratonY-c.y+scrollY)/c.r,m=Math.max(0,1-d);const n=brillo[i]+(m-brillo[i])*(1-Math.exp(-(m>brillo[i]?16:2.4)*dt));if(Math.abs(n-brillo[i])<.002)return;brillo[i]=n;l.style.setProperty('--b',n.toFixed(3))})}
const titulos=$$('.titulo').map(e=>({e,sec:e.closest('.set'),v:-1}));
function ajustar(){ // títulos lo más grandes que quepan sin tapar el objeto
  const movil=innerWidth<=760;for(const g of titulos){g.e.style.fontSize='100px';g.e.style.fontSize=Math.min(100*(raiz.clientWidth-g.e.parentElement.clientWidth*.07)/g.e.offsetWidth,innerHeight*(movil?.12:.235),innerWidth*(movil?.2:.135))+'px';g.v=-1}
  nombre.style.fontSize='100px';const an=Math.max(...$$('.palabra',nombre).map(e=>e.offsetWidth));nombre.style.fontSize=(movil?100*nombre.clientWidth/an:Math.min(100*nombre.clientWidth*.66/an,innerHeight*.2))+'px';
  cajas=letras.map(l=>{const q=l.getBoundingClientRect();return{x:q.left+q.width/2,y:q.top+q.height/2+scrollY,r:q.height*.95}});
}

/* ---------- muro de proyectos */
const muro=$('.muro');
// primero los destacados; después, los tipos intercalados
const orden=[...P.keys()].filter(i=>P[i].destacado),colas=['video','diseno','3d','web'].map(t=>[...P.keys()].filter(i=>!P[i].destacado&&P[i].tipo===t)),largo=colas.map(c=>c.length);
while(colas.some(c=>c.length)){let m=0,v=-1;colas.forEach((c,k)=>{const f=c.length/largo[k];if(f>v){v=f;m=k}});orden.push(colas[m].shift())}
muro.innerHTML=orden.map(i=>[P[i],i]).map(([p,i])=>`<a class="pieza" href="#trabajo/${p.id}" data-i="${i}" style="--r:${p.r}"><span class="marco"><img loading="lazy" decoding="async" alt="" src="medios/p/${p.id}-0.webp"></span><b>${p.titulo}</b><small>${p.marca}</small></a>`).join('');
const piezas=$$('.pieza'),pieza=i=>piezas.find(e=>+e.dataset.i===i),filtros=$('.filtros');
filtros.innerHTML=['total',...Object.keys(NOM)].map(t=>`<button data-f="${t}" aria-pressed="${t==='total'}">${NOM[t]||'Todo'}<sup>${cuantos(t)}</sup></button>`).join('');
// filas parejas: elige los cortes que dejan todas las alturas cerca del objetivo
function acomodar(){
  const V=piezas.filter(e=>!e.hidden),R=V.map(e=>P[e.dataset.i].r),W=muro.clientWidth-.5,g=parseFloat(getComputedStyle(muro).columnGap),H=innerWidth<=760?190:Math.max(230,innerWidth*.19);
  const n=V.length,c=[0],de=[0],alto=(a,b)=>{let s=0;for(let i=a;i<b;i++)s+=R[i];return(W-g*(b-a-1))/s};
  for(let b=1;b<=n;b++){c[b]=1e18;for(let a=b-1;a>=0&&a>=b-9;a--){const h=alto(a,b),x=b===n&&h>H?0:((h-H)/H)**2+(h>H*1.7?4:0);if(c[a]+x<c[b]){c[b]=c[a]+x;de[b]=a}}}
  for(let b=n;b>0;b=de[b]){const h=b===n?Math.min(H*1.15,alto(de[b],b)):alto(de[b],b);for(let i=de[b];i<b;i++)V[i].style.width=(R[i]*h).toFixed(2)+'px'}
}
const enVista=r=>r.bottom>-200&&r.top<innerHeight+200;
function filtrar(t,anima=true){
  const antes=new Map(piezas.filter(e=>!e.hidden).map(e=>[e,e.getBoundingClientRect()]));
  piezas.forEach(e=>e.hidden=t!=='total'&&P[e.dataset.i].tipo!==t);
  acomodar();
  piezas.filter(e=>!e.hidden).slice(0,14).forEach(e=>$('img',e).loading='eager');
  $$('button',filtros).forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===t));
  $('.cuenta').textContent=`${cuantos(t)} proyectos`;
  if(!anima||quieto)return;
  for(const e of piezas){if(e.hidden)continue;const b=e.getBoundingClientRect(),a=antes.get(e);if(!enVista(b)&&!(a&&enVista(a)))continue;
    if(a)e.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],{duration:480,easing:'cubic-bezier(.16,1,.3,1)'});
    else e.animate([{opacity:0},{opacity:1}],{duration:260})}
}
filtros.addEventListener('click',e=>{const b=e.target.closest('button');if(b)filtrar(b.dataset.f)});
$$('[data-ver]').forEach(b=>b.addEventListener('click',()=>{filtrar(b.dataset.ver,false);$('#trabajo').scrollIntoView();$('#trabajo').focus({preventScroll:true})}));
function adelanto(e,va){const p=P[e.dataset.i];if(!p.m[0].v||quieto)return;let v=$('video',e);
  if(va){if(!v){v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,src:`medios/l/${p.id}.mp4`});v.onplaying=()=>v.classList.add('va');$('.marco',e).append(v)}v.play().catch(()=>{})}
  else if(v){v.pause();if(!p.destacado){v.classList.remove('va')}}}
const ojo=new IntersectionObserver(l=>l.forEach(x=>adelanto(x.target,x.isIntersecting&&!ficha.open)),{threshold:.55});
piezas.forEach(e=>{if(P[e.dataset.i].destacado||!raton)ojo.observe(e);
  if(raton&&!P[e.dataset.i].destacado){e.addEventListener('pointerenter',()=>adelanto(e,true));e.addEventListener('pointerleave',()=>adelanto(e,false))}
  e.addEventListener('focus',()=>adelanto(e,true));e.addEventListener('blur',()=>P[e.dataset.i].destacado||adelanto(e,false))});

/* ---------- ficha */
const ficha=$('#ficha');let actual=-1,origen=null;
const dura=s=>s>=60?`${Math.floor(s/60)} min ${s%60?s%60+' s':''}`:`${s} s`;
function llenar(i){
  actual=i;const p=P[i],ac=TINTA[p.tipo];ficha.style.setProperty('--acento',ac);
  $('.medios',ficha).innerHTML=p.m.map((m,k)=>m.v
    ?`<video controls playsinline preload="${k?'none':'metadata'}" poster="medios/p/${p.id}-${k}.webp" src="medios/v/${p.id}-${k}.mp4" style="--r:${m.w/m.h}" aria-label="${p.titulo}, video ${k+1}"></video>`
    :`<img src="medios/g/${p.id}-${k}.webp" width="${m.w}" height="${m.h}" style="--r:${m.w/m.h}" alt="${p.titulo}, imagen ${k+1} de ${p.m.length}">`).join('');
  $('.medios',ficha).scrollLeft=0;
  $('h2',ficha).textContent=p.titulo;$('.texto',ficha).textContent=p.texto;
  const vs=p.m.filter(m=>m.v),d=[['Para',p.marca],['Hecho con',p.con]];if(vs.length)d.push(['Dura',vs.length>1?`${vs.length} videos, ${dura(vs.reduce((a,m)=>a+m.s,0))} en total`:dura(vs[0].s)]);
  $('dl',ficha).innerHTML=d.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  const a=$('.datos .boton',ficha);a.hidden=!p.enlace;if(p.enlace)a.href=p.enlace;
  ficha.scrollTop=0;document.title=`${p.titulo}, Josué Sánchez`;
}
const TIT=document.title;
function conPaso(f,desde){ // la miniatura crece hasta la ficha
  if(quieto||!document.startViewTransition){f();return}
  const im=desde&&$('.marco',desde);if(im)im.style.viewTransitionName='pieza';
  const x=document.startViewTransition(()=>{if(im)im.style.viewTransitionName='';f();const m=$('.medios>*',ficha);if(m&&ficha.open&&im)m.style.viewTransitionName='pieza'});
  x.finished.finally(()=>{const m=$('.medios>*',ficha);if(m)m.style.viewTransitionName=''});
}
function abrir(i,desde){
  const nuevo=!ficha.open;
  conPaso(()=>{llenar(i);if(nuevo){ficha.showModal();raiz.classList.add('abierta');$('[data-cerrar]',ficha).focus({preventScroll:true})}},desde);
  piezas.forEach(e=>$('video',e)?.pause());
  setTimeout(()=>{if(ficha.open&&actual===i)$('.medios video',ficha)?.play().catch(()=>{})},quieto?0:450);
}
function cerrar(){if(!ficha.open)return;conPaso(()=>{$$('video',ficha).forEach(v=>v.pause());ficha.close();$('.medios',ficha).innerHTML='';raiz.classList.remove('abierta');document.title=TIT});
  origen?.focus({preventScroll:true});ojo.disconnect();piezas.forEach(e=>{if(P[e.dataset.i].destacado||!raton)ojo.observe(e)})}
const delHash=()=>P.findIndex(p=>location.hash===`#trabajo/${p.id}`);
function ir(i,desde){origen=desde||pieza(i);history.pushState({f:1},'',`#trabajo/${P[i].id}`);abrir(i,desde)}
function salir(){if(history.state?.f)history.back();else{history.replaceState(null,'',location.pathname+location.search);cerrar()}}
muro.addEventListener('click',e=>{const a=e.target.closest('.pieza');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();ir(+a.dataset.i,a)});
addEventListener('popstate',()=>{const i=delHash();i<0?cerrar():abrir(i)});
const mover=d=>{const l=piezas.filter(e=>!e.hidden).map(e=>+e.dataset.i),k=l.indexOf(actual),i=l[(k+d+l.length)%l.length];origen=pieza(i);history.replaceState(history.state,'',`#trabajo/${P[i].id}`);abrir(i)};
ficha.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.dataset.ir?mover(+b.dataset.ir):salir()});
ficha.addEventListener('cancel',e=>{e.preventDefault();salir()});
ficha.addEventListener('keydown',e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')mover(1);if(e.key==='ArrowLeft')mover(-1)});

/* ---------- The mob: pistas y reproductor (SoundCloud carga solo al pedirlo) */
const suma=PISTAS.reduce((a,p)=>a+p.n,0),tope=Math.max(...PISTAS.map(p=>p.n));
$('[data-total]').textContent=mil(suma);$('[data-pistas]').textContent=PISTAS.length;
const lista=$('.pistas'),sonando=$('#sonando');
lista.innerHTML=PISTAS.map((p,i)=>`<li><button data-p="${i}" aria-pressed="false" style="--v:${Math.max(.003,p.n/tope).toFixed(4)}"><time>${p.a}</time><b>${p.t}</b><span>${p.k==='Remix'?'Remix a '+p.q:p.k}</span><em>${mil(p.n)}</em></button></li>`).join('');
lista.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=PISTAS[b.dataset.p];$$('button',lista).forEach(x=>x.setAttribute('aria-pressed',x===b));
  sonando.hidden=false;sonando.innerHTML=`<iframe title="Reproductor de SoundCloud: ${p.t}" allow="autoplay" height="120" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(p.u)}&color=%23ff4b14&auto_play=true&visual=false&show_comments=false&hide_related=true"></iframe>`});

/* ---------- escena y ciclo único */
const canvas=$('#escena'),sets=$$('.set'),barra=$('.barra'),riel=$('.riel');
riel.innerHTML=sets.map(s=>`<a href="#${s.id}"><span>${s.dataset.nombre}</span></a>`).join('');const puntos=$$('a',riel);
let E=null;try{E=crear(canvas,{quieto})}catch(x){console.warn(x)}
if(!E)raiz.classList.add('sin-gl');
let tops=[],pos=0,sucio=true,prev=0,lento=0,sy=scrollY,opacos=[],actualCap=-1,clip=CLIPS[0];
const bloques=sets.map(s=>$('.texto-cap,.saludo',s));
const planos=()=>{tops=sets.map(s=>s.offsetTop);opacos=[[$('#musica').offsetTop,$('#contacto').offsetTop]]};
const medir=()=>{ajustar();acomodar();E?.lista&&E.medir();planos();sucio=true};
let anchoPrevio=innerWidth;addEventListener('resize',()=>{if(raton||innerWidth!==anchoPrevio){anchoPrevio=innerWidth;medir()}else{E?.lista&&E.medir();planos()}});
document.fonts.load('800 1em Orbitron','O').catch(()=>{});document.fonts.ready.then(medir);new ResizeObserver(planos).observe(document.body);
if(E){E.alCambiar=c=>{clip=c};E.cargar().then(()=>{sucio=true;raiz.classList.add('lista')}).catch(x=>{console.warn(x);raiz.classList.add('sin-gl')})}
const abrirPor=(id,b)=>{const i=P.findIndex(p=>p.id===id);ir(i);origen=b};
$('#abrir-clip').addEventListener('click',e=>abrirPor(clip,e.currentTarget));$$('[data-abrir]').forEach(b=>b.addEventListener('click',()=>abrirPor(b.dataset.abrir,b)));

function posicion(y){let p=0;const h=innerHeight,u=tops.length-1;for(let i=1;i<u;i++)p+=Math.max(0,Math.min(1,(y+h-tops[i])/h));return y>opacos[0][0]+h*.5?u:p}
function cuadro(ms){
  requestAnimationFrame(cuadro);const bruto=(ms-prev)/1000;prev=ms;if(!tops.length)return;const dt=Math.min(.05,bruto),y=scrollY,h=innerHeight,vs=y-sy;sy=y;
  const[o0,o1]=opacos[0],tapa=y+h*.06>=o0&&y+h*.06<o1,oculta=ficha.open||(y>=o0+h*.2&&y+h<=o1);
  barra.classList.toggle('lejos',y>h*.7);barra.classList.toggle('solida',tapa);riel.classList.toggle('fuera',y+h*.6>o0&&y+h*.5<o1);
  const meta=posicion(y),cap=Math.round(meta);
  if(cap!==actualCap){actualCap=cap;puntos.forEach((a,i)=>a.toggleAttribute('aria-current',i===cap));raiz.style.setProperty('--acento',TINTA[sets[cap].dataset.estado]);}
  if(oculta){pos=meta;E?.video(false);if(!sucio)return}sucio=false;
  pos+=(meta-pos)*(quieto?1:1-Math.exp(-6.5*dt));if(Math.abs(meta-pos)<.0015)pos=meta;if(Math.abs(meta-pos)>1.6)pos=meta+Math.sign(pos-meta)*.9*(meta<tops.length-1);
  // el texto se desvanece al entrar y salir, para no encimarse con el siguiente
  for(let i=0;i<tops.length;i++){const a=tops[i]-y,z=(tops[i+1]??1e9)-y;if(a>h||z<0)continue;const o=i===5||i===6?Math.min(1,(h-a)/(h*.5)):Math.min(1,i?(h-a)/(h*.5):1,Math.max(0,(z-h*.42)/(h*.4)));bloques[i].style.opacity=Math.max(0,o).toFixed(3)}
  for(const g of titulos){const r=g.sec.getBoundingClientRect(),q=quieto?1:Math.max(0,Math.min(1,(h-r.top)/h));if(r.bottom<-h||r.top>h||Math.abs(q-g.v)<.002)continue;g.v=q;g.e.style.transform=`translate(-50%,${(-(1-q)*22).toFixed(2)}vh)`}
  if(y<h*1.2&&!quieto)ola(dt);
  if(E?.lista){E.video(!quieto?pos>.35&&pos<1.75&&!document.hidden:pos>.35&&pos<1.75);E.dibuja(dt,pos,vs);
    if(bruto<.2){lento+=((bruto>.024?1:0)-lento)*.03;if(lento>.6){E.calidad();lento=0}}}
}
requestAnimationFrame(cuadro);

/* ---------- puntero: apartar y girar */
let arr=null;
addEventListener('pointermove',e=>{const s=e.target.closest?.('.set');if(e.pointerType==='mouse'){ratonX=s===sets[0]?e.clientX:-1;ratonY=e.clientY;s&&E?.lista?E.raton(e.clientX,e.clientY):E?.fuera()}
  if(arr){E?.empuja(e.clientX-arr.x,e.pointerType==='mouse'?e.clientY-arr.y:0);arr.x=e.clientX;arr.y=e.clientY}},{passive:true});
addEventListener('pointerdown',e=>{if(e.button||!e.target.closest?.('.set')||e.target.closest('a,button,p,h1,h2'))return;arr={x:e.clientX,y:e.clientY};E?.toma(true);raiz.classList.add('gira')});
const suelta=()=>{arr=null;E?.toma(false);raiz.classList.remove('gira')};addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);
document.addEventListener('pointerleave',()=>{ratonX=-1;E?.fuera()});

if(delHash()>=0)abrir(delHash());
