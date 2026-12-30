// Un solo WebGL2 fuera de pantalla: dibuja la portada, el pie y las piezas 3D, y copia cada cuadro a su propio <canvas>.
import {objetos} from './objetos.js';
const LED=`vec3 led(float l,vec2 q,float fino){vec2 c=q-.5;float d=length(c),m=mix(.42,smoothstep(.47,.30,d),fino);l=clamp(l,0.,1.);
  vec3 off=vec3(.034,.017,.012)*(1.+c.y*1.6)*m;vec3 on=vec3(1.,.20,.02)*pow(l,1.3)*2.1*m+vec3(1.,.62,.22)*pow(l,2.6)*exp(-d*d*16.)*1.5;return off+on+vec3(1.,.16,.02)*l*l*.09;}`;
const CARA=`float cara(vec2 q){ // dos ojos que miran al cursor y parpadean, y una sonrisa
  float pa=1.-.93*smoothstep(.94,.97,sin(t*.9)*.5+.5)*step(.5,fract(t*.143));vec2 e=vec2(abs(q.x)-.34,(q.y-.2)/pa)-vec2(0.,0.);float oj=smoothstep(.25,.20,length(e*vec2(1.15,.85)));
  vec2 g=vec2(q.x-sign(q.x)*.34,q.y-.2)-ojo*vec2(.09,.1);oj*=1.-.96*smoothstep(.115,.07,length(g));
  float r=length(q-vec2(0.,.02)),bo=smoothstep(.075,.03,abs(r-.56))*step(q.y,-.26);return max(oj,bo);}`;
const VS=`#version 300 es
out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const CAB=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform vec2 res;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ru(p)*.62+ru(p*2.1+7.)*.28+ru(p*4.3+3.)*.10;}`;
// la mancha: se deposita donde pasa el cursor, fluye con un remolino lento y se encoge
const MAN=CAB+`uniform sampler2D prev;uniform vec4 seg;uniform float dt,radio,fuerza,inicio;
void main(){float asp=res.x/res.y;vec2 p=(uv-.5)*vec2(asp,1.);
  if(inicio>.5){float n=fb(p*3.+2.);o=vec4(1.25+n*1.1-length(p-vec2(0.,.12))*.55);return;}
  vec2 q=p*3.2;float e=.35,a=fb(q+vec2(0,e)+t*.12),b=fb(q-vec2(0,e)+t*.12),c=fb(q+vec2(e,0)+t*.12),d=fb(q-vec2(e,0)+t*.12);vec2 fl=vec2(a-b,d-c)*.16;
  vec2 px=1./res;float v=texture(prev,uv-fl*dt/vec2(asp,1.)).r;float m=(texture(prev,uv+vec2(px.x,0)).r+texture(prev,uv-vec2(px.x,0)).r+texture(prev,uv+vec2(0,px.y)).r+texture(prev,uv-vec2(0,px.y)).r)*.25;v=mix(v,m,.12);
  v-=dt*(.42+.5*fb(p*5.-t*.2));
  vec2 A=seg.xy,B=seg.zw,ab=B-A;float k=clamp(dot(p-A,ab)/max(dot(ab,ab),1e-6),0.,1.),di=length(p-A-ab*k),R=radio*(.72+.62*fb(p*4.5+t*.5));
  v=max(v,smoothstep(R,R*.25,di)*1.15*fuerza);o=vec4(max(v,0.));}`;
// La foto y su doble. modo 0: la mancha descubre el doble; 1: descubre la foto.
// retrato en LED con audífonos y ecualizador, bajo la foto en negro y naranja
const RET=CAB+`uniform sampler2D foto,obj,man;uniform vec4 caja;uniform vec2 sub,raton,cab;uniform float modo,compas,celda;
vec4 lee(vec2 p,float l){vec2 q=(p-caja.xy)/caja.zw+.5;vec4 r=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.?textureLod(foto,vec2(q.x,1.-q.y),l):vec4(0.);if(modo>.5)r.a*=smoothstep(1.,.72,q.x);return r;}
vec3 tono(float g){g=g*g*(1.3-.3*g);vec3 a=mix(vec3(.006,.004,.003),vec3(.60,.115,.012),smoothstep(.0,.30,g));a=mix(a,vec3(1.,.36,.10),smoothstep(.22,.55,g));return mix(a,vec3(1.,.90,.80),smoothstep(.45,.95,g));}
void main(){float asp=res.x/res.y;vec2 p=(uv-.5)*vec2(asp,1.);float s=caja.w;
  vec2 e=vec2(.004,0.);float M=texture(man,uv).r,gx=texture(man,uv+e.xy).r-texture(man,uv-e.xy).r,gy=texture(man,uv+e.yx).r-texture(man,uv-e.yx).r;float px=(M-.5)/max(length(vec2(dFdx(M),dFdy(M))),1e-4)*810./res.y,m=smoothstep(-1.,1.,px),ca=exp(-px*px/260.),fil=exp(-px*px/9.)+.35*exp(-px*px/160.);   // px: distancia al filo
  vec2 re=vec2(gx,gy)/max(length(vec2(gx,gy)),.02)*ca*.016,pp=p+raton*.006+re,cc=caja.xy+cab*s;   // el filo de la mancha dobla la imagen como líquido
  float ver=modo>.5?1.-m:m;vec3 c=vec3(0.),d=vec3(0.);
  float f=fb((p+raton*.012)*1.5+vec2(t*.012,-t*.008))*11.,w=fwidth(f),li=smoothstep(1.25,.25,abs(fract(f)-.5)/max(w,1e-4)),dc=length(pp-cc)/s;
  if(ver<.999){vec4 r=lee(pp,0.);
    vec3 fo=vec3(.60,.10,.010)*exp(-dc*dc*7.)*.85+vec3(.15,.075,.05)*li;c=mix(fo,tono(r.r),r.a);}
  if(ver>.001){
      d=vec3(.030,.014,.008)+vec3(.30,.055,.012)*li;
      // anillo de ecualizador alrededor de la cabeza, en puntos LED
      vec2 q=pp-cc;float R=length(q)/s,an=atan(q.x,q.y),na=132.,ia=floor(an/6.28318*na),z=abs(ia)/na*2.;
      float am=.03+.17*(.5+.5*sin(z*21.+t*2.3)*sin(z*9.-t*1.7))*(.45+.55*h(vec2(abs(ia),floor(t*8.))))*(.75+.5*compas),ir=floor((R-.30)*72.);vec2 u=vec2((fract(an/6.28318*na)-.5)*6.28318*R/na*72.,fract((R-.30)*72.)-.5);
      float en=step(0.,ir)*step(ir/72.,am)*smoothstep(.40,.30,length(u)),on=exp(-pow((R-.27-fract(t*2.1333)*.9)*13.,2.))*(1.-fract(t*2.1333));
      d+=mix(vec3(1.,.15,.015),vec3(1.,.50,.15),clamp(1.-ir/72./am,0.,1.)*.6)*en*(.55+.45*compas)+vec3(1.,.18,.02)*on*.07;
      // el retrato en puntos: cada LED crece con la luz de la foto y la onda lo recorre
      vec2 k=pp*celda,ce=(floor(k)+.5)/celda;vec4 r=lee(ce,1.4);float L=pow(r.r,.78),Rc=length(ce-cc)/s,ol=exp(-pow((Rc-fract(t*1.0667)*.95)*9.,2.));L*=.9+.55*ol*(1.-fract(t*1.0667));
      float ra=.10+.44*sqrt(clamp(L,0.,1.)),pt=smoothstep(ra+.10,ra-.06,length(fract(k)-.5));vec3 col=mix(vec3(.45,.03,.0),vec3(1.,.20,.02),smoothstep(.05,.45,L));col=mix(col,vec3(1.,.66,.30),smoothstep(.55,1.05,L));
      float ma=lee(pp,0.).a;d=mix(d,vec3(.012,.006,.004)+col*pt*(.12+1.05*L)+vec3(1.,.17,.02)*L*L*.10,ma);
      vec4 o3=texture(obj,(uv+(re+raton*.006)*vec2(1./asp,1.))*sub);float K=mix(min(o3.a*2.,1.),smoothstep(.5,1.,o3.a),ma);d=mix(d,o3.rgb/max(min(o3.a*2.,1.),.001),K);
  }
  c=mix(c,d,ver);c+=vec3(1.,.30,.06)*fil*.8;o=vec4(c,1.);}`;
const PASA=CAB+`uniform sampler2D obj;uniform vec2 sub;uniform float brillo;void main(){vec4 k=texture(obj,uv*sub);vec2 q=uv-vec2(.5,.47);vec3 g=vec3(1.,.17,.02)*brillo*exp(-dot(q,q)*11.)*.26*(1.-k.a);o=vec4(k.rgb+g,max(k.a,max(g.r,g.g)));}`;

export function motor({movil}){
  const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)return null;
  const med=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
  const shader=(p,t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)};
  const prog=f=>{const p=gl.createProgram(),u={};shader(p,gl.VERTEX_SHADER,VS);shader(p,gl.FRAGMENT_SHADER,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return{p,u:k=>u[k]??=gl.getUniformLocation(p,k)}};
  const pm=prog(MAN),pr=prog(RET),pp=prog(PASA),vao=gl.createVertexArray(),O=objetos(gl,{led:LED,cara:CARA,shader});O.prepara();
  const tx=(f=gl.LINEAR)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
  const vid=tx();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));let foto=null,W=0,H=0,hay=0,v=null;
  const pon=(p,k,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u(k),i)},tri=()=>{gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,3)};
  // el lienzo solo crece: así no se reserva memoria en cada cambio
  const cabe=(w,h)=>{if(w<=W&&h<=H)return;W=Math.max(W,w);H=Math.max(H,h);cv.width=W;cv.height=H;O.lienzo(W,H)};
  const copia=(ctx,w,h)=>{const c=ctx.canvas;if(c.width!==w||c.height!==h){c.width=w;c.height=h}ctx.globalCompositeOperation='copy';ctx.drawImage(cv,0,H-h,w,h,0,0,w,h)};
  const G={gl,lista:k=>O.lista(k),carga:k=>O.cargar(k),
    async retrato(){const i=new Image();i.src=`medios/arte/retrato${movil?'-m':''}.webp`;await i.decode();const t=tx(gl.LINEAR_MIPMAP_LINEAR);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);foto=t},
    video(el){v=el},
    // una mancha por lugar (portada y pie)
    mancha(){const T=[],F=[];let w=0,h=0,i=0,nueva=true;return{reinicia(){nueva=true},get t(){return T[i]},paso(asp,o){const H1=movil?150:216,W1=Math.max(8,Math.round(H1*asp));if(W1!==w){T.forEach(x=>gl.deleteTexture(x));F.forEach(x=>gl.deleteFramebuffer(x));T.length=F.length=0;w=W1;h=H1;for(let k=0;k<2;k++){const x=tx();med?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);T.push(x);F.push(f)}nueva=true}
      const j=1-i;gl.bindFramebuffer(gl.FRAMEBUFFER,F[j]);gl.viewport(0,0,w,h);gl.useProgram(pm.p);pon(pm,'prev',0,T[i]);gl.uniform2f(pm.u('res'),w,h);gl.uniform1f(pm.u('t'),o.t);gl.uniform1f(pm.u('dt'),o.dt);gl.uniform4f(pm.u('seg'),...o.seg);gl.uniform1f(pm.u('radio'),o.radio);gl.uniform1f(pm.u('fuerza'),o.fuerza);gl.uniform1f(pm.u('inicio'),nueva&&o.entra?1:0);if(nueva&&!o.entra){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}else tri();nueva=false;i=j}}},
    // portada y pie. caja: centro y tamaño de la foto en alturas de pantalla
    cabeza(ctx,w,h,{man,caja,modo,t,raton,ojo,compas,pose={}}){if(!foto||!O.lista('audifonos'))return false;cabe(w,h);const asp=w/h,P={...POSE,...pose},e=caja[3]*P.e,cx=caja[0]+(P.x-.5)*caja[2],cy=caja[1]+(.5-P.y)*caja[3];
      O.dibuja(0,'audifonos',{w,h,lugar:[2*cx/asp,2*cy,e/asp,e],alto:h*e,gy:P.gy,gx:P.gx,gz:P.gz,luz:[(raton[0]*asp*.5-cx)/e/.3,(raton[1]*.5-cy)/e/.3,2.8],ojo,tipo:5,t,compas,vid,lejos:-.35});
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.useProgram(pr.p);pon(pr,'foto',1,foto);pon(pr,'obj',2,O.tex(0));pon(pr,'man',0,man.t);gl.uniform2f(pr.u('res'),w,h);gl.uniform1f(pr.u('t'),t);gl.uniform4f(pr.u('caja'),...caja);gl.uniform2f(pr.u('sub'),w/W,h/H);gl.uniform2f(pr.u('raton'),...raton);gl.uniform1f(pr.u('modo'),modo);gl.uniform1f(pr.u('compas'),compas);gl.uniform1f(pr.u('celda'),Math.min(150,h/(movil?5:6))/caja[3]);gl.uniform2f(pr.u('cab'),...CAB0);tri();copia(ctx,w,h);return true},
    pieza(ctx,k,l,{gy,gx,gz=0,z=1,tipo=0,luz=[.5,1.2,2.8],ojo=[0,0],t,compas=0,brillo=0,y=0}){if(!O.lista(k))return false;cabe(l,l);
      if(k==='lampara'&&v&&v.readyState>1){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,vid);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v);hay=1}
      O.dibuja(0,k,{w:l,h:l,lugar:[0,y,z,z],alto:l*z,gy,gx,gz,luz,ojo,tipo,hay,t,compas,vid});
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,l,l);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,l,l);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST);gl.useProgram(pp.p);pon(pp,'obj',2,O.tex(0));gl.uniform2f(pp.u('sub'),l/W,l/H);gl.uniform2f(pp.u('res'),l,l);gl.uniform1f(pp.u('brillo'),brillo);tri();copia(ctx,l,l);return true}};
  return G;
}
// los audífonos sobre la cabeza de la foto: centro (0 a 1 en la foto), escala y giros en radianes
export const POSE={x:.402,y:.262,e:.41,gy:-.87,gx:.16,gz:.08},CAB0=[-.155,.225];
