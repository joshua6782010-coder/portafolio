// Movimiento de la página: portada líquida, franjas, firma, paseo horizontal, vitrina, abanico y pie. Todo en un solo ciclo.
import {motor} from './motor.js';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],raiz=document.documentElement;
const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),BPM=128/60;
/* ---------- desplazamiento suave: la rueda mueve una meta y la página la alcanza */
let meta=scrollY,propio=false,suave=false;
export const irA=e=>{const y=typeof e==='number'?e:e.getBoundingClientRect().top+scrollY;if(!suave)return scrollTo({top:y,behavior:'instant'});meta=y;propio=true};
/* paseo: proyecto, ancho y altura en vh */
const PASEO=[['norma',62,16],['mailo',38,52],'Trabajo de principio a fin: guion, diseño, animación, voz, música y publicación.',['sumco-cat',44,12],['espacio',74,30],['tarjeta-navidad',34,14],['equipos-cat',36,34],'Programo buena parte de lo que animo. Cambiar un texto, una marca o un idioma no obliga a empezar de cero.',['oblak',66,14],['batia-web',42,50],['sumco-inst',70,18]];
const MANO=['kinetia-promo','servicia-3d','norma-v','effect','asistia','expo-lv','kaivac'];
/* vitrina: objeto, etiqueta, destino y pose */
const VIT=[['audifonos','Sobre mí','#sobre',{z:.80,y:-.32,gy:-.5,gx:.12,tipo:5}],['lampara','Video','video',{z:1,gy:-.42,gx:.08,tipo:1}],['robot','3D','3d'],['cursor','Web','web',{z:1.02,gy:.42,gx:.06,tipo:4}],
['pluma','Diseño','diseno',{z:.86,y:-.26,gy:-.35,gx:.1}],['tornamesa','The mob','#musica',{z:.76,gy:-.35,gx:.72,tipo:5}],['cinta','Todo','total',{z:.76,gy:-.4,gx:.18}],['lampara','Contacto','#contacto',{z:1,gy:.38,gx:.08,tipo:2}]];

export function efectos({P,cuantos,quieto,raton,ocupado,ver}){
  const movil=()=>innerWidth<=760,id=k=>P.findIndex(p=>p.id===k);
  
  /* ----- contenido que sale de los datos */
  $$('[data-rueda]').forEach(e=>{const t=e.textContent;e.innerHTML=`<span class="r"><span>${t}</span><span aria-hidden="true">${t}</span></span>`});
  let li=0;$$('.nombre>*').forEach(e=>{e.innerHTML=[...e.textContent].map(l=>`<i style="--i:${li++}">${l}</i>`).join('')});
  const partir=e=>{e.innerHTML=[...e.childNodes].flatMap(n=>n.textContent.split(/\s+/).filter(Boolean).map(w=>[w,n.nodeName==='EM'])).reduce((a,[w,em])=>{if(/^[,.]$/.test(w[0])&&a.length)a[a.length-1][2]=w;else a.push([w,em,'']);return a},[]).map(([w,em,c],i)=>`<span style="--i:${i}">${em?`<em>${w}</em>`:w}${c}</span>`).join(' ')};
  $$('.sube').forEach(partir);partir($('.lema p'));const palabras=$$('.lema p>span');
  const foto=(p,v)=>`<img alt="" loading="lazy" decoding="async" src="medios/p/${p.id}-0.webp">${v&&p.m[0].v&&!quieto?`<video muted loop playsinline preload="none" data-src="medios/l/${p.id}.mp4"></video>`:''}`;
  $('.pista').innerHTML=PASEO.map((x,k)=>{if(typeof x==='string')return`<p style="--w:44vh;--y:${k%2?40:58}vh">${x}</p>`;const p=P[id(x[0])];return`<a href="#trabajo/${p.id}" data-i="${id(x[0])}" style="--w:${x[1]}vh;--y:${x[2]}vh;--r:${p.r}"><span class="foto">${foto(p,true)}</span><b>${p.titulo}</b><small>${p.marca}</small></a>`}).join('');
  $('.mano').innerHTML=MANO.map((k,i)=>{const p=P[id(k)];return`<a href="#trabajo/${k}" data-i="${id(k)}" style="--n:${i-3};z-index:${9-Math.abs(i-3)}" aria-label="${p.titulo}">${foto(p,true)}<b>${p.titulo}</b></a>`}).join('');
  $('.rejilla').innerHTML=VIT.map(([k,n,d])=>`<a href="${d[0]==='#'?d:'#trabajo'}"${d[0]==='#'?'':` data-tipo="${d}"`}>${k==='robot'?'<img alt="" loading="lazy" src="medios/arte/robot-m.webp" style="object-fit:cover;-webkit-mask:radial-gradient(closest-side,#000 70%,transparent);mask:radial-gradient(closest-side,#000 70%,transparent)">':'<canvas></canvas>'}<span>${n}${d[0]==='#'?'':`<sup>${cuantos(d)}</sup>`}</span></a>`).join('');
  $('.rejilla').addEventListener('click',e=>{const a=e.target.closest('[data-tipo]');if(a){e.preventDefault();ver(a.dataset.tipo)}});
  // las barras de la tarjeta de la portada
  $('.ondas').style.setProperty('--m',`linear-gradient(90deg,${[5,9,14,8,18,24,15,20,11,24,17,9,21,13,6,18,24,12,16,8,22,14,19,10,5].map((h,i,a)=>`rgb(0 0 0/${h/24}) ${i/a.length*100}% ${(i+1)/a.length*100}%`).join(',')})`);

  /* ----- menú y enlaces internos */
  const menu=$('#menu'),cierra=()=>menu.close();$('.barra .abre').addEventListener('click',()=>menu.showModal());$('.cierra').addEventListener('click',cierra);
  addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||a.dataset.i||a.dataset.tipo||e.ctrlKey||e.metaKey)return;const s=document.getElementById(a.hash.slice(1));if(!s)return;e.preventDefault();if(menu.open)cierra();irA(a.hash==='#inicio'?0:s);if(a.classList.contains('salto')||e.detail===0){s.tabIndex=-1;s.focus({preventScroll:true})}});
  suave=raton&&!quieto;
  if(suave){addEventListener('wheel',e=>{if(e.ctrlKey||e.defaultPrevented||ocupado()||menu.open)return;e.preventDefault();if(!propio)meta=scrollY;const d=e.deltaMode===1?e.deltaY*36:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;meta=lim(meta+d,0,raiz.scrollHeight-innerHeight);propio=true},{passive:false});
    for(const k of['keydown','pointerdown'])addEventListener(k,e=>{if(e.type==='keydown'&&!/^(Arrow|Page|Home|End| )/.test(e.key))return;propio=false})}

  /* ----- aparecer al entrar */
  const ojo=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting)x.target.classList.add('ve')}),{threshold:.35});$$('.sube,.firma').forEach(e=>quieto?e.classList.add('ve'):ojo.observe(e));
  const cine=new IntersectionObserver(l=>l.forEach(x=>{const v=x.target;if(x.isIntersecting&&!quieto){if(v.dataset.src){v.src=v.dataset.src;delete v.dataset.src}v.play().then(()=>v.classList.add('va')).catch(()=>{})}else v.pause()}),{threshold:.2});
  $$('.pista video,.puertas video,.franja video').forEach(v=>cine.observe(v));
  // abanico: el video corre al apuntar; en celular, el del centro
  const cartas=$$('.mano a');const corre=(a,si)=>{const v=$('video',a);if(!v)return;if(si){if(v.dataset.src){v.src=v.dataset.src;delete v.dataset.src}v.play().then(()=>v.classList.add('va')).catch(()=>{})}else{v.pause();v.classList.remove('va')}};
  cartas.forEach((a,i)=>{const s=x=>cartas.forEach((b,j)=>b.style.setProperty('--l',x?Math.max(0,1-Math.abs(i-j)*.55):0));for(const[k,x]of[['pointerenter',1],['focus',1],['pointerleave',0],['blur',0]])a.addEventListener(k,()=>{if(!raton&&k[0]==='p')return;s(x);corre(a,x)})});
  if(!raton)new IntersectionObserver(l=>corre(cartas[3],l[0].isIntersecting),{threshold:.6}).observe(cartas[3]);

  /* ----- motor 3D */
  let M=null;try{M=motor({movil:movil()})}catch(x){console.warn(x)}
  if(!M)raiz.classList.add('sin-gl','lista');
  const mk=e=>{const c=$(e);return{c,x:c.getContext('2d'),m:M?.mancha(),px:0,py:0,ax:null,ay:0,rx:0,ry:0,quieto:9,vis:true}},A=M&&mk('#cara'),B=M&&mk('#cara2');
  const escucha=(S,zona)=>{const f=e=>{const q=S.c.getBoundingClientRect(),asp=q.width/q.height;S.px=((e.clientX-q.left)/q.width-.5)*asp;S.py=.5-(e.clientY-q.top)/q.height;S.quieto=0};zona.addEventListener('pointermove',f,{passive:true});zona.addEventListener('pointerdown',f,{passive:true})};
  let calidad=1,lento=0,piezas=[],vVid=null;
  if(M){escucha(A,$('.portada'));escucha(B,$('.panel'));
    Promise.all([M.retrato(),M.carga('audifonos')]).then(()=>raiz.classList.add('lista')).catch(x=>{console.warn(x);raiz.classList.add('sin-gl','lista')});
    piezas=$$('.rejilla a').map((a,i)=>{const c=$('canvas',a);return c&&{a,c,x:c.getContext('2d'),k:VIT[i][0],o:VIT[i][3],g:0,v:0,mx:0,my:0,enc:false,vis:false}}).filter(Boolean);
    piezas.forEach(z=>{z.a.addEventListener('pointerenter',()=>z.enc=true);z.a.addEventListener('pointerleave',()=>{z.enc=false;z.mx=z.my=0});z.a.addEventListener('pointermove',e=>{const q=z.a.getBoundingClientRect();z.mx=(e.clientX-q.left)/q.width*2-1;z.my=1-(e.clientY-q.top)/q.height*2;if(e.pointerType==='mouse')z.v+=e.movementX*.03})});
    const vi=new IntersectionObserver(l=>l.forEach(x=>{piezas.find(z=>z.a===x.target).vis=x.isIntersecting}));piezas.forEach(z=>vi.observe(z.a));
    // los modelos y el video de la lámpara se bajan al acercarse a la vitrina
    new IntersectionObserver((l,o)=>{if(!l[0].isIntersecting)return;o.disconnect();for(const k of new Set(piezas.map(z=>z.k)))M.lista(k)||M.carga(k).catch(x=>console.warn(x));vVid=Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true,src:'medios/l/norma.mp4'});M.video(vVid);if(quieto)vVid.preload='auto'},{rootMargin:'150% 0px'}).observe($('.vitrina'))}

  /* ----- medidas */
  const franja=$('.franja'),filas=$$('.fila'),lema=$('.lema'),paseo=$('.paseo'),pista=$('.pista'),fotos=$$('.pista>*'),rej=$('.rejilla'),cel=$$('.rejilla a'),mano=$('.mano'),pie=$('.pie'),panel=$('.panel'),nombre=$('.nombre'),portada=$('.portada');let R={},an=0;
  const arriba=e=>{let y=0;for(;e;e=e.offsetParent)y+=e.offsetTop;return y};
  function medir(){const w=raiz.clientWidth,h=innerHeight,m=movil();
    nombre.style.fontSize='100px';const f=$$('.nombre>*').map(e=>$$('i',e).reduce((a,i)=>a+i.getBoundingClientRect().width,0)),u=nombre.clientWidth;nombre.style.fontSize=(m?100*u/Math.max(...f)*.97:Math.min(100*u/(f[0]+f[1]+26),h*.24))+'px';
    portada.style.setProperty('--nh',nombre.offsetHeight+'px');paseo.style.height='auto';const l=pista.scrollWidth-w;paseo.style.height=Math.round(l+h)+'px';
    R={w,h,l,franja:arriba(franja),fH:franja.offsetHeight,lema:arriba(lema),lH:lema.offsetHeight,paseo:arriba(paseo),rej:arriba(rej),mano:arriba(mano),mH:mano.offsetHeight,pie:arriba(pie),fin:raiz.scrollHeight,fx:fotos.map(e=>[e.offsetLeft,e.offsetWidth]),A:[portada.clientWidth,portada.clientHeight],B:[panel.clientWidth,panel.clientHeight]};
    // panel del pie con pestaña arriba y muescas abajo
    const[W,H]=R.B,r=Math.min(26,W*.05),t=Math.min(W*.13,190),k=Math.min(26,H*.03),b=Math.min(W*.19,250),d=m?0:30;
    panel.style.clipPath=`path("M0 ${k+r}Q0 ${k} ${r} ${k}H${W/2-t-40}C${W/2-t-10} ${k} ${W/2-t-10} 0 ${W/2-t+24} 0H${W/2+t-24}C${W/2+t+10} 0 ${W/2+t+10} ${k} ${W/2+t+40} ${k}H${W-r}Q${W} ${k} ${W} ${k+r}V${H-r-d}Q${W} ${H-d} ${W-r} ${H-d}${d?`H${W-b}C${W-b-24} ${H-d} ${W-b-20} ${H} ${W-b-50} ${H}H${b+50}C${b+20} ${H} ${b+24} ${H-d} ${b} ${H-d}`:''}H${r}Q0 ${H-d} 0 ${H-d-r}Z")`}
  let ap=0;addEventListener('resize',()=>{if(raton||innerWidth!==ap){ap=innerWidth;medir()}});ap=innerWidth;document.fonts.load('800 1em Orbitron','O').catch(()=>{});document.fonts.ready.then(medir);
  let alto=0;new ResizeObserver(()=>{if(Math.abs(raiz.scrollHeight-alto)>2){medir();alto=raiz.scrollHeight}}).observe($('.muro'));medir();addEventListener('load',medir);

  /* ----- ciclo */
  const dpr=()=>Math.min(devicePixelRatio||1,1.5)*calidad;
  function cabeza(S,modo,t,dt,compas){const[w,h]=modo?R.B:R.A;if(!w)return;const asp=w/h,m=movil();S.quieto+=dt;
    const W=Math.round(w*dpr()),H=Math.round(h*dpr()),caja=modo?(m?[.09,-.10,.60,.60]:[.115,-.13,.74,.74]):(m?[.10,-.11,.80,.80]:[asp/2-.49,-.01,1.02,1.02]),cx=caja[0]-.13*caja[2],cy=caja[1]+.2*caja[3];
    let x=S.px,y=S.py,f=1;
    if(S.quieto>1.6){const q=t*.62,p=(t*.21)%1;x=cx+Math.sin(q*1.7)*.21*caja[2];y=cy+Math.cos(q*1.13)*.17*caja[3];f=p<.72?1:0}   // sin cursor, la mancha pasea sola
    if(quieto)f=0;if(S.ax===null||Math.hypot(x-S.ax,y-S.ay)>.5){S.ax=x;S.ay=y}
    S.m.paso(asp,{t,dt,seg:[S.ax,S.ay,x,y],radio:(m?.115:.15)*(S.quieto>1.6?.9:1),fuerza:f,entra:!modo&&!quieto});S.ax=x;S.ay=y;
    const k=1-Math.exp(-5*dt),tx=S.quieto>4?0:lim(S.px/asp*2,-1,1),ty=S.quieto>4?0:lim(S.py*2,-1,1);S.rx+=(tx-S.rx)*k;S.ry+=(ty-S.ry)*k;
    M.cabeza(S.x,W,H,{man:S.m,caja,modo,t,raton:[S.rx,S.ry],ojo:[S.rx,S.ry],compas})}
  let prev=0,sy=scrollY,vel=0,corr=0,turno=0,vistoA=false;
  function cuadro(ms){requestAnimationFrame(cuadro);const bruto=(ms-prev)/1000;prev=ms;const dt=Math.min(.05,bruto),t=ms/1000;
    if(suave&&propio&&!ocupado()){const d=meta-scrollY;if(Math.abs(d)<.6)propio=false;else scrollTo({top:Math.abs(d)<1.5?meta:scrollY+d*(1-Math.exp(-9*dt)),behavior:'instant'})}
    const y=scrollY,h=innerHeight;vel+=((y-sy)-vel)*.2;sy=y;if(ocupado()||menu.open)return;const compas=quieto?0:Math.exp(-((t*BPM)%1)*5);
    const eF=y+50>R.franja&&y+50<R.franja+R.fH-20;raiz.classList.toggle('sobre-acento',eF);raiz.classList.toggle('lejos',y>h*.9);
    if(y<R.franja+R.fH&&y+h>R.franja){const p=lim((y+h-R.franja)/(R.fH+h));corr+=dt*(quieto?0:.02)+Math.abs(vel)*.00012;filas.forEach((e,i)=>{const s=i%2?-1:1,W=e.firstElementChild.offsetWidth+parseFloat(getComputedStyle(e).columnGap),o=((corr*.9+p*.55)*W)%W;e.style.transform=`translate3d(${(s>0?-o:o-W).toFixed(1)}px,0,0) skewX(${lim(-vel*.12*s,-9,9).toFixed(2)}deg)`});franja.style.setProperty('--s',(.62+.46*p).toFixed(3));franja.style.setProperty('--c',(lim((y+h-R.franja-R.fH+h*.4)/h)*13).toFixed(2)+'vh')}
    if(y<R.lema+R.lH&&y+h>R.lema){const p=lim((y+h*.82-R.lema-h*.35)/(R.lH-h*.55));palabras.forEach((e,i)=>e.style.setProperty('--o',(.14+.86*lim(p*(palabras.length+3)-i,0,1)).toFixed(3)))}
    if(y+h>R.paseo&&y<R.paseo+R.l+h){const p=lim((y-R.paseo)/R.l),x=p*R.l;pista.style.transform=`translate3d(${-x.toFixed(1)}px,0,0)`;const q=lim((p-.25)/.6);paseo.style.background=`rgb(${Math.round(58*q)} ${Math.round(18*q)} ${Math.round(6*q)})`;fotos.forEach((e,i)=>{const c=(R.fx[i][0]+R.fx[i][1]/2-x)/R.w;e.classList.toggle('en',c<.82&&c>-.1)})}
    if(y+h>R.rej-h*.2&&y<R.rej+h*2.5){const p=(y+h-R.rej)/h,n=movil()?2:4;cel.forEach((e,i)=>e.style.setProperty('--p',quieto?0:((i%n%2?-1:1)*(p-1)*-26).toFixed(1)+'px'))}
    if(y+h>R.mano&&y<R.mano+R.mH)mano.style.setProperty('--a',quieto?1:(1-Math.pow(1-lim((y+h-R.mano-R.mH*.15)/(R.mH*.75)),3)).toFixed(3));
    if(!M)return;
    const va=y<R.franja,vb=y+h>R.pie+20;if(va&&M.lista('audifonos')){if(!vistoA&&raiz.classList.contains('lista')){vistoA=true;A.m.reinicia()}cabeza(A,0,t,dt,compas)}if(vb)cabeza(B,1,t,dt,compas);
    const vis=piezas.filter(z=>z.vis);if(vVid){const l=vis.some(z=>z.k==='lampara');l&&!quieto?vVid.paused&&vVid.play().catch(()=>{}):vVid.pause()}
    turno++;vis.forEach((z,i)=>{const cada=calidad<.8?3:1;const p=dt*cada;if((turno+i)%cada&&!z.enc)return;const l=Math.min(520,Math.round(z.c.clientWidth*Math.min(devicePixelRatio||1,1.5)/8)*8);if(!l)return;z.v*=Math.exp(-2.2*p);z.g+=z.v*p;if(!z.enc)z.g+=(Math.round(z.g/(2*Math.PI))*2*Math.PI-z.g)*(1-Math.exp(-1*p));
      const o=z.o;M.pieza(z.x,z.k,l,{...o,gy:o.gy+z.g+z.mx*.35+(quieto?0:Math.sin(t*.5+i)*.16),gx:o.gx-z.my*.22,luz:z.enc?[z.mx*2.6,z.my*2.6,2.6]:[Math.sin(t*.4+i)*1.8,1.4,2.8],ojo:[z.mx||Math.sin(t*.8)*.6,z.my],t,compas,brillo:z.enc?1:.45})});
    if(bruto<.2&&(va||vb||vis.length)){lento+=((bruto>.026?1:0)-lento)*.03;if(lento>.6&&calidad>.55){calidad*=.82;lento=0}}
  }
  requestAnimationFrame(cuadro);
}
