// Objetos en 3D real: mallas hechas en Blender (fuente/objetos3d.py), luces de estudio calculadas y piezas que emiten luz.
// Cada uno se dibuja ya colocado en pantalla, en una textura del tamaño del lienzo, y motor.js lo mezcla con el resto.
const D=8,FOCO=2*(D+.33)*.297;
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec2 ma;layout(location=2)in vec3 n;uniform mat3 g;uniform vec4 lugar;uniform float esc;out vec3 O,W,N;out float ao;flat out int mat;
void main(){O=p*esc;W=g*O;N=g*n;ao=ma.y;mat=int(ma.x*255.+.5);float z=${D.toFixed(1)}-W.z;gl_Position=vec4(W.xy*${FOCO.toFixed(4)}*lugar.zw+lugar.xy*z,(z-3.)/10.*2.*z-z,z);}`;
const FS=(led,cara)=>`#version 300 es
precision highp float;precision highp sampler2D;in vec3 O,W,N;in float ao;flat in int mat;out vec4 o;
uniform sampler2D vid;uniform mat3 g;uniform vec2 ojo;uniform vec3 luz;uniform float t,hay,tipo,fino,compas,lejos;uniform vec4 emi;uniform vec3 emn;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
${led}
${cara}
// caja de luz rectangular vista en la dirección r; el borde se difumina con la rugosidad
float caja(vec3 r,vec3 c,vec3 u,vec3 v,vec2 s,float b){vec3 n=normalize(cross(u,v));float k=dot(c,n)/dot(r,n);if(k<0.)return 0.;vec3 q=r*k-c;vec2 e=abs(vec2(dot(q,u),dot(q,v)));b=b*length(c)+.02;return smoothstep(s.x+b,s.x-b,e.x)*smoothstep(s.y+b,s.y-b,e.y);}
vec3 estudio(vec3 r,float b){vec3 L=vec3(.010,.007,.006);
  L+=vec3(1.,.93,.88)*2.6*caja(r,vec3(-.6,5.,2.6),vec3(1,0,0),normalize(vec3(0,-.45,1)),vec2(3.2,1.1),b)/(1.+b*2.5);
  L+=vec3(1.,.90,.84)*1.5*caja(r,vec3(-5.,1.2,3.),normalize(vec3(.5,0,.86)),vec3(0,1,0),vec2(.55,2.6),b)/(1.+b*3.);
  L+=vec3(1.,.21,.03)*5.5*caja(r,vec3(4.6,.8,-2.2),normalize(vec3(.43,0,.9)),vec3(0,1,0),vec2(1.,3.),b)/(1.+b*2.);
  L+=vec3(1.,.21,.03)*4.*caja(r,vec3(-4.6,.4,-3.),normalize(vec3(-.55,0,.84)),vec3(0,1,0),vec2(.8,3.),b)/(1.+b*2.);
  L+=vec3(1.,.24,.05)*2.4*caja(r,vec3(0,4.6,-4.),vec3(1,0,0),normalize(vec3(0,.65,.75)),vec2(3.6,.5),b)/(1.+b*2.);
  L+=vec3(1.,.20,.03)*.20*smoothstep(.05,-.55,r.y);return L;}
vec3 r0(vec3 V,vec3 n){return reflect(-V,n);}float oc0(float a){return a*a;}
void main(){
  vec3 V=normalize(vec3(0,0,${D.toFixed(1)})-W),n=normalize(N);if(dot(n,V)<0.)n=-n;
  float al=O.x<lejos?.5:1.;
  vec3 Lm=g*emi.xyz,Ln=g*emn;float enc=emi.w;   // luz que sale del propio objeto
  if(mat==3){ // panel LED unos milímetros detrás del cristal: se desplaza con el ángulo
    vec3 Vo=V*g;if(Vo.z<.05){o=vec4(0,0,0,1);return;}vec2 q=(O.xy-Vo.xy/Vo.z*.055)/.664;float r=length(q);vec2 u=(q*.5+.5)*50.,ce=(floor(u)+.5)/50.*2.-1.;float l;
    if(tipo<1.5){vec3 c=texture(vid,vec2(.5+ce.x*.315,.5-ce.y*.56)).rgb;l=smoothstep(.05,.82,dot(c,vec3(.34,.5,.16)))*hay;}else l=cara(ce);
    l*=(.93+.07*h(floor(u)+floor(t*12.)))*step(length(ce),1.);vec3 k=led(l,fract(u),fino)*smoothstep(1.04,.97,r)*(1.-.4*smoothstep(.75,1.,r))*mix(.55,1.,Vo.z);
    float F=.045+.95*pow(1.-max(dot(n,V),0.),5.);k+=estudio(reflect(-V,n),.03)*F*.9;o=vec4(1.-exp(-k),1.);return;}
  vec3 base=vec3(.0065,.0062,.0064),F0=vec3(.05);float b=.33;
  if(mat==1){base=vec3(.005);b=.22;}else if(mat==2){base=vec3(0.);F0=vec3(.66,.64,.62);b=.13;}else if(mat==4){base=vec3(.006);b=.5;}
  else if(mat==7){ // plumín: ranura, respiradero y punta naranja; se mide sobre el eje de la pluma
    const float c=.98163,s=.19081;vec2 q=vec2(O.x*c+(O.y+.62)*s,-O.x*s+(O.y+.62)*c);bool fr=O.z>-.2;float bor=smoothstep(-.006,.006,q.y*1.02-.30-abs(q.x)*1.5);
    base=mix(vec3(.50,.085,.010),vec3(.006),bor);F0=mix(vec3(.50,.12,.022),vec3(.06),bor);b=.24;float ra=smoothstep(.010,.004,abs(q.x))*step(q.y,.52),ho=smoothstep(.050,.044,length(q-vec2(0.,.54)));float os=1.-max(ra,ho)*.97;base*=os;F0*=os;}
  if(mat==5){ // cinta naranja satinada: luz lateral dura, del rojo profundo al naranja vivo
    float d=max(dot(n,normalize(vec3(-.55,.75,.62))),0.)+.30*max(dot(n,normalize(vec3(.8,.35,.5))),0.);d*=ao*ao;d=d*d*(1.6-.6*d);vec3 c=mix(vec3(.42,.012,.002),vec3(1.05,.215,.022),smoothstep(.0,.75,d));
    vec3 k=c*d*.95+vec3(.020,.0010,.0003)*ao+estudio(r0(V,n),.34)*(.035+.35*pow(1.-max(dot(n,V),0.),4.))*oc0(ao)*vec3(1.,.45,.25);vec3 dl=luz-W;float d2=dot(dl,dl);k+=c*max(dot(n,dl)/sqrt(d2),0.)*ao*2.6/(1.+d2);
    float le=smoothstep(3.25,1.7,abs(O.x));o=vec4(1.-exp(-k*1.9*le),al);return;}
  if(mat==6||mat==10){ // focos: cada uno respira con una ola que cruza el objeto
    vec2 c=mat==6?floor(O.xy*9.7+.5):O.xy*9.7;float w=pow(.5+.5*sin((c.x*.9-c.y*.7)*.42-t*3.4),3.);if(tipo>4.5)w=.6;if(mat==10){vec3 k=vec3(1.,.17,.02)*(.035+.05*w)*(.4+.6*ao)+estudio(reflect(-V,n),.4)*.05*oc0(ao);o=vec4(1.-exp(-k*1.9),1.);return;}
    float f=pow(max(dot(n,V),0.),1.5);vec3 k=mix(vec3(1.,.13,.01),vec3(1.,.50,.14),f*(.35+.65*w))*(.35+f*(.55+1.9*w));k+=estudio(reflect(-V,n),.05)*.10;o=vec4(1.-exp(-k*1.5),al);return;}
  if(mat==8||mat==9){ // disco a 33⅓: surcos con brillo anisotrópico, anillos LED y etiqueta que giran
    vec2 q=O.xz-vec2(-.42,0.);float r=length(q),a=atan(q.y,q.x)+t*3.4907;vec3 k=vec3(0.);
    if(mat==9&&abs(N.y)<2.&&O.y<.325&&r>1.158){float u=a*150./6.28318,p=smoothstep(.34,.2,length(vec2(fract(u)-.5,(O.y-.27)*13.)));k=mix(vec3(.010),vec3(1.,.55,.30)*.5,p)*(.3+.7*ao)+estudio(reflect(-V,n),.25)*.07*ao;o=vec4(1.-exp(-k*1.9),1.);return;}
    if(r<.40){vec2 e=vec2(cos(a),sin(a))*r;vec3 c=vec3(.93,.17,.020);float li=smoothstep(.006,.0,abs(r-.36))+smoothstep(.005,.0,abs(r-.15));float ba=step(.19,r)*step(r,.32)*step(abs(e.y),.018)*step(0.,e.x)+step(.19,r)*step(r,.30)*step(abs(e.y-.045),.010)*step(0.,e.x);c=mix(c,vec3(.012,.004,.002),clamp(li+ba,0.,1.));
      vec3 l1=normalize(vec3(-.5,1.,.5));k=c*(.10+.42*max(dot(n,l1),0.))*ao+estudio(reflect(-V,n),.3)*.05;k+=c*compas*.10;}
    else{vec3 T=normalize(g*vec3(-q.y,0.,q.x));float gr=.75+.25*sin(r*260.)*clamp(1.5-fwidth(r)*180.,0.,1.),pi=step(.004,abs(r-.62))*step(.004,abs(r-.84));k=vec3(.004);
      vec3 H1=normalize(normalize(vec3(-.35,.8,-.55))+V),H2=normalize(normalize(vec3(.75,.35,-.6))+V),H3=normalize(normalize(luz-W)+V);
      #define AN(H) pow(max(1.-pow(dot(T,H),2.),0.),90.)
      k+=(vec3(1.,.93,.86)*.115*AN(H1)+vec3(1.,.20,.03)*.42*AN(H2)+vec3(1.,.85,.75)*.07*AN(H3))*gr*pi*ao;k+=estudio(reflect(-V,n),.12)*.045*ao;
      for(int i=0;i<2;i++){float R=i==0?1.02:.53,N0=i==0?92.:58.,u=a*N0/6.28318,s=6.28318*R/N0;vec2 e=vec2((fract(u)-.5)*s,r-R);float d=length(e),w=.45+.55*pow(.5+.5*cos(a*2.-t*7.),2.)+compas*.9;w*=i==0?1.:.7;k+=vec3(1.,.24,.03)*smoothstep(.021,.012,d)*w*1.5+vec3(1.,.62,.25)*exp(-d*d*9000.)*w+vec3(1.,.17,.02)*exp(-pow((r-R)*16.,2.))*w*.035;}}
    o=vec4(1.-exp(-k*1.9),1.);return;}
  // grano fino de la pintura
  if(mat<2){vec2 c=(abs(N.z)>.6?O.xy:abs(O.x)>.95?O.yz:O.xz)*150.;float w=clamp(1.2-fwidth(c.x)-fwidth(c.y),0.,1.);n=normalize(n+(vec3(h(floor(c)),h(floor(c)+9.),h(floor(c)+4.))-.5)*.16*w);}
  vec3 r=reflect(-V,n);float nv=max(dot(n,V),0.),oc=ao*ao;vec3 F=F0+(max(vec3(1.-b),F0)-F0)*pow(1.-nv,5.);
  vec3 k=estudio(r,b)*F*mix(oc,1.,.15)+base*estudio(n,1.)*3.*ao;
  if(mat==2)k+=F0*(.035+.30*smoothstep(-.2,.9,r.y)+.10*smoothstep(.4,1.,r.z))*ao;   // el acero necesita ver algo además de las cajas de luz
  else k+=vec3(.030,.029,.031)*(.25+.75*smoothstep(-.9,.9,n.y+n.z*.35))*oc;
  // filo: contraluz naranja en los cantos laterales y blanco suave arriba
  float fi=pow(1.-nv,2.6)*oc;k+=vec3(1.,.21,.03)*fi*(.36*smoothstep(.15,.8,abs(n.x))+.18*smoothstep(.2,.9,-n.z))+vec3(1.,.55,.34)*fi*.55*smoothstep(.25,.95,n.y);
  // foco que lleva el cursor
  vec3 dl=luz-W;float d2=dot(dl,dl);dl/=sqrt(d2);vec3 hv=normalize(dl+V);float pw=mix(420.,14.,b);k+=vec3(1.,.90,.82)*(base*max(dot(n,dl),0.)*9.+F*pow(max(dot(n,hv),0.),pw)*max(dot(n,dl),0.)*(pw*.05+.5))*ao*9./(1.+d2);
  // resplandor del panel sobre el aro, la visera y los tornillos
  vec3 de=Lm-W;float e2=dot(de,de);de/=sqrt(e2);float ca=max(dot(-de,Ln),0.);k+=vec3(1.,.20,.03)*enc*(base*26.+F*1.3)*max(dot(n,de)*.8+.2,0.)*(ca+.12)*ao/(.25+e2)*1.4;
  if(mat==7)k/=1.+max(k.r,max(k.g,k.b))*.55;   // que el metal naranja no se queme a amarillo
  o=vec4(1.-exp(-k*1.9),al);}`;   // .5 = pasa por detrás de la cabeza

// luz propia de cada objeto: dónde nace, hacia dónde apunta y cuánto alumbra
const EMI={audifonos:[0,0,0,0,0,0,1],lampara:[0,0,.1,.5,0,0,1],cursor:[-.1,0,.2,.30,0,0,1],tornamesa:[-.42,.25,0,.07,0,1,0],cinta:[0,0,0,0,0,0,1],pluma:[0,0,0,0,0,0,1]};
export function objetos(gl,{led,cara,shader}){
  let pr,cb,db,fr,W=0,H=0;const u={},U=k=>u[k]??=gl.getUniformLocation(pr,k),M={},sal=[];
  const sube=k=>{const m=M[k],h=new Uint32Array(m.dato,0,2),nv=h[0];m.n=h[1];m.esc=new Float32Array(m.dato,8,1)[0];m.vao=gl.createVertexArray();gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(m.dato,12,nv*12),gl.STATIC_DRAW);
    gl.vertexAttribPointer(0,3,gl.SHORT,true,12,0);gl.vertexAttribPointer(1,2,gl.UNSIGNED_BYTE,true,12,6);gl.vertexAttribPointer(2,3,gl.BYTE,true,12,8);for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(m.dato,12+nv*12),gl.STATIC_DRAW);gl.bindVertexArray(null);m.lista=true};
  const L={activo:true,lista:k=>L.activo&&!!M[k]?.lista,tex:i=>sal[i]?.t,
    async cargar(k){const r=await fetch(`medios/m/${k}.bin`);if(!r.ok)throw Error(k);M[k]={dato:await r.arrayBuffer()};if(pr)sube(k)},
    prepara(){for(const k in u)delete u[k];pr=gl.createProgram();shader(pr,gl.VERTEX_SHADER,VS);shader(pr,gl.FRAGMENT_SHADER,FS(led,cara));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));W=0;sal.length=0;cb=null;for(const k in M)sube(k)},
    lienzo(w,h){if(w===W&&h===H)return;if(cb){gl.deleteRenderbuffer(cb);gl.deleteRenderbuffer(db);gl.deleteFramebuffer(fr);for(const s of sal){gl.deleteTexture(s.t);gl.deleteFramebuffer(s.f)}}W=w;H=h;sal.length=0;const ms=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
      cb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,cb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,gl.RGBA8,w,h);db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,db);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,gl.DEPTH_COMPONENT24,w,h);
      fr=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fr);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,cb);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,db);
      for(let i=0;i<2;i++){gl.activeTexture(gl.TEXTURE3);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
        const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);sal.push({t,f})}},
    // i: textura de salida · lugar: centro (x,y) y escala (x,y) en pantalla · giro: gy a los lados, gx arriba/abajo · luz: cursor en unidades del objeto
    dibuja(i,k,{w=W,h=H,lugar,alto,gy,gx,gz=0,luz,ojo,tipo,hay=0,t,compas=0,vid,lejos=-9}){const m=M[k],e=EMI[k];gl.bindFramebuffer(gl.FRAMEBUFFER,fr);gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.useProgram(pr);gl.bindVertexArray(m.vao);
      const a=Math.cos(gy),b=Math.sin(gy),c=Math.cos(gx),d=Math.sin(gx);const p=Math.cos(gz),q=Math.sin(gz),ro=(x,y,z)=>[x*p-y*q,x*q+y*p,z];gl.uniformMatrix3fv(U('g'),false,[...ro(a,d*b,-c*b),...ro(0,c,d),...ro(b,-d*a,c*a)]);gl.uniform4f(U('lugar'),...lugar);gl.uniform1f(U('esc'),m.esc);
      gl.uniform4f(U('emi'),e[0],e[1],e[2],k==='lampara'?(tipo>1.5?.55:hay*.5):e[3]+(k==='tornamesa'?compas*.10:0));gl.uniform3f(U('emn'),e[4],e[5],e[6]);
      gl.uniform2f(U('ojo'),...ojo);gl.uniform3f(U('luz'),...luz);gl.uniform1f(U('t'),t);gl.uniform1f(U('hay'),hay);gl.uniform1f(U('lejos'),lejos);gl.uniform1f(U('tipo'),tipo);gl.uniform1f(U('compas'),compas);gl.uniform1f(U('fino'),Math.max(0,Math.min(1,(alto*.396/50-2.6)/1.9)));gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,vid);gl.uniform1i(U('vid'),7);
      gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fr);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,sal[i].f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);gl.bindVertexArray(null)}};
  return L;
}
