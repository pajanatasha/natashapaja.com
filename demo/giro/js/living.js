// Living photos: a small shader makes a still photo move like film.
// Each scene says what moves. Shapes are drawn in the photo's own pixels.
import { calm } from './motion.js'

const CARS_DAY4 = [[980, 705], [1140, 650], [1300, 640], [1960, 660], [1965, 870], [1975, 950], [1910, 1005], [1330, 1045], [1260, 1050], [1215, 985], [940, 935], [935, 780]]
const S = {
  'hero-night': {
    size: [2560, 1440], dir: [.085, .04], freq: 1.7, streak: .8, bounce: .0009, shake: .002, zoom: [1.05, .02],
    road: [[[0, 0], [2560, 0], [2560, 1440], [0, 1440]]],
    body: [[[392, 560], [500, 485], [660, 420], [1000, 402], [1180, 426], [1470, 490], [1600, 512], [1665, 570], [1780, 610], [1900, 675], [2065, 785], [2135, 885], [2115, 1060], [2035, 1135], [1860, 1182], [1640, 1165], [1500, 1170], [1380, 1085], [700, 918], [600, 920], [480, 855], [390, 690]]],
    wheels: [[570, 787, 82, 104], [1510, 1035, 102, 112]], lamps: [[.722, .677, .05]], lamp: [.75, .88, 1], lampK: .6, sun: [0, .02, .3], sunC: [1, .74, .34], glint: [.3, 8] },
  'day4-bg': {
    size: [2560, 1440], vp: [.085, .488], travel: .3, freq: 1.5, streak: .5, bounce: .0011, shake: .0018, zoom: [1.04, .015],
    road: [[[0, 692], [280, 702], [1140, 655], [1300, 640], [1960, 660], [1990, 640], [2560, 570], [2560, 1440], [0, 1440]]], body: [CARS_DAY4],
    wheels: [[966, 857, 22, 74], [1280, 912, 50, 108]], lamps: [[.593, .535, .035], [.755, .533, .022]], lamp: [1, .42, .08], lampK: .6, glint: [.3, 7] },
  'dest-bg': {
    size: [2400, 3657], zoom: [1.03, .02], pan: [0, -.075, 26], rain: .5, led: 1, glint: [1.5, 6.5], shake: .0006,
    water: [[[0, 1600], [650, 1700], [900, 2100], [880, 2900], [1300, 3150], [2400, 3150], [2400, 3657], [0, 3657]]], ripple: .0016 },
  'home-bg': { size: [1920, 2562], zoom: [1.12, .05], pan: [.02, .03, 34], cloud: .5, turn: .02, shake: .0008 },
  'hero-red': { size: [2560, 1706], zoom: [1.06, .035], pan: [.012, .004, 22], glint: [.75, 6], cloud: .16, shake: .0007 },
  'day1-bg': { size: [2629, 1631], glint: [.5, 8], cloud: .3 },
  'day1-place': { size: [977, 603], zoom: [1.08, .05], pan: [0, .02, 18], glint: [.8, 5], shake: .001, lamps: [[.452, .39, .05], [.546, .39, .05]], lamp: [.9, .95, 1], lampK: .45 },
  'day2-bg': { size: [2633, 1631], glint: [.8, 6] },
  'day2-place': { size: [760, 686], zoom: [1.06, .03], pan: [.015, 0, 22], sun: [.85, .2, .4], sunC: [1, .78, .4], cloud: .12 },
  'day3-bg': {
    size: [2420, 1512], zoom: [1.05, .03], pan: [.015, .006, 30], cloud: .3, ripple: .0022, sun: [.02, .3, .22], sunC: [1, .6, .36], shake: .0005,
    water: [[[960, 818], [1090, 832], [1250, 814], [1430, 832], [1550, 872], [1560, 912], [1990, 1064], [1960, 1088], [1520, 1092], [1345, 1060], [1352, 985], [1225, 950], [1222, 905], [1045, 898], [965, 862]]] },
  'day3-place': { size: [1300, 1625], zoom: [1.06, .05], pan: [.012, .01, 20], glint: [.8, 5.5], lamps: [[.855, .44, .085]], lamp: [.85, .92, 1], lampK: .7, sun: [.08, .11, .26], sunC: [1, .75, .42], shake: .0008 },
  'day4-place': { size: [2000, 1333], zoom: [1.05, .03], pan: [.02, 0, 26], ripple: .0034, water: [[[0, 1030], [2000, 1030], [2000, 1333], [0, 1333]]], cloud: .1 },
  'day5-place': { size: [620, 680], zoom: [1.12, .06], pan: [.02, .02, 26], turn: .05, cloud: .5 },
  'selected-bg': { size: [2624, 1626], glint: [.9, 6] },
  thanks: { size: [2160, 2700], zoom: [1.05, .04], pan: [.012, .006, 24], glint: [.9, 6], cloud: .3, shake: .0006 },
}
S['hero-red-m'] = S['hero-red']

const VERT = 'attribute vec2 a;varying vec2 s;void main(){s=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'
const FRAG = `precision highp float;varying vec2 s;
uniform sampler2D tex,msk;uniform float t,asp,sasp,freq,travel,streak,bounce,ripple,rain,led,cloud,lampK,turn,onBody;
uniform vec4 win;uniform vec2 vp,dir,glint;uniform vec3 sun,sunC,lamp,lamps[4];uniform vec4 wheels[2];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
vec3 T(vec2 u){return texture2D(tex,clamp(u,.001,.999)).rgb;}
void main(){
  vec2 q=s-.5;if(turn>0.){float a=turn*sin(t*.11);q.x*=sasp;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;q.x/=sasp;}
  vec2 p=win.xy+(q+.5)*win.zw,u=p,A=vec2(asp,1.);vec4 m=texture2D(msk,p);
  u.y+=m.b*bounce*(sin(t*19.)+.7*sin(t*31.7+1.)+.5*sin(t*7.3));
  float w=0.;
  if(ripple>0.&&m.g>.01){w=n(vec2(p.x*70.*asp,p.y*240.-t*1.6))+n(vec2(p.x*120.*asp+t*.8,p.y*310.+t*.9))-1.;u+=m.g*ripple*vec2(w,w*.7);}
  vec3 c=T(u);
  for(int i=0;i<2;i++){vec4 W=wheels[i];if(W.z>0.){vec2 e=(p-W.xy)/W.zw;float r=length(e);if(r<1.){vec3 k=vec3(0);for(int j=0;j<7;j++){float a=-t*15.-float(j)*.16;k+=T(W.xy+mat2(cos(a),-sin(a),sin(a),cos(a))*e*W.zw);}c=mix(c,k/7.,smoothstep(1.,.8,r));}}}
  if(freq>0.&&m.r>.01){
    vec3 k=vec3(0);float z=0.;
    for(int b=0;b<2;b++){float f=fract(t*freq+float(b)*.5),g=1.-abs(2.*f-1.);
      for(int j=0;j<6;j++){float a=f+float(j)*.07;vec2 v=vp.x>-.5?vp+(u-vp)*exp(-a*travel):u+dir*a;float o=texture2D(msk,v).r*g;k+=T(v)*o;z+=o;}}
    if(z>.05)c=mix(c,k/z,m.r*min(1.,z));
    float l;
    if(vp.x>-.5){vec2 d=(p-vp)*A;float R=log(length(d)+.02),g=atan(d.y,d.x);l=n(vec2(g*70.,R*4.-t*9.))*.6+n(vec2(g*170.,R*7.-t*15.))*.4;}
    else{vec2 D=normalize(dir*A),d=p*A;float x=dot(d,D),y=dot(d,vec2(-D.y,D.x));l=n(vec2(y*110.,x*3.+t*8.))*.6+n(vec2(y*260.,x*5.+t*13.))*.4;}
    c*=1.+m.r*streak*(l-.5)*1.5;
  }
  float L=dot(c,vec3(.3,.59,.11));
  if(ripple>0.)c+=m.g*smoothstep(.45,.95,w)*(.12+L*.5)*vec3(1.,.93,.82);
  if(cloud>0.){float k=fbm(p*A*2.2+vec2(t*.055,t*.02));c*=1.+cloud*(k-.5)*1.7;}
  if(glint.x>0.){float x=dot((s-.5)*vec2(sasp,1.),vec2(.86,.5)),e=mod(t,glint.y)/glint.y*(sasp+2.4)-(sasp+2.4)*.5,b=exp(-pow((x-e)/.17,2.))*mix(1.,m.b,onBody);c+=c*b*glint.x*(.5+1.6*L)+b*glint.x*L*L*.35;}
  if(led>0.){float g=clamp((c.g-max(c.r,c.b))*4.,0.,1.);c+=g*vec3(.1,1.,.25)*led*(.35+.65*pow(.5+.5*sin(t*2.1),2.));}
  if(lampK>0.)for(int i=0;i<4;i++){vec3 l=lamps[i];if(l.z>0.){vec2 d=(p-l.xy)*A;float f=.72+.2*sin(t*2.3+float(i)*1.7)+.08*sin(t*23.+float(i));c+=lamp*lampK*f*(exp(-dot(d,d)/(l.z*l.z))*.75+exp(-abs(d.y)/.004)*exp(-abs(d.x)/(l.z*2.6))*.6);}}
  if(sun.z>0.){vec2 d=(p-sun.xy)*A;float r=length(d),g=atan(d.y,d.x),k=n(vec2(g*5.+t*.12,t*.22))*.6+n(vec2(g*13.-t*.2,t*.3))*.4;c+=sunC*sun.z*(k*exp(-r*2.1)+.5*exp(-r*r*18.)*(.8+.2*sin(t*1.3)));
    vec2 g2=p*A*26.+vec2(-t*.5,t*.22);vec2 id=floor(g2);float o=h(id);vec2 dd=fract(g2)-.5-vec2(sin(t+o*6.),cos(t*.8+o*9.))*.3;c+=sunC*step(.86,o)*smoothstep(.09,.0,length(dd))*.55*exp(-r*1.7)*(.5+.5*sin(t*2.+o*40.));}
  if(rain>0.){for(int i=0;i<3;i++){float f=float(i),N=70.+f*55.;vec2 g=s*vec2(sasp,1.);g.x+=g.y*.16;float col=floor(g.x*N),o=h(vec2(col,f+1.)),y=fract(g.y*(.7+f*.25)-t*(1.7+o*1.1+f*.3)+o*17.),x=abs(fract(g.x*N)-.5);
    c+=rain*(.32-f*.07)*step(.45,h(vec2(col,f+9.)))*smoothstep(.72,.98,y)*smoothstep(1.,.985,y)*smoothstep(.22,.0,x)*vec3(.8,.92,1.);}}
  gl_FragColor=vec4(c,1.);}`

const all = new Set(); let id = 0
const loop = now => { id = 0; for (const f of all) if (f.seen) f.draw(now / 1000); if (all.size) id = requestAnimationFrame(loop) }
const nameOf = im => (im.getAttribute('src') || '').split('/').pop().replace('.webp', '')

function mask(sc, W) {
  const k = document.createElement('canvas'), w = k.width = 640, h = k.height = Math.round(640 * sc.size[1] / sc.size[0]), g = k.getContext('2d')
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'
  const fill = (list, c, op) => { g.globalCompositeOperation = op; g.fillStyle = c; for (const p of list || []) { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * w / sc.size[0], y * h / sc.size[1])); g.closePath(); g.fill() } }
  g.filter = 'blur(2.5px)'
  fill(sc.road, '#f00', 'lighter'); if (sc.road) fill(sc.body, '#00f', 'source-over'); fill(sc.water, '#0f0', 'lighter')
  return k
}

function start(im, sc, still) {
  const cv = document.createElement('canvas'); cv.className = 'living'; cv.setAttribute('aria-hidden', 'true')
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return null
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o }
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0)
  const R = im.naturalWidth / im.naturalHeight, cap = 2048, f = Math.min(1, cap / Math.max(im.naturalWidth, im.naturalHeight))
  const pic = document.createElement('canvas'); pic.width = im.naturalWidth * f; pic.height = im.naturalHeight * f; pic.getContext('2d').drawImage(im, 0, 0, pic.width, pic.height)
  const put = (unit, src) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR) }
  put(0, pic); put(1, mask(sc))
  const U = n => gl.getUniformLocation(pr, n), one = (n, v) => gl.uniform1f(U(n), v || 0)
  gl.uniform1i(U('tex'), 0); gl.uniform1i(U('msk'), 1); one('asp', R); one('onBody', sc.body ? 1 : 0)
  for (const k of ['freq', 'travel', 'streak', 'bounce', 'ripple', 'rain', 'led', 'cloud', 'lampK', 'turn']) one(k, sc[k])
  gl.uniform2fv(U('vp'), sc.vp || [-1, -1]); gl.uniform2fv(U('dir'), sc.dir || [0, 0]); gl.uniform2fv(U('glint'), sc.glint || [0, 1])
  gl.uniform3fv(U('sun'), sc.sun || [0, 0, 0]); gl.uniform3fv(U('sunC'), sc.sunC || [0, 0, 0]); gl.uniform3fv(U('lamp'), sc.lamp || [0, 0, 0])
  gl.uniform3fv(U('lamps'), [0, 1, 2, 3].flatMap(i => sc.lamps?.[i] || [0, 0, 0])); gl.uniform4fv(U('wheels'), [0, 1].flatMap(i => { const w = sc.wheels?.[i]; return w ? [w[0] / sc.size[0], w[1] / sc.size[1], w[2] / sc.size[0], w[3] / sc.size[1]] : [0, 0, 0, 0] }))
  const uw = U('win'), ut = U('t'), us = U('sasp')
  im.after(cv)
  const cover = im.parentElement.classList.contains('cover') ? im.parentElement : null
  let win = null
  const size = () => {
    let w, h
    if (cover) { // draw only the part of the photo that is on screen, plus room for the pointer drift
      const b = cover.parentElement, W = cover.offsetWidth, H = cover.offsetHeight; if (!W) return
      const x0 = Math.max(0, -cover.offsetLeft - 12), y0 = Math.max(0, -cover.offsetTop - 12), x1 = Math.min(W, b.clientWidth - cover.offsetLeft + 12), y1 = Math.min(H, b.clientHeight - cover.offsetTop + 12)
      w = x1 - x0; h = y1 - y0; Object.assign(cv.style, { left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: h + 'px' }); win = [x0 / W, y0 / H, w / W, h / H]
    } else { w = im.clientWidth; h = im.clientHeight; if (!w) return; const A = w / h; win = A > R ? [0, (1 - R / A) / 2, 1, R / A] : [(1 - A / R) / 2, 0, A / R, 1]
      const pos = getComputedStyle(im).objectPosition.split(' ').map(parseFloat); if (A > R) win[1] = (1 - win[3]) * (pos[1] / 100); else win[0] = (1 - win[2]) * (pos[0] / 100) }
    const d = Math.min(devicePixelRatio || 1, 1.6), k = Math.min(1, 1700 / (w * d)); cv.width = Math.max(2, w * d * k); cv.height = Math.max(2, h * d * k); gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(us, w / h)
  }
  size(); const ro = new ResizeObserver(size); ro.observe(cover ? cover.parentElement : im)
  const t0 = performance.now() / 1000
  const me = {
    seen: false,
    draw(now) {
      if (!win) return
      const t = now - t0, z0 = sc.zoom || [1, 0], pan = sc.pan || [0, 0, 20], q = sc.shake || 0
      const z = z0[0] + z0[1] * Math.sin(t * .19), a = (1 - Math.cos(t * 2 * Math.PI / pan[2])) / 2
      const w = win[2] / z, h = win[3] / z
      let x = win[0] + (win[2] - w) / 2 + pan[0] * (a * 2 - 1) * win[2] + q * (Math.sin(t * 2.3) + .6 * Math.sin(t * 5.1 + 2)), y = win[1] + (win[3] - h) / 2 + pan[1] * a * (pan[1] < 0 ? 1 : win[3]) + q * (Math.sin(t * 2.9 + 1) + .6 * Math.sin(t * 6.7))
      x = Math.min(1 - w, Math.max(0, x)); y = Math.min(1 - h, Math.max(0, y))
      gl.uniform4f(uw, x, y, w, h); gl.uniform1f(ut, t % 1000); gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!cv.classList.contains('on')) cv.classList.add('on')
    },
    end() { all.delete(me); ro.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove() },
  }
  all.add(me); if (!id) id = requestAnimationFrame(loop)
  return me
}

// Wakes every known photo under `root` when it comes on screen.
export function living(root) {
  if (calm) return () => {}
  const made = new Map(); let gone = false
  const eye = new IntersectionObserver(list => list.forEach(async e => {
    const im = e.target, m = made.get(im)
    if (m) { m.seen = e.isIntersecting; return }
    if (!e.isIntersecting || made.has(im)) return
    made.set(im, null)
    try { await im.decode() } catch { return }
    if (gone || !im.isConnected) return
    const a = start(im, S[nameOf(im)]); if (a) { a.seen = true; made.set(im, a) }
  }), { rootMargin: '60px' })
  root.querySelectorAll('.cover>img,.f-pic>img,[data-live]>img').forEach(im => { if (S[nameOf(im)]) eye.observe(im) })
  return () => { gone = true; eye.disconnect(); made.forEach(m => m?.end()) }
}
