// Objetos con luz LED en WebGL2 (sin librerías): lámpara que reproduce videos en puntos, luz que sigue al cursor.
import {objetos} from './objetos.js';
const N='#ff4b14';
export const TINTA={inicio:N,video:N,'3d':N,web:N,diseno:N,mob:N,final:N};
export const CLIPS=['norma','sumco-inst','ciudad','norma-como','espacio','reclutai'];
const ORD=['inicio','video','3d','web','diseno','mob','final'];
/* a: archivo · o: centro del objeto en la imagen · p/z: lugar y tamaño en pantalla · mp/mz: igual en celular (0 a 1, desde arriba)
   led: 0 nada, 1 video en la lámpara, 2 cara en la lámpara, 3 barrido, 4 diagonal, 5 giro a 128 BPM */
const ARTE={
  inicio:{a:'cinta',o:[.49,.53],p:[.85,.85],z:1.55,mp:[.5,.5],mz:1.2,led:0,luz:1.5},
  video:{a:'lampara',o:[.5,.49],p:[.5,.62],z:1.08,mp:[.5,.46],mz:1.3,led:1,luz:1.5},
  '3d':{a:'robot',o:[.54,.5],p:[.5,.72],z:.95,mp:[.5,.47],mz:1.3,led:3,luz:1.5},
  web:{a:'cursor',o:[.5,.46],p:[.5,.6],z:1,mp:[.5,.46],mz:1.45,led:4,luz:1.4},
  diseno:{a:'pluma',o:[.5,.56],p:[.83,.52],z:1.25,mp:[.5,.46],mz:1.2,led:0,luz:1.5},
  mob:{a:'tornamesa',o:[.5,.5],p:[.5,.62],z:1.18,mp:[.5,.46],mz:1.12,led:5,luz:1.6},
  final:{a:'lampara',o:[.5,.49],p:[.5,.62],z:1.08,mp:[.5,.46],mz:1.3,led:2,luz:1.5}};
/* versión 3D: p/z y mp/mz como arriba · gy/gx: pose en radianes · v: cuánto gira con el scroll · piso: altura del piso bajo el centro (0 = sin reflejo) */
const TRES={
  inicio:{p:[.835,.78],z:1.34,mp:[.5,.50],mz:1.02,gy:-.42,gx:.16,v:.8,piso:0},
  video:{p:[.5,.62],z:1.08,mp:[.5,.46],mz:1.3,gy:-.34,gx:.03,v:1.25,piso:.304},
  web:{p:[.5,.62],z:1.06,mp:[.5,.46],mz:1.35,gy:.42,gx:.06,v:1.4,piso:.335},
  diseno:{p:[.80,.595],z:1.16,mp:[.46,.50],mz:.98,gy:-.30,gx:.14,v:.8,piso:0},
  mob:{p:[.535,.655],z:.84,mp:[.5,.47],mz:.76,gy:-.26,gx:.72,v:.9,piso:0},
  final:{p:[.5,.62],z:1.08,mp:[.5,.46],mz:1.3,gy:-.16,gx:.03,v:1.25,piso:.304}};
const VS=`#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;v=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const H=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;`;
const ESTELA=H+`uniform sampler2D a;uniform vec2 p,q;uniform float asp,k,f;void main(){vec2 e=v-p,b=q-p;e.x*=asp;b.x*=asp;float h=clamp(dot(e,b)/max(dot(b,b),1e-6),0.,1.);float d=length(e-b*h);o=vec4(max(texture(a,v).r*k-.002,f*smoothstep(.075,.0,d)));}`;
const LED=`vec3 led(float l,vec2 q,float fino){vec2 c=q-.5;float d=length(c),m=mix(.42,smoothstep(.47,.30,d),fino);l=clamp(l,0.,1.);
  vec3 off=vec3(.034,.017,.012)*(1.+c.y*1.6)*m;vec3 on=vec3(1.,.20,.02)*pow(l,1.3)*2.1*m+vec3(1.,.62,.22)*pow(l,2.6)*exp(-d*d*16.)*1.5;return off+on+vec3(1.,.16,.02)*l*l*.09;}`;
const CARA=`float cara(vec2 q){ // dos ojos que miran al cursor y parpadean, y una sonrisa
  float pa=1.-.93*smoothstep(.94,.97,sin(t*.9)*.5+.5)*step(.5,fract(t*.143));vec2 e=vec2(abs(q.x)-.34,(q.y-.2)/pa)-vec2(0.,0.);float oj=smoothstep(.25,.20,length(e*vec2(1.15,.85)));
  vec2 g=vec2(q.x-sign(q.x)*.34,q.y-.2)-ojo*vec2(.09,.1);oj*=1.-.96*smoothstep(.115,.07,length(g));
  float r=length(q-vec2(0.,.02)),bo=smoothstep(.075,.03,abs(r-.56))*step(q.y,-.26);return max(oj,bo);}`;
const VER=H+`uniform sampler2D A,B,vid,est,mA,mB;uniform vec4 dA,dB;uniform vec2 res,raton,luzp,eA,eB,cA,cB,ojo;uniform float t,f,hay,kA,kB,lA,lB,compas;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
${LED}
${CARA}
// objeto 3D ya iluminado, con reflejo en el piso y resplandor. d: centro en pantalla, tamaño y altura del piso (tamaño 0 = usar la foto)
vec4 tres(sampler2D m,vec2 p,vec4 d,float tipo){float asp=res.x/res.y;vec2 uv=p/vec2(asp,1.)+.5,z=(p-d.xy)/d.z;vec4 x=texture(m,uv);vec3 k=-log(1.-min(x.rgb,.985))/1.25,f=vec3(0.);
  float en=tipo>.5&&tipo<1.5?hay:tipo>4.5?.55+compas*.5:tipo>1.5?.9:0.;
  if(d.w>0.){float bajo=-d.w-z.y;if(bajo>0.&&bajo<.4){vec4 rf=vec4(0.);float bl=(.002+bajo*.035)*d.z/asp;vec2 ur=vec2(uv.x,(2.*(d.y-d.w*d.z)-p.y)+.5);for(int i=-2;i<3;i++)rf+=texture(m,ur+vec2(float(i)*bl,abs(float(i))*bl*.5))*.2;f+=rf.rgb*rf.a*.30*exp(-bajo*7.);
      f+=vec3(1.,.17,.02)*(.10*exp(-pow(abs(abs(z.x)-.52)*2.4,2.))+en*.10*exp(-z.x*z.x*9.))*smoothstep(0.,.16,bajo)*exp(-bajo*3.);f*=smoothstep(.4,.22,bajo);}}
  f+=vec3(1.,.17,.02)*en*.035*exp(-dot(z,z)*9.);return vec4(mix(f,k,x.a),x.a);}
vec4 arte(sampler2D s,vec2 p,vec2 e,vec2 c,float tipo,float luz){
  vec2 q=p/e;q+=raton*-.008+vec2(0.,sin(t*.7)*.003);q.x/=16./9.;q+=c;
  if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec4(0.);
  vec4 x=texture(s,q);vec2 b=smoothstep(vec2(0.),vec2(.07),q)*smoothstep(vec2(0.),vec2(.07),1.-q);vec3 k=x.rgb*b.x*b.y;
  // tono: del ámbar del render al naranja quemado
  float n=smoothstep(.02,.18,k.r-k.b);k.g*=mix(1.,.60,n);k.b*=mix(1.,.45,n);k*=vec3(1.05,.98,.95);
  // luz que sigue al cursor
  vec2 dl=p-luzp;k*=luz*(.72+1.25*exp(-dot(dl,dl)*4.5));
  float m=x.a;vec2 qi=vec2(q.x,1.-q.y);
  if(tipo>2.5){float L=smoothstep(.42,.72,x.r)*smoothstep(.18,.42,x.r-x.b),w;
    if(tipo<3.5)w=pow(.5+.5*sin(qi.x*22.-t*3.2),5.);else if(tipo<4.5)w=pow(.5+.5*sin((qi.x*1.2+qi.y)*11.-t*3.4),4.);
    else{vec2 g=(qi-vec2(.461,.378))*vec2(16./9.,2.9);w=pow(.5+.5*cos(atan(g.y,g.x)*2.-t*2.2),3.)*.8+compas;}
    k+=k*L*w*2.6;k+=vec3(1.,.17,.02)*L*w*.25;}
  else if(tipo>.5){vec2 g=(qi-vec2(.5015,.474))*vec2(16./9.,-1.)/.2135;float r=length(g);
    if(r<1.02){float G=50.;vec2 u=(g*.5+.5)*G,ce=(floor(u)+.5)/G*2.-1.,fr=fract(u);float px=res.y*e.y*.427/G,fino=smoothstep(2.6,4.5,px),l;
      if(tipo<1.5){vec3 cl=texture(vid,vec2(.5+ce.x*.5*(9./16.)*1.12,.5-ce.y*.5*1.12)).rgb;l=smoothstep(.05,.82,dot(cl,vec3(.34,.5,.16)))*hay;}else l=cara(ce);
      l*=.93+.07*h(floor(u)+floor(t*12.));vec3 z=led(l,fr,fino);z+=vec3(.10,.085,.08)*pow(max(0.,1.-length(g-vec2(-.25,.62))*1.5),2.);
      float bo=smoothstep(1.,.965,r)*(1.-.45*smoothstep(.75,1.,r));k=mix(k,z,bo);}
    else k+=vec3(1.,.17,.02)*hay*.10*exp(-(r-1.)*3.2)*(.4+luz*.4)*(x.a*.8+.2);}
  return vec4(k,m);}
void main(){
  float asp=res.x/res.y;vec2 p=(v-.5)*vec2(asp,1.);bool cruza=f>.001&&f<.999;vec4 k;
  #define VA(q) (dA.z>0.?tres(mA,q,dA,kA):arte(A,q,eA,cA,kA,lA))
  #define VB(q) (dB.z>0.?tres(mB,q,dB,kB):arte(B,q,eB,cB,kB,lB))
  if(!cruza){if(f<.5)k=VA(p);else k=VB(p);}
  else{ // el cambio de capítulo recorre la pantalla como un panel LED que se enciende
    float G=max(30.,min(54.,res.y/15.));vec2 u=v*vec2(asp,1.)*G,ce=floor(u),pc=(ce+.5)/G-vec2(asp,1.)*.5;float fr=(pc.y+.5)-(f*1.6-.3)+(h(ce)-.5)*.34,ba=smoothstep(.17,.09,abs(fr));
    vec2 z=ba>.5?pc:p;if(fr>0.)k=VA(z);else k=VB(z);
    float l=clamp(dot(k.rgb,vec3(.6,.5,.3))*1.5,0.,1.);l=max(l,smoothstep(.05,.0,abs(fr))*(.35+.65*h(ce+7.)));k=mix(k,vec4(led(l,fract(u),1.),max(k.a,l)),ba);}
  // panel apagado de fondo: se enciende por donde pasa el cursor
  float gs=max(11.,res.y/62.);vec2 w=gl_FragCoord.xy/gs;float es=texture(est,(floor(w)+.5)*gs/res).r;es*=.55+.45*h(floor(w));float d=length(fract(w)-.5);
  vec3 pt=(vec3(1.,.2,.03)*es*es*1.5+vec3(1.,.6,.2)*pow(es,4.)*exp(-d*d*20.))*smoothstep(.36,.22,d)*(1.-k.a);
  float lu=max(k.r,max(k.g,k.b)),a=max(k.a,smoothstep(.10,.55,lu));vec3 c=1.-exp(-(k.rgb)*1.25);c+=(h(gl_FragCoord.xy+fract(t))-.5)*.010*a;
  a=max(a,es*smoothstep(.36,.22,d));o=vec4(max(c+pt,0.),clamp(a,0.,1.));}`;

export function crear(canvas,{quieto}){
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
  const chico=innerWidth<=760;let W=1,Hh=1,asp=1,dpr=Math.min(devicePixelRatio||1,chico?1.75:1.5),lista=false,movil=chico,P={},vao,tex={},vid,est,nada;
  const sh=(p,t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)};
  const prog=f=>{const p=gl.createProgram();sh(p,gl.VERTEX_SHADER,VS);sh(p,gl.FRAGMENT_SHADER,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const c={};return{p,u:n=>c[n]??=gl.getUniformLocation(p,n)}};
  const nueva=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
  const lienzo=(w,h)=>{const t=nueva();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w,h}};
  const imgs={},suf=chico?'-m':'',baja=async n=>{if(n in imgs)return;imgs[n]=null;const r=await fetch(`medios/arte/${n}${suf}.webp`);if(!r.ok)throw Error(n);imgs[n]=await createImageBitmap(await r.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none'});if(lista)sube(n)};
  const sube=n=>{if(!imgs[n])return;tex[n]=nueva();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,imgs[n]);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)};
  const prepara=()=>{vao=gl.createVertexArray();P={ESTELA:prog(ESTELA),VER:prog(VER)};L3.prepara();est=[lienzo(192,108),lienzo(192,108)];vid=nueva();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));nada=nueva();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));tex={};for(const k in imgs)sube(k)};
  let act;const usa=(k,d)=>{act=P[k];gl.useProgram(act.p);gl.bindFramebuffer(gl.FRAMEBUFFER,d?d.f:null);gl.viewport(0,0,d?d.w:canvas.width,d?d.h:canvas.height)};
  const T=(n,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(act.u(n),i)},u1=(n,x)=>gl.uniform1f(act.u(n),x),u2=(n,x,y)=>gl.uniform2f(act.u(n),x,y),pinta=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  const medir=()=>{W=canvas.clientWidth;Hh=canvas.clientHeight;asp=W/Hh;movil=asp<.8;canvas.width=Math.round(W*dpr);canvas.height=Math.round(Hh*dpr)};
  const v=document.createElement('video');Object.assign(v,{muted:true,playsInline:true,preload:'auto'});let cual=0,ult=-1;
  const pon=i=>{cual=i%CLIPS.length;v.src=`medios/l/${CLIPS[cual]}.mp4`;ult=-1;E.alCambiar?.(CLIPS[cual]);if(E.conVideo)v.play().catch(()=>{})};v.onended=()=>pon(cual+1);
  let t=0,hay=0,mx=.5,my=.5,px=.5,py=.5,dentro=false,ax=0,ay=0,rx=0,ry=0,lx=.2,ly=.2,arr=0,agarra=false,ry3=0,rx3=0,vy=0,vx=0,foto=/[?&]foto/.test(location.search);const L3=objetos(gl,{led:LED,cara:CARA,shader:sh});
  // tamaño y lugar del objeto en pantalla
  const caja=k=>{const a=ARTE[k],z=movil?a.mz:a.z,p=movil?a.mp:a.p,e=(movil?asp*.98*(16/9)/1.75:Math.min(1,asp/(16/9)))*z;return{e:[e,e],c:[a.o[0]-(p[0]-.5)*asp/e*9/16-arr*.0002,1-a.o[1]+(p[1]-.5)/e]}};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();E.lista=lista=false});canvas.addEventListener('webglcontextrestored',()=>{prepara();E.lista=lista=true});
  const E={lista:false,conVideo:false,medir,
    // las fotos solo se bajan si el 3D no está disponible (o con ?foto=1); el robot siempre es foto
    async cargar(){const ids=[...new Set(ORD.map(k=>ARTE[k].a))],d3=k=>foto||k==='robot'?baja(k):L3.cargar(k).catch(x=>{console.warn(x);return baja(k)});await d3('cinta');medir();prepara();E.lista=lista=true;pon(0);for(const k of ids.slice(1))d3(k).catch(x=>console.warn(x))},
    empuja(dx,dy=0){arr+=dx;vy+=dx*.0011*60;vx+=dy*.0009*60},raton(x,y){mx=x/W;my=1-y/Hh;ax=mx*2-1;ay=my*2-1;if(!dentro){px=mx;py=my}dentro=true},fuera(){ax=ay=0;dentro=false},
    toma(si){agarra=si},
    calidad(){if(dpr>.85){dpr=Math.max(.85,dpr*.82);medir()}else if(L3.activo&&!foto){foto=true;Promise.all(ORD.map(k=>baja(ARTE[k].a))).then(()=>L3.activo=false)}/* equipo lento: vuelve a las fotos */},
    video(si){if(si===E.conVideo)return;E.conVideo=si;if(!lista)return;si?v.play().catch(()=>{}):v.pause()},
    dibuja(dt,p){if(!lista||gl.isContextLost())return;const i=Math.min(ORD.length-2,Math.floor(p)),f=p-i,a=ORD[i],b=ORD[i+1],A=ARTE[a],B=ARTE[b];if(!quieto)t+=dt;
      gl.bindVertexArray(vao);gl.disable(gl.BLEND);const s=1-Math.exp(-5*dt);rx+=(ax-rx)*s;ry+=(ay-ry)*s;arr*=Math.exp(-2.5*dt);
      // sin cursor, la luz da vueltas despacio
      const gx=dentro?(mx-.5)*asp:Math.sin(t*.5)*asp*.3,gy=dentro?my-.5:.12+.2*Math.cos(t*.37);lx+=(gx-lx)*s;ly+=(gy-ly)*s;
      const mueve=dentro&&!quieto?Math.min(1,Math.hypot((mx-px)*asp,my-py)*28):0;usa('ESTELA',est[1]);T('a',0,est[0].t);u2('p',px,py);u2('q',mx,my);u1('asp',asp);u1('k',Math.exp(-2.1*dt));u1('f',mueve);pinta();est.reverse();px=mx;py=my;
      gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,vid);if(E.conVideo&&v.readyState>=2&&v.currentTime!==ult&&(v.currentTime>.04||quieto)){ult=v.currentTime;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v);hay=Math.min(1,hay+.06)}
      const golpe=quieto?0:Math.exp(-((t*128/60)%1)*5);
      // giro compartido: al arrastrar toma vuelo; al soltar regresa despacio a su pose
      ry3+=vy*dt;rx3+=vx*dt;vy*=Math.exp(-2.6*dt);vx*=Math.exp(-4*dt);if(!agarra){const r=1-Math.exp(-1.1*dt),vu=Math.PI*2*Math.round(ry3/(Math.PI*2));ry3+=(vu-ry3)*r;rx3-=rx3*r}rx3=Math.max(-.7,Math.min(.7,rx3));
      const d3=(k,i,ve)=>{const o=ARTE[k],q=TRES[k];if(!ve||!q||!L3.lista(o.a))return[0,0,0,0];const e=(movil?asp*.98*(16/9)/1.75:Math.min(1,asp/(16/9)))*(movil?q.mz:q.z),P=movil?q.mp:q.p,x=(P[0]-.5)*asp,y=.5-P[1],s=Math.min(1,1300/canvas.height),dp=p-ORD.indexOf(k);
        L3.lienzo(Math.round(canvas.width*s),Math.round(canvas.height*s));L3.dibuja(i,o.a,{lugar:[2*x/asp,2*y,e/asp,e],alto:canvas.height*s*e,gy:q.gy+dp*q.v+(quieto?0:.05*Math.sin(t*.6))+rx*.30+ry3,gx:q.gx-ry*.14+rx3,luz:[(lx-x)/e/.30,(ly-y)/e/.30,2.6],ojo:dentro?[rx,ry]:[Math.sin(t*.8)*.7,0],tipo:o.led,hay,t,compas:golpe,vid});return[x,y,e,q.piso]},
        dA=d3(a,0,!tex[B.a]&&!L3.lista(B.a)||f<.999),dB=d3(b,1,f>.001);gl.bindVertexArray(vao);
      usa('VER',null);const n=nada;T('mA',3,dA[2]?L3.tex(0):n);T('mB',6,dB[2]?L3.tex(1):n);gl.uniform4f(act.u('dA'),...dA);gl.uniform4f(act.u('dB'),...dB);T('A',0,tex[A.a]||n);T('B',1,tex[B.a]||n);T('est',2,est[0].t);T('vid',7,vid);const x=caja(a),y=caja(b);
      u2('res',canvas.width,canvas.height);u2('raton',rx,ry);u2('luzp',lx,ly);u2('ojo',dentro?rx:Math.sin(t*.8)*.7,dentro?ry:0);u2('eA',...x.e);u2('eB',...y.e);u2('cA',...x.c);u2('cB',...y.c);
      u1('t',t);const hB=tex[B.a]||dB[2]||L3.lista(B.a),hA=tex[A.a]||dA[2];u1('f',hB?f:0);u1('hay',Math.max(hay,a==='final'||b==='final'?1:0));u1('kA',hA?A.led:0);u1('kB',B.led);u1('lA',tex[A.a]?A.luz:0);u1('lB',B.luz);u1('compas',golpe);pinta()}};
  return E;
}
