// Living photos. A small shader moves only what would move outside: grass sways, light passes, dust floats.
// No video files.
// Shapes are drawn in fractions of the photo: [x, y].
import { calm } from './motion.js'
const ALL = [[[0, 0], [1, 0], [1, 1], [0, 1]]]
const S = {
  hero: { light: .3, zoom: [1.05, .03], seeds: .7, sway: .004, plants: [[[0, 0], [.3, 0], [.34, .5], [.3, 1], [0, 1]]] },
  grass: { sway: .02, plants: ALL, light: .5, zoom: [1.06, .03] },
  dew: { light: .7, sway: .006, plants: ALL, seeds: .4, zoom: [1.08, .05] },
  green: { light: .7, seeds: .9, mist: .15, zoom: [1.08, .05] },
  leaf: { light: .25, sway: .006, plants: [[[0, 0], [.45, 0], [.4, 1], [0, 1]]], zoom: [1.04, .02] },
  river: { light: .3, zoom: [1.05, .03] }, shadow: { light: .8, zoom: [1.05, .03] },
}
const VERT = 'attribute vec2 a;varying vec2 s;void main(){s=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'
const FRAG = `precision highp float;varying vec2 s;uniform sampler2D tex,msk;uniform float t,asp,sasp,sway,ripple,mist,light,seeds,gust;uniform vec4 win,fire;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){
  vec2 p=win.xy+s*win.zw,u=p,A=vec2(asp,1.);vec4 m=texture2D(msk,p);float w=0.;
  if(sway>0.){float wave=n(vec2(p.x*asp*2.2-t*.55,p.y*1.6+t*.1))-.42,tip=n(vec2(p.x*asp*9.-t*1.3,p.y*7.+t*.4))-.5;float k=m.r*sway*(1.+gust*2.4);u.x+=k*(wave*1.7+tip*.55);u.y+=k*tip*.4;}
  if(ripple>0.&&m.g>.01){float far=mix(1.8,.8,p.y);w=n(vec2(p.x*34.*asp*far,p.y*120.*far-t*1.1))+n(vec2(p.x*60.*asp*far+t*.6,p.y*170.*far+t*.7))-1.;u+=m.g*ripple*vec2(w*1.2,w*.7);}
  vec3 c=texture2D(tex,clamp(u,.001,.999)).rgb;float L=dot(c,vec3(.3,.59,.11));
  if(ripple>0.)c+=m.g*smoothstep(.4,.95,w)*(.05+L*.35)*vec3(1.,.97,.9);
  if(mist>0.){float k=fbm(p*A*1.9+vec2(t*.05,-t*.012)),q=fbm(p*A*3.4+vec2(t*.09,t*.02));c=mix(c,mix(c,vec3(.93,.95,.93),.75),clamp((k*.7+q*.3-.42)*mist*1.7,0.,.6)*(.35+L));}
  if(light>0.){float a=(p.x*asp*.9+p.y*.75);float k=n(vec2(a*5.-t*.09,t*.07))*.6+n(vec2(a*13.+t*.12,t*.1))*.4;c*=1.+light*(k-.5)*.75*(1.15-p.y*.5);}
  if(fire.z>0.){vec2 d=(p-fire.xy)*A;c+=vec3(1.,.5,.16)*(.8+.06*sin(t*.9))*(exp(-dot(d,d)/.012)*.34+exp(-dot(d,d)/.12)*.16*L*2.);
    for(int i=0;i<9;i++){float o=float(i),y=fract(t*(.13+h(vec2(o,2.))*.12)+h(vec2(o,7.)));vec2 q=fire.xy+vec2((h(vec2(o,1.))-.5)*.07+sin(t*1.7+o*2.)*.014*y,.02-y*.42);c+=vec3(1.,.62,.24)*smoothstep(.0042,.0,length((p-q)*A))*(1.-y);}}
  if(seeds>0.){for(int i=0;i<2;i++){float f=float(i);vec2 q=p*A*(7.+f*6.)+vec2(-t*(.18+f*.09)*(1.+gust),t*(.05-f*.035)+sin(t*.4+f)*.3);vec2 k=floor(q);float o=h(k+f*17.);vec2 d=fract(q)-.5-vec2(sin(t*.7+o*6.3),cos(t*.5+o*9.))*.3;c+=vec3(1.,.95,.78)*step(.992,o)*smoothstep(.075-f*.012,.0,length(d))*seeds*(.32+.28*sin(t*1.4+o*40.));}}
  gl_FragColor=vec4(c,1.);}`
const all = new Set(); let id = 0, gust = 0
const loop = now => { id = 0; gust *= .97; for (const f of all) if (f.seen) f.draw(now / 1000); if ([...all].some(f => f.seen)) id = requestAnimationFrame(loop) }
const wake = () => { if (!id) id = requestAnimationFrame(loop) }
addEventListener('pointermove', e => { gust = Math.min(1.6, gust + Math.hypot(e.movementX, e.movementY) * .004) }, { passive: true })
function mask(sc, R) {
  const k = document.createElement('canvas'), w = k.width = 512, h = k.height = Math.round(512 / R), g = k.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(9px)'
  for (const [list, c] of [[sc.plants, '#f00'], [sc.water, '#0f0']]) { g.fillStyle = c; for (const p of list || []) { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x <= 0 ? -.1 : x >= 1 ? 1.1 : x) * w, (y <= 0 ? -.1 : y >= 1 ? 1.1 : y) * h)); g.closePath(); g.fill() } }
  return k
}
function start(im, sc) {
  const cv = document.createElement('canvas'); cv.className = 'living'; cv.setAttribute('aria-hidden', 'true')
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return null
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o }, pr = gl.createProgram()
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  const R = im.naturalWidth / im.naturalHeight, f = Math.min(1, 2048 / Math.max(im.naturalWidth, im.naturalHeight)), pic = document.createElement('canvas'); pic.width = im.naturalWidth * f; pic.height = im.naturalHeight * f; pic.getContext('2d').drawImage(im, 0, 0, pic.width, pic.height)
  ;[pic, mask(sc, R)].forEach((src, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR) })
  const U = n => gl.getUniformLocation(pr, n); gl.uniform1i(U('tex'), 0); gl.uniform1i(U('msk'), 1); gl.uniform1f(U('asp'), R); for (const k of ['sway', 'ripple', 'mist', 'light', 'seeds']) gl.uniform1f(U(k), sc[k] || 0); gl.uniform4fv(U('fire'), sc.fire || [0, 0, 0, 0])
  const uw = U('win'), ut = U('t'), ug = U('gust'); im.after(cv); let win = null
  const size = () => { const w = im.clientWidth, h = im.clientHeight; if (!w || !h) return; const A = w / h, pos = getComputedStyle(im).objectPosition.split(' ').map(parseFloat); win = A > R ? [0, (1 - R / A) * pos[1] / 100, 1, R / A] : [(1 - A / R) * pos[0] / 100, 0, A / R, 1]; const d = Math.min(devicePixelRatio || 1, 1.5), k = Math.min(1, 1700 / (w * d)); cv.width = Math.max(2, w * d * k); cv.height = Math.max(2, h * d * k); gl.viewport(0, 0, cv.width, cv.height) }
  size(); const ro = new ResizeObserver(size); ro.observe(im); const t0 = performance.now() / 1000
  const me = { seen: true, draw(now) { if (!win) return; const t = now - t0, q = sc.zoom || [1.04, .02], z = q[0] + q[1] * Math.sin(t * .16), w = win[2] / z, h = win[3] / z; gl.uniform4f(uw, win[0] + (win[2] - w) * (.5 + .4 * Math.sin(t * .11)), win[1] + (win[3] - h) / 2, w, h); gl.uniform1f(ut, t); gl.uniform1f(ug, gust); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add('on') },
    end() { all.delete(me); ro.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove() } }
  all.add(me); wake(); return me
}
// Wakes photos marked data-live when they come near the screen and lets them sleep when they leave.
export function living(root) {
  if (calm) return () => {}
  const made = new Map(); let gone = false
  const eye = new IntersectionObserver(list => list.forEach(async e => {
    const im = e.target
    if (!e.isIntersecting) { made.get(im)?.end?.(); made.delete(im); return }
    if (made.has(im)) return; made.set(im, 0)
    try { await im.decode() } catch { return }
    if (gone || !im.isConnected || !made.has(im)) return
    const m = start(im, S[im.dataset.live]); m ? made.set(im, m) : made.delete(im)
  }), { rootMargin: '120px' })
  root.querySelectorAll('img[data-live]').forEach(im => S[im.dataset.live] && eye.observe(im))
  return () => { gone = true; eye.disconnect(); made.forEach(m => m?.end?.()) }
}
