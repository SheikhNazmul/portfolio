/* Latent-space backdrop: one point cloud that morphs as you scroll.
   State 0 = neural network (hero), 1 = embedding swirl (middle), 2 = globe with Dhaka lit (contact).
   Plain WebGL, no dependencies. */
(() => {
  const canvas = document.getElementById("latent");
  if (!canvas) return;
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) { canvas.remove(); return; }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = innerWidth < 720 ? 1700 : 2600;
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };

  /* ---- state 0: neural network ---- */
  const layers = [3, 6, 8, 6, 3];
  const neurons = [];
  layers.forEach((n, li) => {
    const x = -1.7 + (3.4 * li) / (layers.length - 1);
    const r = 0.28 + n * 0.1;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + li * 0.4;
      neurons.push({ li, p: [x, Math.sin(a) * r, Math.cos(a) * r] });
    }
  });
  const edges = [];
  neurons.forEach(a => neurons.forEach(b => { if (b.li === a.li + 1) edges.push([a.p, b.p]); }));

  /* ---- buffers ---- */
  const A0 = new Float32Array(N * 3), A1 = new Float32Array(N * 3), A2 = new Float32Array(N * 3), INFO = new Float32Array(N * 2);
  const DHAKA = { lat: 23.8 * Math.PI / 180, lon: 90.4 * Math.PI / 180 };
  const G = 1.3, golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const accent = i < 14 ? 1 : 0;
    // network: 55% clustered on neurons, rest scattered along connections
    let p;
    if (i % 20 < 11) {
      const n = neurons[i % neurons.length].p;
      p = [n[0] + gauss() * 0.05, n[1] + gauss() * 0.05, n[2] + gauss() * 0.05];
    } else {
      const e = edges[Math.floor(rnd() * edges.length)], t = rnd();
      p = [0, 1, 2].map(k => e[0][k] + (e[1][k] - e[0][k]) * t + gauss() * 0.012);
    }
    A0.set(p, i * 3);

    // swirl: three-armed spiral, like a 2D embedding projection
    const r = 0.25 + 2.3 * Math.sqrt(rnd());
    const ang = r * 2.1 + (i % 3) * 2.094 + gauss() * 0.22;
    A1.set([Math.cos(ang) * r, gauss() * 0.09 * (2.6 - r), Math.sin(ang) * r], i * 3);

    // globe: fibonacci sphere; accent points cluster on Dhaka
    let lat, lon;
    if (accent) { lat = DHAKA.lat + gauss() * 0.02; lon = DHAKA.lon + gauss() * 0.02; }
    else { const y = 1 - (2 * (i + 0.5)) / N; lat = Math.asin(y); lon = i * golden; }
    A2.set([Math.cos(lat) * Math.sin(lon) * G, Math.sin(lat) * G, Math.cos(lat) * Math.cos(lon) * G], i * 3);

    INFO.set([rnd(), accent ? 1 : (rnd() < 0.08 ? 0.5 : 0)], i * 2);
  }
  const LINES = new Float32Array(edges.length * 6);
  edges.forEach((e, i) => { LINES.set(e[0], i * 6); LINES.set(e[1], i * 6 + 3); });

  /* ---- shaders ---- */
  const common = `
    uniform mat3 uRot; uniform float uScale, uAspect; uniform vec2 uOff;
    vec4 project(vec3 p, out float depth){
      p = uRot * (p * uScale);
      depth = clamp((p.z + 1.8) / 3.6, 0.0, 1.0);
      float w = 4.6 - p.z;
      return vec4(p.x * 2.5 / uAspect / w + uOff.x, p.y * 2.5 / w + uOff.y, 0.0, 1.0);
    }`;
  const ptVS = `
    attribute vec3 a0, a1, a2; attribute vec2 aInfo;
    uniform vec3 uW; uniform float uTime, uPx, uBright;
    varying vec3 vCol; varying float vA;
    ${common}
    void main(){
      vec3 p = a0 * uW.x + a1 * uW.y + a2 * uW.z;
      float s = aInfo.x * 60.0;
      p += 0.025 * vec3(sin(uTime * 0.7 + s), cos(uTime * 0.6 + s * 1.3), sin(uTime * 0.5 + s * 0.7));
      float depth; gl_Position = project(p, depth);
      float tw = 0.7 + 0.3 * sin(uTime * 1.8 + s * 2.0);
      float hot = aInfo.y;
      float dhaka = step(0.9, hot) * uW.z;
      gl_PointSize = uPx * (1.3 + 2.4 * depth) * (1.0 + hot * 0.8 + dhaka * (1.2 + 0.6 * sin(uTime * 3.0)));
      vCol = mix(mix(vec3(0.36, 0.95, 0.69), vec3(0.50, 0.84, 1.0), aInfo.x), vec3(1.0, 0.71, 0.28), clamp(hot * 1.4, 0.0, 1.0));
      vA = (0.28 + 0.72 * depth) * tw * uBright;
    }`;
  const ptFS = `
    precision mediump float; varying vec3 vCol; varying float vA;
    void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a = a * a * 1.6; gl_FragColor = vec4(vCol, a * vA); }`;
  const lnVS = `
    attribute vec3 aP; ${common}
    varying float vD;
    void main(){ float depth; gl_Position = project(aP, depth); vD = depth; }`;
  const lnFS = `
    precision mediump float; uniform float uLineA; varying float vD;
    void main(){ gl_FragColor = vec4(0.45, 0.92, 0.75, uLineA * (0.25 + 0.75 * vD)); }`;

  function program(vs, fs) {
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => {
      const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(pr, sh);
    });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    return pr;
  }
  let pts, lns;
  try { pts = program(ptVS, ptFS); lns = program(lnVS, lnFS); }
  catch (err) { console.warn("3D scene disabled:", err); canvas.remove(); return; }

  const buf = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const bufs = { a0: buf(A0), a1: buf(A1), a2: buf(A2), aInfo: buf(INFO), aP: buf(LINES) };
  const U = (pr, n) => gl.getUniformLocation(pr, n);
  const attr = (pr, name, size) => { const l = gl.getAttribLocation(pr, name); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[name]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); return l; };

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

  /* ---- layout per state ---- */
  const layout = () => innerWidth < 720
    ? [{ off: [0, 0.42], scale: 0.4, bright: 1 }, { off: [0, 0], scale: 0.8, bright: 0.3 }, { off: [0, 0.5], scale: 0.5, bright: 0.95 }]
    : innerWidth < 1100
      ? [{ off: [0.38, 0.05], scale: 0.8, bright: 1 }, { off: [0, 0], scale: 1.2, bright: 0.34 }, { off: [0.42, 0], scale: 0.85, bright: 1 }]
      : [{ off: [0.47, 0.04], scale: 0.88, bright: 1 }, { off: [0, 0], scale: 1.3, bright: 0.34 }, { off: [0.46, 0], scale: 1.0, bright: 1 }];
  let L = layout(), dpr = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    L = layout();
    if (reduced) draw();
  }

  /* ---- scroll -> morph value (0..2) ---- */
  const hero = document.querySelector(".hero"), contact = document.querySelector(".contact");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function target() {
    const y = scrollY, h = innerHeight;
    const toMid = clamp(y / (hero.offsetHeight * 0.8), 0, 1);
    const cTop = contact.offsetTop;
    const toGlobe = clamp((y - (cTop - h)) / (h * 0.75), 0, 1);
    return toMid + toGlobe;
  }
  let s = target(), t0 = performance.now(), mouse = [0, 0], m = [0, 0];
  addEventListener("pointermove", e => { mouse = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]; }, { passive: true });

  const lerp = (a, b, k) => a + (b - a) * k;
  function rot(ry, rx) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    // R = Rx * Ry  (column-major for GLSL)
    return new Float32Array([cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
  }

  function draw(now = performance.now()) {
    const time = reduced ? 0 : (now - t0) / 1000;
    s = reduced ? target() : lerp(s, target(), 0.06);
    m = [lerp(m[0], mouse[0], 0.05), lerp(m[1], mouse[1], 0.05)];
    const w0 = clamp(1 - s, 0, 1), w2 = clamp(s - 1, 0, 1), w1 = 1 - w0 - w2;
    const W = [w0, w1, w2];
    const mix = k => W.reduce((acc, w, i) => acc + w * (k(L[i])), 0);
    const off = [mix(l => l.off[0]), mix(l => l.off[1])];
    const scale = mix(l => l.scale), bright = mix(l => l.bright);

    const spin = time * 0.12 + m[0] * 0.5;
    const globeY = -DHAKA.lon + Math.sin(time * 0.25) * 0.3 + m[0] * 0.4;
    const ry = lerp(spin + (w1 * 0.6), globeY, w2);
    const rx = lerp(0.18 + m[1] * 0.3 + w1 * 0.55, DHAKA.lat * 0.9 + m[1] * 0.2, w2);
    const R = rot(ry, rx);
    const aspect = canvas.width / canvas.height;

    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);

    if (w0 > 0.01) {
      gl.useProgram(lns);
      gl.uniformMatrix3fv(U(lns, "uRot"), false, R);
      gl.uniform1f(U(lns, "uScale"), scale); gl.uniform1f(U(lns, "uAspect"), aspect);
      gl.uniform2fv(U(lns, "uOff"), off); gl.uniform1f(U(lns, "uLineA"), 0.7 * w0 * w0 * bright);
      attr(lns, "aP", 3);
      gl.drawArrays(gl.LINES, 0, LINES.length / 3);
    }

    gl.useProgram(pts);
    gl.uniformMatrix3fv(U(pts, "uRot"), false, R);
    gl.uniform1f(U(pts, "uScale"), scale); gl.uniform1f(U(pts, "uAspect"), aspect);
    gl.uniform2fv(U(pts, "uOff"), off);
    gl.uniform3fv(U(pts, "uW"), W); gl.uniform1f(U(pts, "uTime"), time);
    gl.uniform1f(U(pts, "uPx"), dpr * (innerWidth < 720 ? 2.2 : 2.8));
    gl.uniform1f(U(pts, "uBright"), bright);
    attr(pts, "a0", 3); attr(pts, "a1", 3); attr(pts, "a2", 3); attr(pts, "aInfo", 2);
    gl.drawArrays(gl.POINTS, 0, N);
  }

  addEventListener("resize", resize);
  resize();
  if (reduced) { addEventListener("scroll", () => draw(), { passive: true }); draw(); }
  else { const loop = now => { draw(now); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
})();
