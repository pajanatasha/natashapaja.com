// Living photos. One WebGL canvas draws every photo marked with data-fx; each photo keeps its plain <img> underneath.
// water: sea moves, ripples follow the pointer, data-night turns day into night | lens: black and white, colour under the pointer
// windows: windows light up | torch: light in a dark room | red: only red keeps its colour | slats: photo bends in strips | fog: fog that the pointer clears
const MODES = { water: 0, lens: 1, windows: 2, torch: 3, red: 4, slats: 5, fog: 6 }, N = 12
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D T,K;uniform vec2 R,I,F;uniform float t,H,D,V,S;uniform int m;uniform vec4 Q[${N}];uniform vec3 C;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
vec2 cov(vec2 p){float z=max(R.x/I.x,R.y/I.y)*1.06;vec2 s=I*z;vec2 u=(p*R+(s-R)*F)/s;u.y+=S*.5*(s.y-R.y*1.)/s.y*.12;return clamp(u,.001,.999);}
float field(float k){float f=0.;for(int i=0;i<${N};i++){vec2 d=(v-Q[i].xy)*R/min(R.x,R.y);f+=Q[i].z*exp(-dot(d,d)*k);}return f;}
float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){
 vec2 u=cov(v);vec3 c;float al=1.;
 if(V<1.){float c0=9.,i=floor(v.x*c0),p=clamp(V*2.-i/c0,0.,1.);p=p*p*(3.-2.*p);al=step(fract(v.x*c0),p);u.x+=(1.-p)*.04;}
 if(m==0){
  vec4 k=texture(K,u);float w=k.r,y=u.y;
  float far=smoothstep(.55,1.,y)+.18;
  vec2 q=vec2(u.x*I.x/I.y,y)*vec2(46.,120.)/(.35+far*1.3);
  float a=n(q+vec2(t*.7,t*.5)),b=n(q*1.9-vec2(t*.6,-t*.9)),rp=0.;
  for(int i=0;i<${N};i++){vec2 d=(v-Q[i].xy)*R/min(R.x,R.y);d.y*=1.9;float l=length(d),e=Q[i].w;rp+=Q[i].z*sin(l*70.-e*9.)*exp(-abs(l-e*.16)*13.);}
  vec2 g=vec2(a-.5,b-.5)*.0075*far+vec2(rp*.006,rp*.004);
  vec2 uu=u+g*w;w*=texture(K,uu).r;c=texture(T,mix(u,uu,w)).rgb;
  float gl=pow(a*b,3.)*w*far;
  c+=gl*.5*(1.-D)+max(rp,0.)*w*.09;
  if(D>0.){
   float l=L(c),sky=(1.-k.g)*(1.-w);
   vec3 nt=mix(vec3(l),c,.45)*vec3(.10,.145,.27);
   nt=mix(nt,mix(vec3(.025,.045,.13),vec3(.2,.17,.31),smoothstep(.12,.5,y))*(.5+l*.55),sky*(1.-smoothstep(.49,.55,y)));
   float st=step(.9975,h(floor(u*vec2(420.,520.))))*sky*(1.-smoothstep(.15,.46,y));nt+=st*(.5+.5*sin(t*2.+u.x*90.))*.7;
   vec2 cell=floor(u*vec2(250.,300.)),blk=floor(u*vec2(34.,9.));float r=h(cell),on=step(1.-D*(.16+.3*h(blk)),r)*(.35+.65*h(cell+5.))*(.85+.15*sin(t*(.3+r)+r*40.));
   vec3 warm=mix(vec3(1.,.72,.36),vec3(1.,.9,.72),h(cell+3.));
   nt+=smoothstep(.1,.9,k.b)*on*warm*1.15+textureLod(K,u,5.).b*vec3(1.,.55,.25)*.13*k.g;
   float mir=1.33-y+(a-.5)*.05;vec3 re=textureLod(K,vec2(u.x+(b-.5)*.014*far,clamp(mir,.44,.66)),4.).bbb;
   nt+=re*w*vec3(1.,.66,.36)*.36*smoothstep(1.05,.66,y)*(.5+a)*smoothstep(.35,1.,D);
   vec3 du=c*vec3(1.12,.78,.62)+vec3(.16,.03,.05)*(1.-y);
   c=D<.5?mix(c,du,D*2.):mix(du,nt,D*2.-1.);
  }
 }else if(m==1){
  float f=field(16.)+(fb(v*R/min(R.x,R.y)*5.+t*.25)-.5)*.34*smoothstep(0.,.25,field(9.));
  c=texture(T,u).rgb;float e=smoothstep(.34,.4,f);vec2 z=(u-.5)*(1.-.0)+.5;c=mix(vec3(L(c))*1.03,texture(T,z).rgb,e);
  c=mix(c,C,smoothstep(.31,.35,f)*(1.-smoothstep(.37,.41,f)));
 }else if(m==2){
  vec4 k=texture(K,u);c=texture(T,u).rgb;float f=field(7.);vec2 ce=floor(u*vec2(150.,92.));float r=h(ce);
  float tw=smoothstep(.93,1.,sin(t*.35*(.4+r)+r*60.)*.5+.5)*step(.6,r);
  float on=clamp(smoothstep(.25+r*.75,.45+r*.75,f)+tw,0.,1.);
  c=c*(1.+f*.25)+k.b*on*mix(vec3(1.,.66,.3),vec3(1.,.88,.66),h(ce+9.))*.95;
 }else if(m==3){
  float f=field(7.);c=texture(T,u).rgb;float l=L(c);
  float du=smoothstep(.72,.95,n(v*R/9.+vec2(t*.5,-t*.8)))*f*.06;
  c=c*(.3+f*2.3)*mix(vec3(.8,.9,1.1),vec3(1.16,1.,.8),clamp(f,0.,1.))+du;c=min(c,mix(vec3(.5),vec3(1.),clamp(f*1.4,0.,1.)));
 }else if(m==4){
  c=texture(T,u).rgb;float r=smoothstep(.12,.34,c.r-max(c.g,c.b));float f=smoothstep(.3,.42,field(12.)+(fb(v*6.+t*.2)-.5)*.2);
  c=mix(vec3(L(c)),c,max(r,max(f,H*0.)));
 }else if(m==5){
  float s=18.,i=(floor(v.x*s)+.5)/s,d=i-Q[0].x,a=exp(-d*d*26.)*min(Q[0].z,1.);
  vec2 p=v;p.x+=sign(d)*a*.035*(1.-abs(fract(v.x*s)-.5));p.y+=sin(i*40.+t*.8)*.012*a+d*a*.16;
  c=texture(T,cov(clamp(p,0.,1.))).rgb;c*=1.-a*.22*fract(v.x*s);
 }else{
  float f=field(8.);c=texture(T,u).rgb;float g=fb(v*vec2(2.4*R.x/R.y,2.6)+vec2(t*.05,t*.02))*fb(v*4.-vec2(t*.04,0.)+3.);
  float q=clamp(smoothstep(.1,.5,g)*1.15-f*1.1,0.,1.);c=mix(mix(vec3(L(c)),c*C*1.25,.55),C,q*.82);
 }
 o=vec4(clamp(c,0.,1.)*al,al);}`
let gl, U, cv, prog, shots = new Map(), live = new Set(), raf = 0
function boot() {
  if (gl !== undefined) return gl
  cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }) || null; if (!gl) return gl
  prog = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(x)); return gl = null } gl.attachShader(prog, x) }
  gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  U = new Proxy({}, { get: (o, k) => o['$' + k] ??= gl.getUniformLocation(prog, k) }); gl.uniform1i(U.T, 0); gl.uniform1i(U.K, 1)
  cv.addEventListener('webglcontextlost', () => { gl = null; live.forEach(p => p.c.remove()); live.clear() }); return gl
}
const tex = src => { if (!shots.has(src)) shots.set(src, (async () => { const i = new Image(); i.src = src; await i.decode(); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return { t, w: i.naturalWidth, h: i.naturalHeight } })()); return shots.get(src) }
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255)
function paint(p, now) {
  const w = p.el.clientWidth, h = p.el.clientHeight; if (!w || !h) return
  const d = Math.min(devicePixelRatio || 1, 1.5, 1920 / w), W = Math.round(w * d), H = Math.round(h * d)
  if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H) } if (p.c.width !== W || p.c.height !== H) { p.c.width = W; p.c.height = H }
  const dt = Math.min(.05, (now - p.last) / 1000 || .016); p.last = now; p.born ||= now; p.t += dt
  // nobody is pointing: the light walks by itself
  if (now - p.seen > 2600) { const s = p.t * .42 + p.seed; p.x += (.5 + .34 * Math.sin(s * 1.1) - p.x) * .03; p.y += (.52 + .24 * Math.sin(s * 1.7 + 1) - p.y) * .03; p.auto = Math.min(1, p.auto + dt) } else p.auto = Math.max(0, p.auto - dt * 3)
  const head = p.q[0]; if (p.fx === 'water') { // rings are left behind, they grow and fade
    p.q.forEach(k => { k[3] += dt * 1.6; k[2] = Math.max(0, k[2] - dt * .55) })
    if (Math.hypot(p.x - p.lx, (p.y - p.ly) * h / w) > .035 && !(p.auto && p.fx === 'water' && p.y < .5)) { p.q.unshift([p.x, p.y, p.auto ? .5 : .9, 0]); p.q.length = N; p.lx = p.x; p.ly = p.y } }
  else { const k = Math.min(1, dt * 9); head[0] += (p.x - head[0]) * k; head[1] += (p.y - head[1]) * k; head[2] += (1 - head[2]) * .05; for (let i = 1; i < N; i++) { const a = p.q[i], b = p.q[i - 1], f = Math.min(1, dt * 14); a[0] += (b[0] - a[0]) * f; a[1] += (b[1] - a[1]) * f; a[2] = p.fx === 'windows' || p.fx === 'lens' ? .16 * (1 - i / N) : .05 } }
  p.night += ((+p.el.dataset.night || 0) - p.night) * Math.min(1, dt * 5)
  const r = p.el.getBoundingClientRect(), s = (r.top + h / 2 - innerHeight / 2) / innerHeight, v = p.instant ? 1 : Math.min(1, (now - p.born) / 1300)
  gl.viewport(0, cv.height - H, W, H); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.a.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (p.k || p.a).t)
  gl.uniform2f(U.R, W, H); gl.uniform2f(U.I, p.a.w, p.a.h); gl.uniform2f(U.F, ...p.pos); gl.uniform1f(U.t, p.t); gl.uniform1f(U.H, 0); gl.uniform1f(U.D, p.night < .004 ? 0 : p.night); gl.uniform1f(U.V, v); gl.uniform1f(U.S, Math.max(-1, Math.min(1, s))); gl.uniform1i(U.m, MODES[p.fx]); gl.uniform3f(U.C, ...p.tint); gl.uniform4fv(U.Q, p.q.flat())
  gl.drawArrays(gl.TRIANGLES, 0, 3); p.g.clearRect(0, 0, W, H); p.g.drawImage(cv, 0, 0, W, H, 0, 0, W, H); if (!p.on) { p.on = 1; p.el.classList.add('fx-on') }
}
const loop = now => { raf = 0; live.forEach(p => p.vis && paint(p, now)); if ([...live].some(p => p.vis)) raf = requestAnimationFrame(loop) }, go = () => { raf ||= requestAnimationFrame(loop) }
document.addEventListener('visibilitychange', go)
export function photos(root, instant) {
  const all = [...root.querySelectorAll('[data-fx]')]; if (calm || !all.length || !boot()) { all.forEach(e => e.classList.add('fx-off')); return }
  const mine = [], io = new IntersectionObserver(es => es.forEach(e => { const p = mine.find(p => p.el === e.target); if (!p) return; p.vis = e.isIntersecting; if (p.vis && !p.a && !p.asked) { p.asked = 1; start(p) } p.vis && go() }), { rootMargin: '4%' })
  const start = async p => { try { const s = p.el.querySelector('img').getAttribute('src'); const a = await tex(s); if (p.el.dataset.mask) p.k = await tex(p.el.dataset.mask); p.a = a; if (!p.el.isConnected || !gl) return; p.el.append(p.c); live.add(p); go() } catch (e) { p.el.classList.add('fx-off') } }
  all.forEach((el, i) => { const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); const p = { el, c, g: c.getContext('2d'), fx: el.dataset.fx, pos: (el.dataset.pos || '50 50').split(' ').map(v => v / 100), tint: hex(el.dataset.tint || '#e0968d'), q: Array.from({ length: N }, () => [.5, .55, 0, 0]), x: .5, y: .6, lx: 9, ly: 9, seed: i * 2.1, t: i * 3, seen: -1e5, auto: 1, night: +el.dataset.night || 0, last: 0, instant }; mine.push(p); io.observe(el)
    const zone = el.closest('[data-zone]') || el; p.move = e => { const r = el.getBoundingClientRect(); p.x = (e.clientX - r.left) / r.width; p.y = (e.clientY - r.top) / r.height; p.seen = performance.now() }; zone.addEventListener('pointermove', p.move, { passive: true }); zone.addEventListener('pointerdown', p.move, { passive: true }) })
  return () => { io.disconnect(); mine.forEach(p => live.delete(p)) }
}
