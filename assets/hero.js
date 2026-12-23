/* Home opening: the five products as a field of dots. One fixed grid; every dot is as large as the picture is bright there, so a product stands free, without a frame.
   Nothing flies: the dots only grow and shrink into the next product. Under the pointer they close up and show the real product. */
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 r;
uniform sampler2D IA, IB; uniform vec2 R; uniform vec4 ra, rb; uniform vec3 toA, toB; uniform float T, t, d, fa, now, lodA, lodB, reach; uniform vec3 P[10]; uniform vec2 par; uniform vec4 G[3]; uniform vec4 GC[3];
out vec4 vq; out vec2 vk; flat out float vm;
float lum(sampler2D I, vec2 q, float lod, vec3 k){ if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return 0.; vec4 s = textureLod(I,q,lod); float l = dot(s.rgb,vec3(.299,.587,.114))/max(s.a,.02); return pow(clamp((l-k.x)*k.y,0.,1.),k.z)*smoothstep(.25,.7,s.a); }
void main(){
  vec2 q = (a.xy+.5)*t, ua = (q-ra.xy)/ra.zw, ub = (q-rb.xy)/rb.zw; float nx = q.x/R.x, ny = q.y/R.y;
  float w = clamp(T*1.75 - clamp((nx-.35)/.65,0.,1.)*.55 - ny*.1 - r.x*.1,0.,1.); w = w*w*(3.-2.*w);
  float L = mix(fa > .5 ? 0. : lum(IA,ua,lodA,toA), lum(IB,ub,lodB,toB), w), body = max(L, w > .5 ? textureLod(IB,clamp(ub,0.,1.),lodB).a*step(abs(ub.x-.5),.5)*step(abs(ub.y-.5),.5) : 0.);
  float band = (nx+ny*.35-.35) - (fract(now*.00011)*1.9-.3); L += L*exp(-band*band*90.)*.5;
  for(int i=0;i<3;i++){ float l = max(0.,1.-length((ub-G[i].xy)/G[i].zw)); L += GC[i].a*l*.75*w*step(.02,body); }
  float k = 0.; for(int i=0;i<10;i++) k = max(k, P[i].z*smoothstep(reach,reach*.72,length(q+par-P[i].xy)+(r.x-.5)*t*2.)); k *= step(.02,body)*w;
  float s0 = floor((t-1.5*d)*sqrt(clamp(L,0.,1.))+.5); if(s0 < 1.6*d) s0 = 0.;
  float sz = k > .97 ? t : mix(s0, t, k);
  q += par; if(k <= .97) q = floor(q-sz*.5)+sz*.5;
  gl_Position = vec4(q/R*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); gl_PointSize = sz; vm = 1.; vk = vec2(1.-k, sz/t); vq = vec4(ua, ub);
}`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D IB; uniform vec4 rb; uniform float t; uniform vec4 G[3]; uniform vec4 GC[3];
in vec4 vq; in vec2 vk; flat in float vm; out vec4 o;
void main(){
  if(vk.y <= 0.) discard; vec2 g = vq.zw + (gl_PointCoord-.5)*vk.y*t/rb.zw; vec4 c = texture(IB, g); float hi = smoothstep(.38,.85,max(c.r,max(c.g,c.b)));
  for(int i=0;i<3;i++){ float l = max(0.,1.-length((g-G[i].xy)/G[i].zw)); c.rgb += GC[i].rgb*GC[i].a*(l*l*.55 + l*hi*.8)*c.a; }
  o = mix(c, vec4(vec3(.886),1.), smoothstep(.0,.5,vk.x));
}`;

class Dots {
  /* items: { src, box(W, H) → [x, y, w, h] in CSS pixels, glow } */
  constructor(cv, items, bg = [10 / 255, 10 / 255, 11 / 255]) {
    this.cv = cv; this.items = items; this.bg = bg; this.cur = -1; this.next = 0; this.T = 0; this.on = false; this.trail = Array.from({ length: 10 }, () => [-9999, -9999, 0]); this.px = this.py = 0; this.tx = this.ty = 0; this.m = null;
    const g = this.g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) { this.c = cv.getContext('2d'); return; }
    const sh = (k, s) => { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
    const p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    this.u = new Proxy({}, { get: (o, k) => o[k] || (o[k] = g.getUniformLocation(p, k)) });
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); for (const i of [0, 1, 2]) g.enableVertexAttribArray(i);
    
  }
  async load(i) {
    const it = this.items[i]; if (it.wait) return it.wait;
    return it.wait = loadImg(it.src).then(im => { if (!im) return false; it.img = im; it.w = im.naturalWidth; it.h = im.naturalHeight; if (it.face) { it.cv = document.createElement('canvas'); it.cv.width = it.w; it.cv.height = it.h; it.cx = it.cv.getContext('2d'); it.face(it.cx, im, it); } this.upload(it); this.place(it); return true; });
  }
  upload(it) { const g = this.g; if (!g) return; const fresh = !it.tex; if (fresh) it.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, it.tex); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); if (fresh) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, it.cv || it.img); else g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, it.cv || it.img); g.generateMipmap(g.TEXTURE_2D); if (fresh) { g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); } }
  resize() {
    const r = this.cv.getBoundingClientRect(), d = this.d = DPR(), W = Math.round(r.width * d), H = Math.round(r.height * d); if (!W || !H) return; if (W === this.W && H === this.H) return;
    this.W = this.cv.width = W; this.H = this.cv.height = H; this.t = Math.round((r.width < 900 ? 5 : clamp(r.width / 230, 6, 10)) * d); this.N = 0;
    if (this.g) this.g.viewport(0, 0, W, H); this.items.forEach(it => this.place(it)); this.buffers();
  }
  /* where this product stands, in pixels of the canvas */
  place(it) { if (!this.W || !it.img) return; const d = this.d, b = it.box(this.W / d, this.H / d).map(v => v * d), k = Math.min(b[2] / it.w, b[3] / it.h), w = it.w * k, h = it.h * k; it.rect = [Math.round(b[0] + (b[2] - w) / 2), Math.round(b[1] + b[3] - h), w, h]; }
  /* one fixed grid of dots over the part of the screen where the products stand */
  buffers() { const g = this.g; if (!g || !this.W) return; const t = this.t, x0 = this.W / this.d < 900 ? 0 : Math.floor(this.W * .36 / t), c1 = Math.ceil(this.W / t), r1 = Math.ceil(this.H * .92 / t), F = []; if (this.N === (c1 - x0) * r1) return; for (let y = 0; y < r1; y++) for (let x = x0; x < c1; x++) F.push(x, y, 0, 0); this.N = F.length / 4; const put = f => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, f, g.STATIC_DRAW); return { buf: b }; }; this.fld = put(new Float32Array(F)); this.rnd = put(new Float32Array(F.length).map(Math.random)); }
  pointer(x, y) { this.m = x === null ? null : [x * this.d, y * this.d]; }
  lights(B, now) { const g = this.g, u = this.u, a = new Float32Array(12), c = new Float32Array(12); (B.glow || []).forEach((l, i) => { a.set(l.at, i * 4); c.set(l.col, i * 4); c[i * 4 + 3] = l.on(Math.max(0, now - (B.t0 || now))); }); g.uniform4fv(u['G[0]'], a); g.uniform4fv(u['GC[0]'], c); }
  follow() {
    /* the trail follows the pointer and fades by itself */
    const P = this.trail; for (let i = P.length - 1; i > 0; i--) { P[i][0] += (P[i - 1][0] - P[i][0]) * .34; P[i][1] += (P[i - 1][1] - P[i][1]) * .34; P[i][2] = (P[i][2] + (P[i - 1][2] - P[i][2]) * .3) * .985; }
    const h = P[0]; const m = this.m || this.auto; if (m) { if (h[0] < -9000) P.forEach(q => { q[0] = m[0]; q[1] = m[1]; }); else { if (h[2] < .04) P.forEach(q => { q[0] = m[0]; q[1] = m[1]; }); h[0] += (m[0] - h[0]) * .35; h[1] += (m[1] - h[1]) * .35; } h[2] += (1.03 - h[2]) * .14; } else h[2] *= .9;
    this.px += (this.tx - this.px) * .06; this.py += (this.ty - this.py) * .06;
  }
  frame(now) {
    if (!this.W) this.resize(); const B = this.items[this.next]; if (!this.W || !B || !B.rect) return false; this.follow();
    if (this.c) { const c = this.c, [x, y, w, k] = B.rect; c.fillStyle = '#0A0A0B'; c.fillRect(0, 0, this.W, this.H); c.imageSmoothingQuality = 'high'; c.globalAlpha = 1; c.drawImage(B.cv || B.img, x, y, w, k); c.globalAlpha = 1; return true; }
    const A = this.cur < 0 ? null : this.items[this.cur], g = this.g, u = this.u, lod = o => o.crisp ? 0 : Math.max(0, Math.log2(o.w / o.rect[2] * this.t) - .4); if (!this.fld) this.buffers();
    [this.fld, this.fld, this.rnd].forEach((o, i) => { g.bindBuffer(g.ARRAY_BUFFER, o.buf); g.vertexAttribPointer(i, 4, g.FLOAT, false, 0, 0); });
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, (A || B).tex); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, B.tex); g.activeTexture(g.TEXTURE0);
    g.uniform1i(u.IA, 0); g.uniform1i(u.IB, 1); g.uniform2f(u.R, this.W, this.H); g.uniform4fv(u.ra, (A || B).rect); g.uniform4fv(u.rb, B.rect); g.uniform3fv(u.toA, (A || B).tone); g.uniform3fv(u.toB, B.tone); g.uniform1f(u.T, this.T); g.uniform1f(u.t, this.t); g.uniform1f(u.d, this.d); g.uniform1f(u.fa, A ? 0 : 1); g.uniform1f(u.now, now); g.uniform1f(u.reach, Math.min(178, this.W / this.d * .24) * this.d); g.uniform1f(u.lodA, lod(A || B)); g.uniform1f(u.lodB, lod(B));
    g.uniform3fv(u['P[0]'], this.trail.flat()); g.uniform2f(u.par, this.px * this.d, this.py * this.d); this.lights(B, now); g.clearColor(...this.bg, 1); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.POINTS, 0, this.N); return true;
  }
}
