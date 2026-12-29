// El taller vivo (plan 6.2 y 7.9): la ilustracion sobre una malla movida por huesos blandos, en un solo lienzo WebGL.
// Todo lo que cambia es un numero que viaja a su meta dentro de una sola funcion de cuadro: nada salta.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};

  // ---------------------------------------------------------------- sombreadores (GLSL 1.00: valen en WebGL1 y 2)
  const VS = (W, H) => `attribute vec2 p; attribute vec2 d; uniform vec4 v; varying vec2 u; varying vec2 q;
void main(){ q=p; u=vec2(p.x/${W}.,min(p.y/${H}.,.9996)); vec2 s=(p+d)*v.x+v.yz; gl_Position=vec4(s.x*2.-1., 1.-s.y*v.w*2., 0., 1.); }`;
  const FS = `precision highp float; varying vec2 u; varying vec2 q; uniform sampler2D t, o;
uniform float t0, bn, bs, noche, rev, velo, luna, halo, llama, flexion, humo, ang, giro, radio, ta, taA;
uniform vec3 tint, tintA; uniform vec2 rc, ic; uniform vec3 ondas, gota;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
// cristal de la ventana: arco apuntado, menos el tarro que tiene delante
float ven(vec2 p){ float k=clamp((490.-p.y)/152.,0.,1.), a=.35*k*k+.65*(1.-sqrt(1.-k*k)); float l=697.+68.*a, r=845.-80.*a;
  return smoothstep(l-1.,l+1.,p.x)*smoothstep(r+1.,r-1.,p.x)*step(338.,p.y)*step(p.y,780.)*(1.-step(805.,p.x)*step(700.,p.y)); }
// cinta translucida en S, como el vapor pintado
float vapor(vec2 p, float ph, float an, out float hi){
  float k=(1064.-p.y)/318.; if(k<0.||k>1.){ hi=0.; return 0.; }
  float cx=594.+18.*k+(26.*smoothstep(0.,.3,k)+6.*k)*sin(p.y*.031+t0*.95+ph)+4.*sin(p.y*.071+t0*1.6+ph);
  float w=an*mix(.8,1.,smoothstep(0.,.3,k))*(1.-.80*smoothstep(.42,1.,k))+3.*sin(p.y*.023-t0*.7+ph); w*=smoothstep(1.,.86,k);
  float e=p.x-cx, a=abs(e); hi=(smoothstep(1.7,.6,abs(a-w*.60))*step(e,0.)*smoothstep(.1,.6,sin(p.y*.052+t0*.95+ph))+smoothstep(1.5,.5,abs(a-w*.72))*step(0.,e)*smoothstep(.45,.8,sin(p.y*.045+t0*.95+ph+2.)))*smoothstep(4.,10.,w);
  return smoothstep(w+.8,w-.8,a)*smoothstep(0.,.10,k); }
// a medio tenir se sube la saturacion: entre el lila y el color nuevo nunca sale un gris
vec3 pocion(vec3 c, vec3 tn, float k, float lu){ vec3 m=mix(c,mix(tn*.42,mix(tn,vec3(1.),.62),smoothstep(.30,.86,lu)),k); float l=dot(m,vec3(.299,.587,.114));
  return clamp(l+(m-l)*(1.+2.6*k*(1.-k)),0.,1.); }
void main(){
  vec3 papel=vec3(.984,.98,.988);
  vec3 c=texture2D(t,u,-.6).rgb; if(q.y<0.) c=papel;
  vec2 g=(q-vec2(386.,704.))/vec2(108.,46.); if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<bn) c=texture2D(o,vec2(g.x*432.,g.y*184.)/512.).rgb;
  vec2 s=(q-vec2(706.,946.))/vec2(74.,42.); if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<bs) c=texture2D(o,vec2(s.x*296.,200.+s.y*168.)/512.).rgb;
  // el color nuevo entra desde el punto de impacto
  float nu=radio>900.?1.:smoothstep(radio+9.,radio-9.,length((q-ic)/vec2(1.,.42))+7.*sin(q.x*.09+q.y*.2));
  // liquido: toma el color de la pocion y ensena el remolino del palo
  if(q.x>372.&&q.x<640.&&q.y>1022.&&q.y<1136.){ float li=smoothstep(.10,.18,c.b-c.g)*smoothstep(.02,.07,c.r-c.g)*(q.y<1084.?1.:step(588.,q.x)*step(q.x,622.));
    float lu=dot(c,vec3(.299,.587,.114)); vec3 antes=pocion(c,tintA,li*taA,lu), ahora=pocion(c,tint,li*ta,lu); c=mix(antes,ahora,nu);
    vec3 claro=mix(vec3(.97,.94,1.),mix(tint,vec3(1.),.75),ta);
    vec2 e=(q-vec2(506.,1062.))/vec2(130.,17.); float r=length(e), w=sin(2.*(atan(e.y,e.x)-ang)+r*7.); c=mix(c,claro,li*clamp(giro,0.,1.2)*smoothstep(.80-.25*max(giro-.5,0.),.97,w)*step(r,1.)*.75);
    for(int i=0;i<3;i++){ float a=i==0?ondas.x:(i==1?ondas.y:ondas.z); if(a>=0.&&a<1.){ float d=abs(length((q-ic)/vec2(1.,.24))-12.-a*135.);
        c=mix(c,claro,li*(1.-a)*smoothstep(9.,4.,d)); c=mix(c,vec3(.16,.08,.24),li*(1.-a)*.55*smoothstep(4.,1.5,abs(d-10.))); } } }
  if(q.x>520.&&q.x<700.&&q.y>744.&&q.y<1066.){ float h1,h3; float a=vapor(q,0.,29.,h1), b=vapor(q,2.6,15.,h3); float tv=mix(taA,ta,nu); vec3 L=mix(vec3(.835,.765,.955),mix(mix(tintA,tint,nu),vec3(1.),.45),tv);
    c=mix(c,L*.97,b*.34); c=mix(c,L,a*.62); c=mix(c,vec3(.99),max(h1*a,h3*b*.6)*.85); }
  // vela: lagrima blanca y delgada con su lengua violeta
  if(llama>.01&&q.x>700.&&q.x<772.&&q.y>1230.&&q.y<1336.){ float k=(1327.-q.y)/(60.*llama*(1.+.05*sin(t0*7.3)+.04*sin(t0*11.9))); if(k>0.&&k<1.){
      float sw=(2.2*sin(t0*2.1)+1.6*sin(t0*5.3+1.)+9.*flexion)*k*k*1.6; float e=abs(q.x-735.5-sw); float w=12.2*pow(k,.45)*pow(1.-k,.82)*1.72*mix(.75,1.,llama);
      vec3 f=mix(vec3(.995,.985,.995),vec3(.90,.83,.97),smoothstep(.35,1.,(q.x-735.5-sw)/max(w,.1))); float k2=k/.44, w2=k2<1.?5.*pow(k2,.35)*pow(1.-k2,.8)*1.6:0.; f=mix(f,vec3(.70,.58,.88),smoothstep(w2+.6,w2-.6,e)*step(.03,k));
      c=mix(c,f,smoothstep(w+.6,w-.6,e)); if(e<1.5&&q.y>1316.) c=vec3(.05,.03,.06); } }
  float vv=(noche>0.||luna>0.)?ven(q):0.;
  // luna: la media luna se llena
  if(luna>0.){ float dm=distance(q,vec2(774.,485.5)), cx=mix(-34.,-140.,luna); float so=smoothstep(44.,42.5,distance(q,vec2(774.-cx,485.5-cx*.1)));
    c+=vec3(.55,.48,.62)*luna*exp(-max(dm-45.,0.)*.022)*vv*(1.-smoothstep(46.,44.5,dm)); c=mix(c,mix(vec3(.985,.975,.93),vec3(.25,.15,.31),so*(1.-luna)),smoothstep(46.,44.5,dm)*vv); }
  c+=vec3(.5,.45,.55)*halo*exp(-max(distance(q,vec2(774.,485.5))-40.,0.)*.035)*(1.-smoothstep(46.,30.,distance(q,vec2(774.,485.5))));
  // noche: la sala se apaga; quedan la ventana y el alcance de la vela
  if(noche>0.){ float lz=llama*exp(-distance(q,vec2(735.,1290.))*.0052)+luna*.35; vec3 nc=c*mix(vec3(.33,.27,.50),vec3(1.),clamp(lz,0.,1.)); c=mix(c,mix(nc,c,vv),noche); }
  // la luz de la luna llena entra por la ventana y cruza la sala
  if(luna>0.){ vec2 di=vec2(-.42,.907), r=q-vec2(771.,600.); float l=dot(r,di), a=abs(r.x*di.y-r.y*di.x); float an=60.+l*.19;
    float haz=smoothstep(an,0.,a)*smoothstep(0.,160.,l)*smoothstep(1250.,500.,l)*(.9+.1*sin(t0*.9)); c+=vec3(.20,.17,.24)*luna*haz*(1.-vv); }
  // humo de la vela apagada
  if(humo>0.&&q.x>690.&&q.x<790.&&q.y>1120.&&q.y<1318.){ float k=(1318.-q.y)/198.; float cx=735.5+(3.+17.*k)*sin(q.y*.055+t0*3.1)*smoothstep(0.,.25,k);
    float d=abs(q.x-cx); c=mix(c,vec3(.83,.79,.90),humo*(1.-k)*smoothstep(4.+4.*k,1.,d)*.9); }
  // apertura: cae una gota de tinta y la mancha se extiende
  // una sola mancha (el borde depende sobre todo de la direccion), cada vez mas irregular, con unas gotas sueltas
  if(rev<1.){ float ra=rev*1.75-.02; vec2 di=q-rc; float d=length(di)/1330.; vec2 un=di/max(length(di),1.);
    float borde=ra*(.86+.26*n2(un*2.1+11.)+.10*n2(un*6.5+3.))+min(ra,.34)*(.20*(n2(q*.017+7.)-.5)+.07*(n2(q*.05)-.5));
    float v=borde-d;
    for(int i=0;i<6;i++){ float f=float(i), an=f*1.07+.5+.6*fract(sin(f*12.9)*43.7); float le=ra*(1.22+.22*fract(sin(f*7.3)*91.1));
      v=max(v,ra*(.035+.035*fract(sin(f*3.1)*57.3))-length(di/1330.-vec2(cos(an),sin(an))*le)); }
    float bo=.014+.022*n2(q*.011+3.)+.05*(1.-smoothstep(.05,.22,ra));
    c=mix(papel,mix(vec3(.04,.027,.047),c,smoothstep(bo,bo+.006,v)),smoothstep(0.,.004,v)); }
  if(gota.z>0.){ vec2 r=(q-gota.xy)/gota.z; r.x*=1.+.9*max(-r.y,0.)*.55; float d=r.y<0.?length(vec2(r.x,r.y*.55)):length(r); c=mix(c,vec3(.04,.027,.047),smoothstep(1.,.92,d)); }
  c=mix(c,papel,velo);
  gl_FragColor=vec4(c,1.);
}`;
  // motas: burbujas, hojas, nieve, petalos, luciernagas y gotas dibujadas por el sombreador, nitidas a cualquier tamano
  const MV = `attribute vec4 a; attribute vec4 b; uniform vec4 v; varying vec2 e; varying vec3 z;
void main(){ e=a.zw; z=vec3(b.x,b.y,b.z*v.x); float k=cos(b.w), l=sin(b.w); vec2 r=vec2(e.x*k-e.y*l,e.x*l+e.y*k)*b.z; vec2 s=(a.xy+r)*v.x+v.yz; gl_Position=vec4(s.x*2.-1.,1.-s.y*v.w*2.,0.,1.); }`;
  const MF = `precision highp float; varying vec2 e; varying vec3 z; uniform vec3 tint, salsa; uniform float ta, noche, dpw;
void main(){ float r=length(e), w=clamp(1.5/max(z.z*dpw,1.),.02,.3); vec3 c=vec3(0.); float a=0.; vec3 INK=vec3(.04,.027,.047), VIO=mix(vec3(.557,.408,.812),tint*.8,ta), LIL=mix(vec3(.80,.71,.95),mix(tint,vec3(1.),.45),ta);
 if(z.x<.5){ a=smoothstep(1.,1.-w,r); c=mix(LIL,VIO,smoothstep(.55,1.05,length(e-vec2(-.25,-.3)))); c=mix(c,VIO*.72,smoothstep(.80-w*.5,.86,r)); c=mix(c,vec3(.99),smoothstep(.17,.17-w,distance(e,vec2(-.42,-.42)))); a*=mix(.78,1.,smoothstep(.78,.86,r)); }
 else if(z.x<1.5){ a=smoothstep(1.,.35,r); c=vec3(.99); }
 else if(z.x<2.5){ float k=clamp((e.y+1.)*.5,0.,1.), m=.62*sin(3.1416*pow(k,.8)); a=smoothstep(m+w,m-w,abs(e.x)); c=mix(vec3(.48,.39,.54),INK,max(smoothstep(m-.16,m-.16+w,abs(e.x)),smoothstep(.05+w,.05,abs(e.x)))); }
 else if(z.x<3.5){ float k=clamp((e.y+1.)*.5,0.,1.), m=.66*sqrt(k)*sqrt(1.-k*k); a=smoothstep(m+w,m-w,abs(e.x)); c=mix(vec3(.85,.79,.93),VIO,smoothstep(m-.14,m,abs(e.x))); }
 else if(z.x<4.5){ a=exp(-r*r*5.)*.9+smoothstep(.22,.12,r); a=min(a,1.)*smoothstep(1.,.8,r); c=vec3(1.,.97,.80); }
 else { float d=e.y>.25?length(vec2(e.x,e.y-.25))-.62:abs(e.x)-.62*pow(clamp((e.y+1.)/1.25,0.,1.),.8); d=max(d,-1.-e.y); a=smoothstep(w,-w,d); c=mix(salsa,INK,smoothstep(-.2,-.2+w,d)); c=mix(c,vec3(.99),smoothstep(.17,.17-w,distance(e,vec2(-.22,.2)))); }
 if(z.x<4.||z.x>4.5) c*=mix(vec3(1.),vec3(.55,.48,.72),noche);
 gl_FragColor=vec4(c,a*z.y); }`;

  // ---------------------------------------------------------------- numeros que viajan
  const suave = (p) => p * p * (3 - 2 * p);
  // a medias no se mezcla con el lila (daria gris): se va casi del todo al color nuevo, en claro, y luego gana fuerza
  const vivo_ = (k) => 1 - (1 - k) ** 8;
  const palido = (c, k) => mezcla([1, 1, 1], c, 0.55 + 0.45 * k);
  const MAXM = 80, BOCA = [495, 1060], VIOLETA = [0.557, 0.408, 0.812];
  const ENCUADRES = {
    taller: { x: 0, y: 137, w: 864 }, cerca: { x: 275, y: 514, w: 560 }, sapo: { x: 640, y: 860, w: 224 },
    vela: { x: 600, y: 1150, w: 264 }, ventana: { x: 560, y: 250, w: 304 }, caldero: { x: 250, y: 900, w: 500 }
  };
  // lo que no puede quedar fuera dentro de una ventana: hasta que alto de la imagen y cuanto alto
  const FOCO = { cerca: { abajo: 1200, alto: 640 }, sapo: { abajo: 1090, alto: 250 }, vela: { abajo: 1440, alto: 300 }, ventana: { abajo: 800, alto: 560 }, caldero: { abajo: 1340, alto: 440 } };
  // huesos: pico del impulso de fuerza 1 (grados, o fraccion), pulsacion y rozamiento
  const MUELLES = {
    sapo: [0.8, 17, 0.28], cabeza: [1.8, 11, 0.3], punta: [11, 10, 0.16], lavanda: [5, 7, 0.14], hierbas: [4.5, 6.2, 0.14],
    bayas: [7, 8, 0.14], colgante: [11, 7.5, 0.1], caldero: [0.6, 20, 0.22]
  };
  const hex = (c) => {
    const h = EP.colores[c] ? EP.colores[c].base : c;
    const m = /^#?([0-9a-f]{6})$/i.exec(h || '');
    if (!m) return VIOLETA.slice();
    const n = parseInt(m[1], 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  };
  const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const dado = (n) => { const s = Math.sin(n * 127.1) * 43758.55; return s - Math.floor(s); };

  async function escenaViva(respaldo) {
    const E = EP.arte && EP.arte.escena;
    if (!E) return null;
    const lienzo = document.createElement('canvas');
    lienzo.className = 'ep-viva';
    lienzo.setAttribute('aria-hidden', 'true');
    const opciones = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
    let gl = lienzo.getContext('webgl2', opciones);
    const dos = !!gl;
    if (!gl) gl = lienzo.getContext('webgl', opciones);
    if (!gl) return null;
    const alta = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    if (!alta || !alta.precision || gl.getParameter(gl.MAX_TEXTURE_SIZE) < E.h * 2) return null;

    const carga = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    const imagenes = await Promise.race([Promise.all([carga(E.tex), carga(E.ojos)]), EP.anim.espera(9000, { vivo: true }).then(() => null)]);
    if (!imagenes || !imagenes[0] || !imagenes[1] || gl.isContextLost()) return null;

    // ------------------------------------------------ programas, malla y texturas
    function programa(vs, fs) {
      const p = gl.createProgram();
      for (const [tipo, fuente] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(tipo);
        gl.shaderSource(s, fuente);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'sombreador');
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'programa');
      const U = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const nombre = gl.getActiveUniform(p, i).name;
        U[nombre] = gl.getUniformLocation(p, nombre);
      }
      return { p, U, at: (n) => gl.getAttribLocation(p, n) };
    }
    const A = programa(VS(E.w, E.h), FS), B = programa(MV, MF);

    // la malla lleva una fila de mas arriba y otra abajo: estiran la primera y la ultima fila de la imagen
    const COL = E.nx + 1, FIL = E.ny + 3, N = COL * FIL;
    const pos = new Float32Array(N * 2), dis = new Float32Array(N * 2);
    for (let j = 0, k = 0; j < FIL; j++) {
      const y = j === 0 ? -700 : j === FIL - 1 ? E.h + 900 : (j - 1) * E.celda;
      for (let i = 0; i < COL; i++, k++) { pos[k * 2] = i * E.celda; pos[k * 2 + 1] = y; }
    }
    const idx = new Uint16Array(E.nx * (FIL - 1) * 6);
    for (let j = 0, k = 0; j < FIL - 1; j++) {
      for (let i = 0; i < E.nx; i++, k += 6) { const a = j * COL + i; idx.set([a, a + 1, a + COL, a + 1, a + COL + 1, a + COL], k); }
    }
    const buffer = (destino, datos, uso) => { const b = gl.createBuffer(); gl.bindBuffer(destino, b); gl.bufferData(destino, datos, uso); return b; };
    const bPos = buffer(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW), bDis = buffer(gl.ARRAY_BUFFER, dis, gl.DYNAMIC_DRAW);
    const bIdx = buffer(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const mv = new Float32Array(MAXM * 6 * 8), bMotas = buffer(gl.ARRAY_BUFFER, mv, gl.DYNAMIC_DRAW);
    const locA = { p: A.at('p'), d: A.at('d') }, locB = { a: B.at('a'), b: B.at('b') };
    function textura(img, unidad, mip) {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unidad);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    }
    textura(imagenes[0], 0, dos);
    textura(imagenes[1], 1, false);
    const HUESOS = {};
    for (const k in E.huesos) HUESOS[k] = { i: Uint16Array.from(E.huesos[k][0], (n) => n + COL), w: Float32Array.from(E.huesos[k][1]) };

    // ------------------------------------------------ estado
    const quieta = EP.reducido;
    let T = 0, vivo = true, pausada = false, parar = null, sucio = true;
    const valores = new Set();
    function valor(v0) {
      const o = { v: v0, de: v0, a: v0, t: 0, ms: 0, fin: null };
      o.ir = (meta, ms = 0, curva = suave) => {
        if (o.fin) o.fin();
        o.de = o.v; o.a = meta; o.t = 0; o.ms = ms; o.curva = curva; o.fin = null;
        sucio = true;
        if (ms <= 0 || pausada || !vivo) { o.v = meta; o.ms = 0; return Promise.resolve(); }
        return new Promise((ok) => { o.fin = ok; });
      };
      o.paso = (dt) => {
        if (!o.ms) return;
        o.t += dt;
        const p = Math.min(1, o.t / o.ms);
        o.v = o.de + (o.a - o.de) * o.curva(p);
        sucio = true;
        if (p >= 1) { o.ms = 0; if (o.fin) { const f = o.fin; o.fin = null; f(); } }
      };
      o.acaba = () => { if (o.ms) o.paso(o.ms); };
      valores.add(o);
      return o;
    }
    const noche = valor(0), llama = valor(1), luna = valor(0), rev = valor(1), velo = valor(0), halo = valor(0);
    const humo = valor(0), flexion = valor(0), giroExtra = valor(0), cambio = valor(1), ojosSapo = valor(0), amplitud = valor(quieta ? 0 : 1);
    const caida = valor(1), brote = valor(0);

    const muelles = {};
    for (const k in MUELLES) muelles[k] = { x: 0, v: 0 };
    const palo = { a: 0, av: 1.9, meta: null };
    let estacion = 'otono';
    const tinta = { a: { c: VIOLETA.slice(), k: 0 }, b: { c: VIOLETA.slice(), k: 0 }, nombre: null, radio: 999 };
    const impacto = { x: BOCA[0], y: BOCA[1] + 2, t: -99 };
    let ondas = [], sueltas = [];
    let salsa = VIOLETA.slice();
    let eruc = null;

    // parpadeos: cada ojo con su azar
    const dados = EP.azar(+EP.params.get('semilla') || 7);
    const ojo = (medio, primero) => ({ sig: primero, ini: -9, medio, v: 0 });
    const nina = ojo(4, 1.7), rana = ojo(6, 3.4);
    const parpadeo = (o) => {
      if (T >= o.sig) { o.ini = T; o.sig = T + o.medio * (0.55 + 0.9 * dados.azar()); }
      const m = T - o.ini;
      const v = m < 0 ? 0 : m < 0.09 ? m / 0.09 : m < 0.15 ? 1 : m < 0.27 ? 1 - (m - 0.15) / 0.12 : 0;
      if (Math.abs(v - o.v) > 0.01) sucio = true;
      o.v = v;
      return v;
    };

    // ------------------------------------------------ camara
    const talla = { W: 0, H: 0 };
    const medir = () => {
      const j = lienzo.parentElement || document.getElementById('juego');
      talla.W = j.clientWidth || 390;
      talla.H = j.clientHeight || 844;
    };
    function meta(cual, ventana) {
      const { W, H } = talla;
      const c = typeof cual === 'object' && cual ? cual : ENCUADRES[cual] || ENCUADRES.taller;
      const v = ventana || { y: 0, alto: H };
      let s = W / c.w, x = c.x, y = c.y;
      const foco = FOCO[cual];
      if (foco && ventana) {
        s = Math.max(W / E.w, Math.min(s, v.alto / foco.alto));
        x = c.x + c.w / 2 - W / s / 2;
        x = Math.max(0, Math.min(E.w - W / s, x));
        y = Math.max(c.y, foco.abajo - v.alto / s);
      }
      // centro de la pantalla en pixeles de imagen y logaritmo del ancho visible: asi el viaje es suave tambien en el zum
      return { x: -x * s, y: v.y - y * s, s, c: [x + W / s / 2, y + (H / 2 - v.y) / s, Math.log(W / s)] };
    }
    const cam = { p: [0, 0, 0], vel: [0, 0, 0], m: null, cual: 'taller', ventana: null, om: 6, t: 0, ms: 0, fin: null, viaja: false };
    const cumple = () => { if (cam.fin) { const f = cam.fin; cam.fin = null; f(); } };
    function salta() { cam.p = cam.m.c.slice(); cam.vel = [0, 0, 0]; cam.viaja = false; sucio = true; cumple(); }
    function camara(cual, { ms = 900, ventana } = {}) {
      cumple();
      medir();
      cam.cual = cual; cam.ventana = ventana || null;
      cam.m = meta(cual, cam.ventana);
      cam.t = 0; cam.ms = ms; cam.om = 5.6 / (Math.max(100, ms) / 1000);
      if (ms <= 0 || quieta || pausada) { salta(); return Promise.resolve(); }
      cam.viaja = true;
      return new Promise((ok) => { cam.fin = ok; });
    }
    function mueveCamara(dt) {
      if (!cam.viaja) return;
      cam.t += dt;
      let resta = dt / 1000;
      const w = cam.om, z = 0.92;
      while (resta > 0) {
        const h = Math.min(resta, 1 / 120);
        for (let i = 0; i < 3; i++) {
          cam.vel[i] += (w * w * (cam.m.c[i] - cam.p[i]) - 2 * z * w * cam.vel[i]) * h;
          cam.p[i] += cam.vel[i] * h;
        }
        resta -= h;
      }
      sucio = true;
      if (cam.t >= cam.ms) cumple();
      if (cam.t >= cam.ms && Math.abs(cam.m.c[0] - cam.p[0]) + Math.abs(cam.m.c[1] - cam.p[1]) < 0.4 && Math.abs(cam.m.c[2] - cam.p[2]) < 0.001) salta();
    }
    // transformacion que se ve ahora: css = t + imagen * s
    function visto() {
      const s = talla.W / Math.exp(cam.p[2]);
      let x = talla.W / 2 - cam.p[0] * s;
      x = Math.max(talla.W - E.w * s, Math.min(0, x));
      return { x, y: talla.H / 2 - cam.p[1] * s, s };
    }

    // ------------------------------------------------ malla
    // sin crear objetos por vertice: esto corre en cada cuadro
    const out = [0, 0];
    function suma(nombre, fn) {
      const h = HUESOS[nombre];
      for (let n = 0; n < h.i.length; n++) {
        const v = h.i[n] * 2;
        fn(pos[v], pos[v + 1]);
        dis[v] += out[0] * h.w[n];
        dis[v + 1] += out[1] * h.w[n];
      }
    }
    const G = Math.PI / 180;
    // giro alrededor de (cx, cy)
    function gira(nombre, cx, cy, grados) {
      const h = HUESOS[nombre], se = Math.sin(grados * G), co = Math.cos(grados * G) - 1;
      for (let n = 0; n < h.i.length; n++) {
        const v = h.i[n] * 2, X = pos[v] - cx, Y = pos[v + 1] - cy, w = h.w[n];
        dis[v] += (X * co - Y * se) * w;
        dis[v + 1] += (X * se + Y * co) * w;
      }
    }
    function posa() {
      dis.fill(0);
      const t = T, S = Math.sin, k = quieta ? 0 : 1, m = muelles;
      const br = S(t * 1.55);
      let bulto = m.caldero.x, sube = 0, atras = 0, salto = 0;
      if (eruc) {
        const a = eruc.t / 900;
        bulto += a < 0.3 ? suave(a / 0.3) : Math.exp(-(a - 0.3) * 6) * Math.cos((a - 0.3) * 19);
        sube = a < 0.6 ? S(Math.PI * a / 0.6) : 0;
        atras = a < 0.25 ? suave(a / 0.25) : a < 0.55 ? 1 : suave(Math.max(0, 1 - (a - 0.55) / 0.45));
        salto = a > 0.38 && a < 0.72 ? S(Math.PI * (a - 0.38) / 0.34) : 0;
      }
      const golpe = T - impacto.t < 0.6 ? S((T - impacto.t) * 21) * (1 - (T - impacto.t) / 0.6) : 0;
      if (k || atras) {
        gira('respira', 400, 1100, -2 * atras);
        const h = HUESOS.respira, sube_ = 2.4 * k * (br * 0.5 + 0.5);
        for (let n = 0; n < h.i.length; n++) dis[h.i[n] * 2 + 1] -= sube_ * h.w[n];
      }
      gira('cabeza', 430, 795, k * (0.9 * S(t * 0.62) + 0.5 * S(t * 1.1 + 1)) + m.cabeza.x);
      gira('punta', 338, 480, k * (4.5 * S(t * 0.62 - 0.7) + 2 * S(t * 1.7)) + m.punta.x);
      if (k) {
        suma('pelo_i', (x, y) => { out[0] = 2.6 * S(t * 1.1 - y * 0.018); out[1] = 0.9 * S(t * 1.3 - y * 0.02); });
        suma('pelo_d', (x, y) => { out[0] = 1.6 * S(t * 1.05 - y * 0.02 + 1); out[1] = 0.6 * S(t * 1.2 - y * 0.02); });
        suma('falda', (x) => { out[0] = 2.4 * S(t * 0.95 - x * 0.012); out[1] = 0; });
        gira('lazo', 325, 858, 4 * S(t * 1.2));
        suma('maceta', (x) => { out[0] = 1.6 * S(t * 0.9 + x * 0.05); out[1] = 0; });
      }
      const st = amplitud.v;
      const px = st * 8 * Math.cos(palo.a), py = st * 2.6 * S(palo.a);
      suma('palo', () => { out[0] = px; out[1] = py; });
      gira('lavanda', 74, 205, k * 1.8 * S(t * 0.9) + m.lavanda.x);
      gira('hierbas', 172, 228, k * 1.5 * S(t * 0.8 + 1.3) + m.hierbas.x);
      gira('bayas', 241, 275, k * 2.6 * S(t * 1.05 + 2.2) + m.bayas.x);
      gira('colgante', 301, 262, k * 4 * S(t * 1.25 + 0.4) + m.colgante.x);
      const pu = m.sapo.x;
      const ancho = 0.012 * k * S(t * 1.9) + 0.10 * pu, alza = -2.6 * k * (S(t * 1.9) * 0.5 + 0.5) - 9 * pu - 26 * salto;
      suma('sapo', (x) => { out[0] = (x - 762) * ancho; out[1] = alza; });
      suma('liquido', (x) => { out[0] = 0; out[1] = 1.8 * k * S(t * 2.2 - x * 0.05) - 11 * sube + 5 * golpe * Math.cos((x - impacto.x) * 0.05); });
      if (bulto) suma('caldero', (x, y) => { out[0] = (x - 496) * 0.075 * bulto; out[1] = (y - 1330) * 0.05 * bulto; });
    }

    // ------------------------------------------------ motas
    let nm = 0, tope = MAXM;
    const ESQ = [-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1];
    function pon(tipo, x, y, r, al, g = 0) {
      if (nm >= tope || al <= 0.01 || r <= 0.3) return;
      let k = nm++ * 48;
      for (let q = 0; q < 12; q += 2) {
        mv[k++] = x; mv[k++] = y; mv[k++] = ESQ[q]; mv[k++] = ESQ[q + 1];
        mv[k++] = tipo; mv[k++] = al; mv[k++] = r; mv[k++] = g;
      }
    }
    const ESTACIONES = { otono: [2, 9, 13], invierno: [1, 26, 5], primavera: [3, 11, 9], verano: [4, 10, 11] };
    const atras = (p) => 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);
    function motas() {
      nm = 0;
      if (quieta) return 0;
      const t = T, S = Math.sin;
      // primero lo que cuenta algo: gotas, chispas y la gran burbuja
      for (const p of sueltas) {
        const a = t - p.t;
        if (a < 0 || a > p.vida) continue;
        const q = a / p.vida, vy = p.vy + p.g * a;
        // la gota que vuelve a caer se mete en el caldero, no pasa por delante de el
        if (p.tipo === 5 && vy > 0 && p.y + p.vy * a + p.g * a * a / 2 > BOCA[1] - p.r * 0.6) continue;
        pon(p.tipo, p.x + p.vx * a, p.y + p.vy * a + p.g * a * a / 2, p.r * (p.crece ? Math.min(1, q * 6) * (q > 0.9 ? 1 + (q - 0.9) * 5 : 1) : 1),
          q > 0.8 ? (1 - q) / 0.2 : 1, p.tipo === 5 ? Math.atan2(-p.vx, vy) : 0);
      }
      if (eruc && eruc.t < 540) {
        const r = 62 * atras(Math.min(1, eruc.t / 520));
        pon(0, BOCA[0] + 6 + 4 * S(t * 23) * (eruc.t / 540), BOCA[1] - 12 - r * 0.78, r, 1);
      }
      const luz = noche.v;
      const n = 9 + Math.round(7 * Math.min(1, brote.v));
      for (let i = 0; i < n; i++) {
        const D = i < 9 ? 5.5 + 4 * dado(i + 1) : 1.8 + dado(i + 1), f = (t + 20 * dado(i + 9)) / D, c = Math.floor(f), p = f - c, r = 7 + 11 * dado(i * 3 + c);
        const izq = i < 3 || (i >= 9 && i % 2 === 0); // a la izquierda del palo quedan bajas: nunca pasan por delante de la nina
        const x0 = izq ? 392 + 84 * dado(i * 7 + c * 3.3) : 556 + 84 * dado(i * 7 + c * 3.3);
        const y = 1050 - (izq ? 30 + 50 * dado(i + c * 1.7) : 150 + 230 * dado(i + c * 1.7)) * p;
        const pop = p > 0.97 ? 1 + (p - 0.97) * 14 : Math.min(1, p * 9);
        const fuerte = i < 9 ? 1 : Math.min(1, brote.v);
        pon(0, x0 + (izq ? 0 : 34 * p) + 7 * S(t * 1.1 + i * 2), y, r * pop * (i < 9 ? 1 : 0.7), (p > 0.97 ? 1 - (p - 0.97) / 0.03 : 1) * (1 - 0.6 * luz) * fuerte);
      }
      const K = ESTACIONES[estacion];
      if (K) {
        const cuantas = K[1];
        for (let i = 0; i < cuantas; i++) {
          const D = 7 + 6 * dado(i + 40), p = (t / D + dado(i + 60)) % 1, fuera = i % 3 !== 0 || estacion === 'invierno'; // dos tercios caen tras el cristal
          if (estacion === 'verano') {
            const cx = fuera ? 712 + 120 * dado(i + 70) : 120 + 560 * dado(i + 70), cy = fuera ? 560 + 190 * dado(i + 80) : 620 + 500 * dado(i + 80);
            pon(4, cx + 16 * S(t * 0.7 + i), cy + 12 * S(t * 0.9 + i * 2), K[2] * 1.5, 0.35 + 0.65 * Math.max(0, S(t * 1.4 + i * 1.9)));
          } else {
            const x = fuera ? 705 + 135 * dado(i + 70) + 8 * S(t + i) : 60 + 620 * dado(i + 70) + 40 * S(t * 0.8 + i), y = fuera ? 380 + 390 * p : 180 + 1100 * p;
            const dentro = y > 372 + Math.abs(x - 765) * 0.9 && x > 702 && x < 842 && !(x > 800 && y > 690) && y < 772;
            // nada cruza la luna llena: dos hojas delante le pondrian ojos
            const tapa = luna.v && Math.hypot(x - 774, y - 485) < 70 ? 1 - luna.v : 1;
            pon(K[0], x, y, K[2] * (fuera ? 0.62 : 1), tapa * (fuera ? +dentro : 1) * Math.min(1, p * 8, (1 - p) * 8), t * (dado(i) - 0.5) * 1.6 + i);
          }
        }
      }
      // de noche, luciernagas en la sala
      if (luz > 0.3) {
        for (let i = 0; i < 9; i++) {
          pon(4, 110 + 640 * dado(i + 200) + 40 * S(t * 0.33 + i * 2.1) + 14 * S(t * 0.9 + i), 560 + 720 * dado(i + 220) + 30 * S(t * 0.41 + i), 17,
            (luz - 0.3) / 0.7 * (0.25 + 0.75 * Math.max(0, S(t * 1.2 + i * 2.3))));
        }
      }
      return nm;
    }

    // ------------------------------------------------ cuadro
    let dpr = 1, escalon = 0;
    function color() {
      const arco = EP.colores.arcoiris.lista;
      if (tinta.nombre !== 'arcoiris') return tinta.b.c;
      const f = quieta ? 0 : T / 1.6, i = Math.floor(f) % arco.length;
      return mezcla(hex(arco[i]), hex(arco[(i + 1) % arco.length]), suave(f - Math.floor(f)));
    }
    function dibuja() {
      if (!vivo || gl.isContextLost()) return;
      const pr = Math.min(window.devicePixelRatio || 1, escalon >= 2 ? 1.5 : 2);
      const pw = Math.max(1, Math.round(talla.W * pr)), ph = Math.max(1, Math.round(talla.H * pr));
      if (lienzo.width !== pw || lienzo.height !== ph) { lienzo.width = pw; lienzo.height = ph; }
      dpr = pr;
      posa();
      const v = visto(), V = [v.s / talla.W, v.x / talla.W, v.y / talla.W, talla.W / talla.H];
      const tb = palido(color(), tinta.b.k), ta = tinta.b.k;
      gl.viewport(0, 0, pw, ph);
      gl.disable(gl.BLEND);
      gl.useProgram(A.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
      gl.enableVertexAttribArray(locA.p);
      gl.vertexAttribPointer(locA.p, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bDis);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dis);
      gl.enableVertexAttribArray(locA.d);
      gl.vertexAttribPointer(locA.d, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
      const u = A.U, uno = (n, x) => gl.uniform1f(u[n], x);
      gl.uniform4f(u.v, V[0], V[1], V[2], V[3]);
      gl.uniform1i(u.t, 0); gl.uniform1i(u.o, 1);
      uno('t0', quieta ? 1.2 : T);
      uno('bn', parpadeo(nina));
      uno('bs', Math.max(parpadeo(rana), ojosSapo.v));
      uno('noche', noche.v); uno('rev', rev.v); uno('velo', velo.v); uno('luna', luna.v); uno('halo', halo.v);
      uno('llama', llama.v); uno('flexion', flexion.v * Math.sin(T * 9)); uno('humo', humo.v);
      uno('ang', palo.a); uno('giro', 0.5 + giroExtra.v);
      uno('radio', cambio.v >= 1 ? 999 : cambio.v * tinta.radio);
      // a medias, el lila pintado y el color nuevo dan un gris: la curva saca antes el color de la pocion
      uno('ta', vivo_(ta)); uno('taA', vivo_(tinta.a.k));
      gl.uniform3fv(u.tint, tb); gl.uniform3fv(u.tintA, palido(tinta.a.c, tinta.a.k));
      gl.uniform2f(u.rc, BOCA[0], BOCA[1]); gl.uniform2f(u.ic, impacto.x, impacto.y);
      const edad = (i) => (ondas[i] ? (T - ondas[i]) / 0.9 : -1);
      gl.uniform3f(u.ondas, edad(0), edad(1), edad(2));
      if (caida.v < 1) {
        const arriba = -v.y / v.s - 40;
        gl.uniform3f(u.gota, BOCA[0], arriba + (BOCA[1] - arriba) * caida.v, 26);
      } else gl.uniform3f(u.gota, 0, 0, 0);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      tope = escalon >= 1 ? MAXM / 2 : MAXM;
      const n = rev.v >= 1 && velo.v < 0.5 ? motas() : 0;
      if (!n) return;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(B.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, bMotas);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, mv.subarray(0, n * 48));
      gl.enableVertexAttribArray(locB.a);
      gl.vertexAttribPointer(locB.a, 4, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(locB.b);
      gl.vertexAttribPointer(locB.b, 4, gl.FLOAT, false, 32, 16);
      gl.uniform4f(B.U.v, V[0], V[1], V[2], V[3]);
      gl.uniform3fv(B.U.tint, tb);
      gl.uniform3fv(B.U.salsa, salsa);
      gl.uniform1f(B.U.ta, vivo_(ta));
      gl.uniform1f(B.U.noche, noche.v);
      gl.uniform1f(B.U.dpw, talla.W * dpr);
      gl.drawArrays(gl.TRIANGLES, 0, n * 6);
    }

    // ------------------------------------------------ reloj y gobernador
    let ventanaT = 0, ventanaN = 0, estables = 0, saltar = false;
    function gobierna(dt) {
      ventanaT += dt; ventanaN++;
      if (Math.abs(dt - 33.4) < 4) estables++;
      if (ventanaT < 2000) return;
      const media = ventanaT / ventanaN;
      // 33 ms constantes es un telefono ahorrando bateria: se deja como esta
      if (media > 20 && !(media > 30 && media < 37 && estables > ventanaN * 0.8) && escalon < 3) escalon++;
      ventanaT = 0; ventanaN = 0; estables = 0;
    }
    function avanza(dt) {
      // los rituales aceleran cuando ella toca (plan 6.1)
      const d = dt * (escenaViva.ritmo || 1), seg = d / 1000;
      T += seg;
      for (const o of valores) o.paso(d);
      mueveCamara(d);
      for (const k in MUELLES) {
        const m = muelles[k], w = MUELLES[k][1], z = MUELLES[k][2];
        if (!m.x && !m.v) continue;
        let resta = seg;
        while (resta > 0) {
          const h = Math.min(resta, 1 / 120);
          m.v += (-w * w * m.x - 2 * z * w * m.v) * h;
          m.x += m.v * h;
          resta -= h;
        }
        if (Math.abs(m.x) < 0.002 && Math.abs(m.v) < 0.02) m.x = m.v = 0;
        sucio = true;
      }
      // el palo: sigue al dedo con un poco de retraso, o da vueltas solo
      if (palo.meta !== null) {
        let dif = (palo.meta - palo.a) % (2 * Math.PI);
        if (dif > Math.PI) dif -= 2 * Math.PI;
        if (dif < -Math.PI) dif += 2 * Math.PI;
        const paso = dif * (1 - Math.exp(-d / 90));
        palo.a += paso;
        palo.av = seg ? paso / seg : 0;
        if (Math.abs(paso) > 0.001) sucio = true;
      } else if (!quieta) {
        palo.av += (1.9 - palo.av) * (1 - Math.exp(-d / 450));
        palo.a += palo.av * seg;
      }
      if (eruc) {
        eruc.t += d;
        sucio = true;
        if (!eruc.roto && eruc.t >= 540) { eruc.roto = true; revienta(); }
        if (eruc.t >= 900) { const f = eruc.fin; eruc = null; f(); }
      }
      if (sueltas.length) sueltas = sueltas.filter((p) => T - p.t < p.vida);
      if (ondas.length) { ondas = ondas.filter((t) => T - t < 0.9); sucio = true; }
    }
    function cuadro(dt) {
      avanza(dt);
      gobierna(dt / (EP.anim.velocidad || 1));
      if (escalon >= 3) { saltar = !saltar; if (saltar) return; }
      pinta();
    }
    function pinta() {
      try { dibuja(); } catch (e) { console.warn('escena viva: ' + e.message); pierde(); }
      sucio = false;
    }
    // con movimiento reducido no hay bucle continuo: se mira unas veces por segundo y se pinta solo si algo cambio
    function bucleQuieto() {
      let sigue = true;
      const tic = () => {
        if (!sigue) return;
        avanza(50);
        parpadeo(nina); parpadeo(rana);
        if (sucio) pinta();
        EP.anim.espera(50, { vivo: true }).then(tic);
      };
      EP.anim.espera(50, { vivo: true }).then(tic);
      return () => { sigue = false; };
    }
    const arranca = () => { if (!parar && vivo && !pausada) parar = quieta ? bucleQuieto() : EP.anim.bucle((t, dt) => cuadro(dt), { vivo: true }); };
    const detiene = () => { if (parar) parar(); parar = null; };

    // todo lo que estaba en camino se da por llegado
    function concluye() {
      if (cam.m) salta();
      for (const o of valores) o.acaba();
      if (eruc) { const f = eruc.fin; eruc = null; f(); }
      sueltas = []; ondas = [];
    }
    function pierde() {
      if (!vivo) return;
      vivo = false;
      detiene();
      concluye();
      window.removeEventListener('resize', redimensiona);
      lienzo.remove();
      respaldo.relevo();
    }
    function redimensiona() {
      medir();
      if (!talla.W) return;
      cam.m = meta(cam.cual, cam.ventana);
      salta();
      pinta();
    }
    lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); pierde(); });

    // ------------------------------------------------ reacciones
    function empuja(hueso, fuerza = 1) {
      const m = muelles[hueso];
      if (!m || quieta) return;
      const [pico, w] = MUELLES[hueso];
      m.v += pico * w * 1.35 * Math.max(-2, Math.min(2, fuerza));
      sucio = true;
    }
    const sonar = (n, o) => { if (EP.sonido) EP.sonido.toca(n, o); };
    function gotas(n, x, y, fuerza, tipo = 5) {
      if (quieta || pausada) return;
      for (let i = 0; i < n; i++) {
        const lado = n > 1 ? i / (n - 1) - 0.5 : 0;
        sueltas.push({
          tipo, x: x + lado * 80, y: y - 6, vx: lado * (tipo === 5 ? 460 : 370) * fuerza + (dado(i + T) - 0.5) * 70, vy: -(tipo === 5 ? 430 + 300 * dado(i * 3 + T) : 260 + 260 * dado(i * 3 + T)) * Math.sqrt(fuerza),
          g: tipo === 5 ? 1900 : 1500, r: tipo === 5 ? 16 + 13 * dado(i * 5 + T) : 9 + 8 * dado(i * 5 + T), t: T + 0.02 * (i % 3), vida: tipo === 5 ? 0.68 + 0.2 * dado(i * 9 + T) : 0.55 + 0.2 * dado(i * 9 + T)
        });
      }
      if (sueltas.length > 40) sueltas.splice(0, sueltas.length - 40);
    }
    function burbujas(n, x, y, r, alto = 110) {
      if (quieta || pausada) return;
      for (let i = 0; i < n; i++) {
        sueltas.push({ tipo: 0, crece: true, x: x + (i - (n - 1) / 2) * r * 1.7, y: y - i % 2 * 12, vx: (dado(i + T) - 0.5) * 30, vy: -alto * (0.8 + 0.5 * dado(i * 3 + T)), g: 0, r: r * (0.7 + 0.5 * dado(i * 7 + T)), t: T + i * 0.09, vida: 0.9 });
      }
    }
    function revienta() {
      salsa = mezcla(VIOLETA, color(), vivo_(tinta.b.k));
      gotas(9, BOCA[0] + 6, BOCA[1] - 100, 0.75);
      impacto.x = BOCA[0]; impacto.t = T;
      if (!quieta) ondas = [T, T + 0.12];
    }
    function eructo() {
      if (eruc) { const f = eruc.fin; eruc = null; f(); }
      if (pausada) return Promise.resolve();
      return new Promise((ok) => {
        eruc = { t: 0, fin: ok, roto: false };
        sucio = true;
      });
    }
    function salpicar({ color: c, fuerza = 1 } = {}) {
      salsa = c ? hex(c === 'arcoiris' ? EP.colores.arcoiris.lista[Math.floor(T * 3) % 6] : c) : mezcla(VIOLETA, color(), vivo_(tinta.b.k));
      impacto.x = BOCA[0] + (dado(T) - 0.5) * 40; impacto.t = T;
      if (!quieta && !pausada) ondas = [T, T + 0.14, T + 0.3].slice(0, fuerza < 0.8 ? 1 : 3);
      gotas(Math.round(9 * Math.min(1.3, fuerza)), impacto.x, BOCA[1] - 4, fuerza);
      giroExtra.ir(0.5, 0);
      giroExtra.ir(0, 1000);
      return caminaSolo(560);
    }
    // una promesa que dura lo que dura una reaccion, en el reloj de la escena
    function caminaSolo(ms) {
      const o = valor(0);
      return o.ir(1, ms).then(() => { valores.delete(o); });
    }
    function tinte(c, k, { ms = 700 } = {}) {
      const p = cambio.v;
      // lo que se ve ahora pasa a ser el color de antes
      tinta.a = { c: mezcla(tinta.a.c, color(), p), k: tinta.a.k + (tinta.b.k - tinta.a.k) * p };
      if (c) { tinta.nombre = c; tinta.b = { c: hex(c === 'arcoiris' ? EP.colores.arcoiris.lista[0] : c), k }; } else tinta.b.k = k;
      // tras un chapuzon el color se abre desde alli; si no, funde a la vez
      const reciente = T - impacto.t < 1.2 && !quieta;
      if (!reciente) impacto.x = BOCA[0];
      tinta.radio = 215;
      cambio.ir(0, 0);
      return cambio.ir(1, ms);
    }
    function remover(angulo) {
      if (angulo === null || angulo === undefined) {
        if (palo.meta !== null) { palo.meta = null; amplitud.ir(quieta ? 0 : 1, 600); giroExtra.ir(0, 1500); brote.ir(0, 1600); }
        return;
      }
      if (palo.meta === null) { amplitud.ir(1.75, 350); giroExtra.ir(0.35, 400); brote.ir(1, 900); }
      palo.meta = angulo;
      sucio = true;
    }
    function nocheA(k, { ms = 1600 } = {}) {
      ojosSapo.ir(k > 0.5 ? 1 : 0, ms * (k > 0.5 ? 0.9 : 0.4));
      return noche.ir(k, ms);
    }
    function vela(k, { ms = 1200 } = {}) {
      if (k < 0.05 && llama.a > 0.05 && !quieta) {
        humo.ir(0.001, 0);
        humo.ir(1, ms * 0.8, (p) => Math.min(1, p * p * 2)).then(() => humo.ir(0, 2600));
      } else if (k > 0.05) humo.ir(0, 250);
      return llama.ir(k, ms);
    }
    function abrir({ ms = 1800 } = {}) {
      if (quieta) { velo.ir(1, 0); return velo.ir(0, 200); }
      if (pausada) return Promise.resolve();
      rev.ir(0, 0); caida.ir(0, 0);
      const cae = ms * 0.2;
      const p = caida.ir(1, cae, (q) => q * q).then(() => rev.ir(1, ms - cae, (q) => 0.025 + 0.975 * (q * 0.3 + suave(q) * 0.7)));
      pinta();
      return p;
    }
    // que hay bajo el dedo (css px de #juego), y su pequena sorpresa
    const ZONAS = [
      ['vela', 690, 1230, 780, 1430, () => { flexion.ir(1, 80).then(() => flexion.ir(0, 900)); sonar('toque'); }],
      ['sapo', 690, 940, 860, 1075, () => { empuja('sapo', 1.2); rana.ini = T; sonar('burbuja', { tono: 0.6 }); EP.anim.espera(120, { vivo: true }).then(() => sonar('burbuja', { tono: 0.75 })); }],
      ['luna', 690, 420, 850, 580, () => { halo.ir(1, 250).then(() => halo.ir(0, 900)); sonar('brillo'); }],
      ['hierbas', 10, 180, 350, 500, (x) => { empuja('lavanda', x < 130 ? 1.6 : 0.6); empuja('hierbas', x >= 130 && x < 215 ? 1.6 : -0.6); empuja('bayas', x >= 215 ? 1.2 : 0.5); empuja('colgante', 1); sonar('pagina', { volumen: 0.6 }); }],
      ['sombrero', 225, 430, 610, 660, () => { empuja('punta', 1.5); empuja('cabeza', 0.6); sonar('soltar'); }],
      ['caldero', 320, 1030, 690, 1450, () => { empuja('caldero', 0.7); burbujas(5, BOCA[0] + 40, BOCA[1] - 10, 17, 170); ondas = quieta ? [] : [T]; impacto.x = BOCA[0]; sonar('burbuja'); EP.anim.espera(160, { vivo: true }).then(() => sonar('burbuja', { tono: 1.3 })); }],
      ['nina', 200, 660, 660, 1150, () => { empuja('cabeza', 1.3); empuja('punta', 0.7); nina.ini = T; sonar('campanita', { volumen: 0.5 }); }]
    ];
    function tocar(x, y) {
      const v = visto(), ix = (x - v.x) / v.s, iy = (y - v.y) / v.s;
      const z = ZONAS.find(([, x0, y0, x1, y1]) => ix >= x0 && ix <= x1 && iy >= y0 && iy <= y1);
      if (!z) return null;
      z[5](ix, iy);
      sucio = true;
      return z[0];
    }
    function pausa(si) {
      if (!!si === pausada) return;
      pausada = !!si;
      if (pausada) { detiene(); concluye(); } else { medir(); arranca(); pinta(); }
    }

    EP.capas.fondo.append(lienzo);
    medir();
    camara('taller', { ms: 0 });
    pinta();
    if (!vivo || gl.getError() !== gl.NO_ERROR) { lienzo.remove(); return null; }
    window.addEventListener('resize', redimensiona);
    arranca();

    // para los rituales: chispas en la mecha y en otros sitios de la imagen
    escenaViva.extra = {
      chispa(x, y, n = 7) { gotas(n, x, y, 0.45, 4); },
      burbuja() { burbujas(1, BOCA[0] - 20, BOCA[1] - 10, 30, 90); },
      brilla() { giroExtra.ir(0.9, 0); giroExtra.ir(0.35, 900); burbujas(3, BOCA[0] + 30, BOCA[1] - 8, 13, 130); }
    };
    return {
      tipo: 'webgl',
      camara,
      aPantalla([x, y]) { const c = cam.m; return [c.x + x * c.s, c.y + y * c.s]; },
      impulso: empuja,
      eructo,
      salpicar,
      tinte,
      remover,
      noche: nocheA,
      vela,
      luna: (k, { ms = 2000 } = {}) => luna.ir(k, ms),
      abrir,
      estacion(nombre) { estacion = nombre; sucio = true; },
      tocar,
      pausa
    };
  }
  escenaViva.ritmo = 1;
  EP.escenaViva = escenaViva;
})();
