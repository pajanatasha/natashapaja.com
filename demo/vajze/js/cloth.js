// The photo of the story band hangs like a sheet of silk: slow folds, and a soft wave under the pointer.
import { calm } from './ui.js'
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;varying vec2 v;uniform sampler2D s;uniform vec2 r,m,f,o;uniform float t,a;
float h(vec2 q){float w=sin(q.x*5.+t*.55+sin(q.y*3.+t*.3)*.9)*.5+sin(q.x*9.-t*.4+q.y*4.)*.22;float d=distance(q*vec2(r.x/r.y,1.),m*vec2(r.x/r.y,1.));return w+a*exp(-d*d*9.)*sin(d*16.-t*3.2)*1.1;}
void main(){vec2 e=vec2(.006,0.);float c=h(v),x=h(v+e)-c,y=h(v+e.yx)-c;vec2 n=vec2(x,y);vec2 u=v+n*.05;u=(clamp(u,0.,1.)-.5)*f+.5+o;vec3 k=texture2D(s,u).rgb;gl_FragColor=vec4(k*(1.+n.x*1.7+n.y*.8),1.);}`
export async function cloth(box) {
  if (calm || !box) return
  const c = box.querySelector('canvas'), im = box.querySelector('img'), g = c.getContext('webgl', { antialias: false, powerPreference: 'low-power' }); if (!g) return
  im.loading = 'eager'; await im.decode(); if (!box.isConnected) return
  const P = g.createProgram(); for (const [k, x] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(k); g.shaderSource(h, x); g.compileShader(h); g.attachShader(P, h) }
  g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return; g.useProgram(P)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(P, 'p'), 2, g.FLOAT, false, 0, 0)
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im)
  for (const [k, x] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, x)
  const U = n => g.getUniformLocation(P, n), M = [.5, .5], W = [.5, .5]; let A = 0, B = 0, on = false, id = 0
  const size = () => { const d = Math.min(devicePixelRatio, 1.5), w = c.width = Math.round(box.clientWidth * d), h = c.height = Math.round(box.clientHeight * d); g.viewport(0, 0, w, h); const a = w / h, b = im.naturalWidth / im.naturalHeight, z = .94; const f = a > b ? [z, b / a * z] : [a / b * z, z]; g.uniform2f(U('f'), ...f); g.uniform2f(U('o'), 0, a > b ? (1 - f[1]) * .12 : 0); g.uniform2f(U('r'), w, h) }
  size(); new ResizeObserver(size).observe(box)
  box.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); W[0] = (e.clientX - b.left) / b.width; W[1] = 1 - (e.clientY - b.top) / b.height; B = 1 }); box.addEventListener('pointerleave', () => B = 0)
  const tick = n => { if (!on || !box.isConnected) return; M[0] += (W[0] - M[0]) * .06; M[1] += (W[1] - M[1]) * .06; A += (B - A) * .03; g.uniform1f(U('t'), n / 1000); g.uniform2f(U('m'), ...M); g.uniform1f(U('a'), A); g.drawArrays(g.TRIANGLES, 0, 3); box.classList.add('live'); id = requestAnimationFrame(tick) }
  new IntersectionObserver(([e]) => { cancelAnimationFrame(id); on = e.isIntersecting; if (on) id = requestAnimationFrame(tick) }).observe(box)
}
