/* FPGL: a real-time 3D renderer for the first-person lobby (WebGL2, no libraries).
   Walls, floors and ceilings are true geometry with mip-mapped, anisotropic textures; light comes from a smooth lightmap plus
   per-pixel bump relief and specular; polished floors reflect the room; the frame is antialiased, blooms and is colour graded.
   FPGL.create(canvas, cfg) returns null when WebGL2 is not available, and the lobby then falls back to its software renderer. */
(function (root) {
  'use strict';
  var FLOATS = 14;

  function ctx(canvas) { if (canvas.__gl2 !== undefined) { return canvas.__gl2; } var g = null; try { g = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); } catch (e) { g = null; } canvas.__gl2 = g; return g; }

  function create(canvas, cfg) {
    var gl = ctx(canvas); if (!gl) { return null; }
    var MW = cfg.MW, MH = cfg.MH, TS = cfg.TS, WH = cfg.WH, PL = cfg.PL, LOWH = .46, map = cfg.map, LOWT = cfg.LOWT;
    var aniso = gl.getExtension('EXT_texture_filter_anisotropic');

    /* ---------- shaders ---------- */
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').slice(0, 3).join('|')); } return s; }
    function prog(vs, fs) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { throw new Error(gl.getProgramInfoLog(p)); } var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var inf = gl.getActiveUniform(p, i); u[inf.name.replace('[0]', '')] = gl.getUniformLocation(p, inf.name); } return { p: p, u: u }; }

    var LIGHT_GLSL = [
      'uniform sampler2D uLM; uniform vec2 uLMs;',
      'vec3 lmAt(vec2 xz){ vec4 t = texture(uLM, xz * uLMs); return t.rgb * 1.5; }',
      'float lmSp(vec2 xz){ return texture(uLM, xz * uLMs).a * .5; }'
    ].join('\n');

    var WORLD_VS = '#version 300 es\nprecision highp float;\n' +
      'layout(location=0) in vec3 aPos; layout(location=1) in vec3 aN; layout(location=2) in vec2 aUV; layout(location=3) in float aLayer; layout(location=4) in vec3 aCol; layout(location=5) in vec2 aMat;\n' +
      'uniform mat4 uVP; uniform float uMir;\n' +
      'out vec3 vP; out vec3 vN; out vec2 vUV; flat out float vLayer; out vec3 vCol; out vec2 vMat;\n' +
      'void main(){ vec3 p = aPos; if (uMir > .5) { p.y = -p.y; } vP = aPos; vN = aN; vUV = aUV; vLayer = aLayer; vCol = aCol; vMat = aMat; gl_Position = uVP * vec4(p, 1.); }';

    var WORLD_FS = '#version 300 es\nprecision highp float; precision highp sampler2DArray;\n' +
      'in vec3 vP; in vec3 vN; in vec2 vUV; flat in float vLayer; in vec3 vCol; in vec2 vMat;\n' +
      'uniform sampler2DArray uTex; uniform sampler2D uRefl; uniform vec3 uEye; uniform float uMir, uTime; uniform vec2 uRes;\n' + LIGHT_GLSL + '\n' +
      'out vec4 o;\n' +
      'vec3 perturb(vec3 sp, vec3 N, float dHx, float dHy){ vec3 dpx = dFdx(sp), dpy = dFdy(sp); vec3 R1 = cross(dpy, N), R2 = cross(N, dpx); float det = dot(dpx, R1); vec3 g = sign(det) * (dHx * R1 + dHy * R2); return normalize(abs(det) * N - g); }\n' +
      'void main(){\n' +
      '  vec4 tx = vLayer >= 0. ? texture(uTex, vec3(vUV, vLayer)) : vec4(vCol, 1.);\n' +
      '  vec3 alb = tx.rgb; float h = dot(alb, vec3(.3, .59, .11)); float gloss = vMat.x, emis = vMat.y;\n' +
      '  vec3 N0 = normalize(vN); vec3 N = N0;\n' +
      '  if (vLayer >= 0.) { float bs = .016; N = perturb(vP, N0, dFdx(h) * bs, dFdy(h) * bs); }\n' +
      '  vec3 V = normalize(uEye - vP); float dist = length(uEye - vP);\n' +
      '  vec2 q = vP.xz + N0.xz * .14;\n' +
      '  vec3 l = lmAt(q); float lum = dot(l, vec3(.3, .59, .11));\n' +
      '  float e = .45; vec3 lx1 = lmAt(q + vec2(e, 0.)), lx0 = lmAt(q - vec2(e, 0.)), lz1 = lmAt(q + vec2(0., e)), lz0 = lmAt(q - vec2(0., e));\n' +
      '  float gx = dot(lx1 - lx0, vec3(.3, .59, .11)), gz = dot(lz1 - lz0, vec3(.3, .59, .11));\n' +
      '  vec3 L = normalize(vec3(gx * 2.2, .55, gz * 2.2));\n' +
      '  float ndl = dot(N, L) * .5 + .5; float diff = mix(.78, 1.12, ndl);\n' +
      '  vec3 col = alb * l * diff * 1.05;\n' +
      '  vec3 Hh = normalize(L + V); float sp = pow(max(dot(N, Hh), 0.), 22.) * gloss;\n' +
      '  col += l * sp * 1.1 + vec3(1., .93, .8) * lmSp(q) * (.45 + gloss) * .9;\n' +
      '  col += alb * emis * 1.6;\n' +
      '  if (uMir < .5 && N0.y > .5 && gloss > .02) {\n' +
      '    vec2 ruv = gl_FragCoord.xy / uRes + N.xz * .012; float lod = (1. - gloss) * 2.6;\n' +
      '    vec3 rc = textureLod(uRefl, ruv, lod).rgb; float fr = .06 + .94 * pow(1. - max(dot(N0, V), 0.), 4.);\n' +
      '    float k = clamp(gloss * (.38 + fr * .9), 0., .92); col = col * (1. - k * .55) + rc * k;\n' +
      '  }\n' +
      '  col *= clamp(1.06 - dist * .034, .34, 1.);\n' +
      '  o = vec4(col, 1.);\n' +
      '}';

    var SPR_VS = '#version 300 es\nprecision highp float;\n' +
      'layout(location=0) in vec3 aPos; layout(location=1) in vec2 aUV; layout(location=2) in vec3 aC;\n' +
      'uniform mat4 uVP; uniform float uMir; out vec2 vUV; out vec3 vP; out vec3 vC;\n' +
      'void main(){ vec3 p = aPos; if (uMir > .5) { p.y = -p.y; } vUV = aUV; vP = aPos; vC = aC; gl_Position = uVP * vec4(p, 1.); }';
    var SPR_FS = '#version 300 es\nprecision highp float;\n' +
      'in vec2 vUV; in vec3 vP; in vec3 vC; uniform sampler2D uSpr; uniform vec3 uEye; uniform float uMode, uTime;\n' + LIGHT_GLSL + '\n' +
      'out vec4 o;\n' +
      'void main(){\n' +
      '  if (uMode > .5) { float d = length(vUV - .5) * 2.; float a = (1. - smoothstep(.15, 1., d)) * .5; o = vec4(0., 0., 0., a); return; }\n' +
      '  vec4 t = texture(uSpr, vUV); if (t.a < .28) { discard; }\n' +
      '  vec3 alb = t.rgb / max(t.a, .001); vec3 l = lmAt(vC.xz) * 1.12 + vec3(.04, .045, .06);\n' +
      '  float rim = pow(1. - abs(vUV.x - .5) * 2., .5);\n' +
      '  vec3 col = alb * l * (.9 + .15 * rim) + l * lmSp(vC.xz) * .5;\n' +
      '  float dist = length(uEye - vP); col *= clamp(1.06 - dist * .034, .34, 1.);\n' +
      '  o = vec4(col, smoothstep(.28, .55, t.a));\n' +
      '}';

    var QUAD_VS = '#version 300 es\nprecision highp float;\nlayout(location=0) in vec2 aP; out vec2 vUV;\nvoid main(){ vUV = aP * .5 + .5; gl_Position = vec4(aP, 0., 1.); }';
    var BRIGHT_FS = '#version 300 es\nprecision highp float; in vec2 vUV; uniform sampler2D uSrc; out vec4 o;\n' +
      'void main(){ vec3 c = texture(uSrc, vUV).rgb; float l = dot(c, vec3(.3, .59, .11)); float k = smoothstep(.62, 1.05, l); o = vec4(c * k, 1.); }';
    var BLUR_FS = '#version 300 es\nprecision highp float; in vec2 vUV; uniform sampler2D uSrc; uniform vec2 uDir; out vec4 o;\n' +
      'void main(){ vec3 s = texture(uSrc, vUV).rgb * .227027; s += (texture(uSrc, vUV + uDir * 1.3846).rgb + texture(uSrc, vUV - uDir * 1.3846).rgb) * .3162; s += (texture(uSrc, vUV + uDir * 3.2308).rgb + texture(uSrc, vUV - uDir * 3.2308).rgb) * .0703; o = vec4(s, 1.); }';
    var COMP_FS = '#version 300 es\nprecision highp float; in vec2 vUV; uniform sampler2D uScene, uB1, uB2; uniform float uTime; uniform vec2 uRes; out vec4 o;\n' +
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' +
      'void main(){\n' +
      '  vec2 d = vUV - .5; float r2 = dot(d, d);\n' +
      '  vec2 ca = d * r2 * .012;\n' +
      '  vec3 c = vec3(texture(uScene, vUV + ca).r, texture(uScene, vUV).g, texture(uScene, vUV - ca).b);\n' +
      '  vec3 b = texture(uB1, vUV).rgb * .55 + texture(uB2, vUV).rgb * .75;\n' +
      '  c += b * .62;\n' +
      '  float lum = dot(c, vec3(.3, .59, .11));\n' +
      '  c = mix(vec3(lum), c, 1.1);\n' +
      '  c = mix(c * vec3(1.0, .98, 1.05), c * vec3(1.06, 1.0, .92), smoothstep(.25, .9, lum));\n' +
      '  c = c / (1. + max(c - .85, 0.) * .55);\n' +
      '  c *= 1. - smoothstep(.18, .62, r2) * .55;\n' +
      '  c += (hash(vUV * uRes + uTime) - .5) * .022;\n' +
      '  o = vec4(pow(max(c, 0.), vec3(.96)), 1.);\n' +
      '}';

    var PW = prog(WORLD_VS, WORLD_FS), PS = prog(SPR_VS, SPR_FS), PB = prog(QUAD_VS, BRIGHT_FS), PBL = prog(QUAD_VS, BLUR_FS), PC = prog(QUAD_VS, COMP_FS);

    /* ---------- textures ---------- */
    var NL = 64, texArr = gl.createTexture(), texRef = {};
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(TS)) + 1, gl.RGBA8, TS, TS, NL);
    function upLayer(id) { var a = cfg.T[id]; if (!a) { return; } gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, id, TS, TS, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(a.buffer, a.byteOffset, a.length * 4)); texRef[id] = a; }
    Object.keys(cfg.T).forEach(function (k) { if (+k < NL) { upLayer(+k); } });
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
    if (aniso) { gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
    function syncTex() { var dirty = false; for (var k in texRef) { if (cfg.T[k] !== texRef[k]) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr); upLayer(+k); dirty = true; } } if (dirty) { gl.generateMipmap(gl.TEXTURE_2D_ARRAY); } }

    /* lightmap */
    var lmTex = gl.createTexture(), LM = cfg.LM;
    function setLM() {
      var n = LM.w * LM.h, d = new Uint8Array(n * 4);
      for (var i = 0; i < n; i++) { d[i * 4] = Math.min(255, LM.r[i] / 1.5 * 255) | 0; d[i * 4 + 1] = Math.min(255, LM.g[i] / 1.5 * 255) | 0; d[i * 4 + 2] = Math.min(255, LM.b[i] / 1.5 * 255) | 0; d[i * 4 + 3] = Math.min(255, LM.s[i] / .5 * 255) | 0; }
      gl.bindTexture(gl.TEXTURE_2D, lmTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LM.w, LM.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    setLM();

    /* ---------- static geometry ---------- */
    var V = [];
    function vtx(x, y, z, nx, ny, nz, u, v, layer, c, gloss, emis) { V.push(x, y, z, nx, ny, nz, u, v, layer, c[0], c[1], c[2], gloss, emis); }
    var NOC = [0, 0, 0];
    function quad(p0, p1, p2, p3, n, uv0, uv1, uv2, uv3, layer, col, gloss, emis) {
      col = col || NOC; vtx(p0[0], p0[1], p0[2], n[0], n[1], n[2], uv0[0], uv0[1], layer, col, gloss, emis); vtx(p1[0], p1[1], p1[2], n[0], n[1], n[2], uv1[0], uv1[1], layer, col, gloss, emis); vtx(p2[0], p2[1], p2[2], n[0], n[1], n[2], uv2[0], uv2[1], layer, col, gloss, emis);
      vtx(p0[0], p0[1], p0[2], n[0], n[1], n[2], uv0[0], uv0[1], layer, col, gloss, emis); vtx(p2[0], p2[1], p2[2], n[0], n[1], n[2], uv2[0], uv2[1], layer, col, gloss, emis); vtx(p3[0], p3[1], p3[2], n[0], n[1], n[2], uv3[0], uv3[1], layer, col, gloss, emis);
    }
    function cell(x, y) { return (x < 0 || y < 0 || x >= MW || y >= MH) ? -1 : map[y][x]; }
    var NOBASE = { 35: 1, 5: 1, 6: 1, 7: 1, 34: 1, 42: 1, 41: 1, 37: 1, 8: 1, 3: 1 };
    var UPV0 = .06, UPV1 = .56;
    function wallFace(cx, cy, dx, dy, id) {
      /* centre of the face and the u direction (the viewer's right) */
      var fx = cx + .5 + dx * .5, fz = cy + .5 + dy * .5, rx = dy, rz = -dx;
      var ax = fx - rx * .5, az = fz - rz * .5, bx = fx + rx * .5, bz = fz + rz * .5, n = [dx, 0, dy], G = .1;
      function band(h0, h1, v0, v1, layer, col, gl_, em) { quad([ax, h0, az], [bx, h0, bz], [bx, h1, bz], [ax, h1, az], n, [0, v0], [1, v0], [1, v1], [0, v1], layer, col, gl_, em); }
      if (id === 3) { band(0, WH, 1, 1 - WH / WH, id, null, .2, 0); V.length -= 0; return; }
      band(0, 1, 1, 0, id, null, .12, 0);
      band(1, WH - (WH - 1) * .1, UPV1 / 1, UPV0, 1, null, .08, 0);
      var hq = 1 + (WH - 1) * .9;
      band(hq, 1 + (WH - 1) * .94, 0, 1, -1, [.1, .1, .14], .1, 0);
      band(1 + (WH - 1) * .94, WH, 0, 1, -1, [.79, .64, .29], .55, 0);
      if (!NOBASE[id]) {
        /* a dark mahogany skirting board standing proud of the wall */
        var o = .012; quad([ax + dx * o, 0, az + dy * o], [bx + dx * o, 0, bz + dy * o], [bx + dx * o, .1, bz + dy * o], [ax + dx * o, .1, az + dy * o], n, [0, 0], [1, 0], [1, 1], [0, 1], -1, [.17, .09, .05], .45, 0);
        quad([ax + dx * o, .1, az + dy * o], [bx + dx * o, .1, bz + dy * o], [bx + dx * o, .112, bz + dy * o], [ax + dx * o, .112, az + dy * o], n, [0, 0], [1, 0], [1, 1], [0, 1], -1, [.72, .56, .24], .6, 0);
      }
    }
    function lowFace(cx, cy, dx, dy, id) {
      var fx = cx + .5 + dx * .5, fz = cy + .5 + dy * .5, rx = dy, rz = -dx, ax = fx - rx * .5, az = fz - rz * .5, bx = fx + rx * .5, bz = fz + rz * .5;
      quad([ax, 0, az], [bx, 0, bz], [bx, LOWH, bz], [ax, LOWH, az], [dx, 0, dy], [0, 1], [1, 1], [1, 0], [0, 0], id, null, .3, 0);
    }
    var floorGloss = cfg.gloss || {};
    for (var cy = 0; cy < MH; cy++) {
      for (var cx = 0; cx < MW; cx++) {
        var id = map[cy][cx];
        if (id === 0 || LOWT[id]) {
          var fl = cfg.floorId(cx, cy), gls = floorGloss[fl] != null ? floorGloss[fl] : .1;
          quad([cx, 0, cy], [cx + 1, 0, cy], [cx + 1, 0, cy + 1], [cx, 0, cy + 1], [0, 1, 0], [0, 0], [1, 0], [1, 1], [0, 1], fl, null, gls, 0);
          var flip = ((cx + cy) & 1) === 0;
          quad([cx, WH, cy], [cx + 1, WH, cy], [cx + 1, WH, cy + 1], [cx, WH, cy + 1], [0, -1, 0], [0, flip ? 1 : 0], [1, flip ? 1 : 0], [1, flip ? 0 : 1], [0, flip ? 0 : 1], 14, null, .15, 0);
          if (cfg.lampCell(cx, cy)) { quad([cx + .3, WH - .012, cy + .3], [cx + .7, WH - .012, cy + .3], [cx + .7, WH - .012, cy + .7], [cx + .3, WH - .012, cy + .7], [0, -1, 0], [0, 0], [1, 0], [1, 1], [0, 1], -1, [1, .89, .62], 0, 1.4); }
          if (LOWT[id]) {
            quad([cx, LOWH, cy], [cx + 1, LOWH, cy], [cx + 1, LOWH, cy + 1], [cx, LOWH, cy + 1], [0, 1, 0], [0, 0], [1, 0], [1, 1], [0, 1], 49, null, .55, 0);
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nb = cell(cx + d[0], cy + d[1]); if (nb === 0) { lowFace(cx, cy, d[0], d[1], id); } });
          }
        } else if (id > 0) {
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nb = cell(cx + d[0], cy + d[1]); if (nb === 0 || (nb > 0 && LOWT[nb])) { wallFace(cx, cy, d[0], d[1], id); } });
        }
      }
    }
    /* extra floor details from the lobby: rugs, trims */
    (cfg.extras ? cfg.extras() : []).forEach(function (q) { quad(q.p0, q.p1, q.p2, q.p3, [0, 1, 0], [0, 0], [1, 0], [1, 1], [0, 1], q.layer == null ? -1 : q.layer, q.col, q.gloss || 0, 0); });
    var geoCount = V.length / FLOATS, geoBuf = gl.createBuffer(), geoVAO = gl.createVertexArray();
    gl.bindVertexArray(geoVAO); gl.bindBuffer(gl.ARRAY_BUFFER, geoBuf); var VDATA = new Float32Array(V); gl.bufferData(gl.ARRAY_BUFFER, VDATA, gl.STATIC_DRAW);
    (function () { var S = FLOATS * 4; function at(i, n, off) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, S, off * 4); } at(0, 3, 0); at(1, 3, 3); at(2, 2, 6); at(3, 1, 8); at(4, 3, 9); at(5, 2, 12); })();
    V = null;
    /* floors are drawn separately from everything else for the reflection pass: count floor verts by drawing order below */
    var floorFlag = cfg.floorId;

    /* ---------- sprites ---------- */
    var sprTex = new WeakMap(), sprBuf = gl.createBuffer(), sprVAO = gl.createVertexArray(), sprData = new Float32Array(8 * 6 * 220 * 2);
    gl.bindVertexArray(sprVAO); gl.bindBuffer(gl.ARRAY_BUFFER, sprBuf); gl.bufferData(gl.ARRAY_BUFFER, sprData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 32, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 32, 20);
    function texFor(spr) {
      var t = sprTex.get(spr); if (t) { return t; } var w = spr.w, h = spr.h, d = new Uint8Array(w * h * 4);
      for (var i = 0; i < w * h; i++) { var p = spr[i], a = p >>> 24, r = (p & 255), g = (p >> 8) & 255, b = (p >> 16) & 255, k = a / 255; d[i * 4] = r * k; d[i * 4 + 1] = g * k; d[i * 4 + 2] = b * k; d[i * 4 + 3] = a; }
      t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) { gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
      sprTex.set(spr, t); return t;
    }

    /* ---------- render targets ---------- */
    var rt = { w: 0, h: 0 }, sceneMS, sceneMSc, sceneMSd, sceneFB, sceneTex, reflFB, reflTex, reflD, bA, bB, c2A, c2B, quadVAO = gl.createVertexArray(), quadBuf = gl.createBuffer();
    gl.bindVertexArray(quadVAO); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    function mkTex(w, h, mip) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    function fbWith(tex) { var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return f; }
    function sizeTargets(w, h) {
      if (rt.w === w && rt.h === h) { return; } rt.w = w; rt.h = h;
      var rw = Math.max(2, w >> 1), rh = Math.max(2, h >> 1);
      sceneMS = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, sceneMS);
      sceneMSc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, sceneMSc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, sceneMSc);
      sceneMSd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, sceneMSd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, sceneMSd);
      sceneTex = mkTex(w, h, false); sceneFB = fbWith(sceneTex);
      reflTex = mkTex(rw, rh, true); reflFB = fbWith(reflTex); reflD = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, reflD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, rw, rh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, reflD);
      var qw = Math.max(2, w >> 2), qh = Math.max(2, h >> 2), ew = Math.max(2, w >> 3), eh = Math.max(2, h >> 3);
      bA = mkTex(qw, qh, false); bB = mkTex(qw, qh, false); c2A = mkTex(ew, eh, false); c2B = mkTex(ew, eh, false);
      rt.A = fbWith(bA); rt.B = fbWith(bB); rt.C = fbWith(c2A); rt.D = fbWith(c2B); rt.qw = qw; rt.qh = qh; rt.ew = ew; rt.eh = eh; rt.rw = rw; rt.rh = rh;
    }

    /* ---------- math ---------- */
    var VP = new Float32Array(16);
    function viewProj(px, py, a, eyeH) {
      var f = [Math.cos(a), 0, Math.sin(a)], r = [-Math.sin(a), 0, Math.cos(a)], u = [0, 1, 0], e = [px, eyeH, py];
      var V4 = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), (f[0] * e[0] + f[1] * e[1] + f[2] * e[2]), 1];
      var n = .04, fa = 70, P = [1 / PL, 0, 0, 0, 0, 2, 0, 0, 0, 0, -(fa + n) / (fa - n), -1, 0, 0, -2 * fa * n / (fa - n), 0];
      for (var i = 0; i < 4; i++) { for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) { s += P[k * 4 + j] * V4[i * 4 + k]; } VP[i * 4 + j] = s; } }
      return { f: f, r: r, e: e };
    }

    /* ---------- drawing ---------- */
    function bindWorld(mir, cam, t, resW, resH) {
      gl.useProgram(PW.p); gl.uniformMatrix4fv(PW.u.uVP, false, VP); gl.uniform1f(PW.u.uMir, mir); gl.uniform3f(PW.u.uEye, cam.e[0], cam.e[1], cam.e[2]); gl.uniform1f(PW.u.uTime, t);
      gl.uniform2f(PW.u.uRes, resW, resH); gl.uniform2f(PW.u.uLMs, 1 / MW, 1 / MH);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr); gl.uniform1i(PW.u.uTex, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lmTex); gl.uniform1i(PW.u.uLM, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, mir > .5 ? lmTex : reflTex); gl.uniform1i(PW.u.uRefl, 2);
    }
    function drawSprites(mir, cam, list, t) {
      if (!list.length) { return; }
      var n = 0, R = cam.r, i, th;
      function put(x, y, z, u, v, cx, cz) { sprData[n++] = x; sprData[n++] = y; sprData[n++] = z; sprData[n++] = u; sprData[n++] = v; sprData[n++] = cx; sprData[n++] = 0; sprData[n++] = cz; }
      /* soft contact shadows first */
      var shadowN = 0;
      for (i = 0; i < list.length; i++) {
        th = list[i]; if (th.noShadow || th.lift) { continue; } var rr = Math.max(th.uw * .62, .22);
        put(th.x - rr, .004, th.y - rr, 0, 0, th.x, th.y); put(th.x + rr, .004, th.y - rr, 1, 0, th.x, th.y); put(th.x + rr, .004, th.y + rr, 1, 1, th.x, th.y);
        put(th.x - rr, .004, th.y - rr, 0, 0, th.x, th.y); put(th.x + rr, .004, th.y + rr, 1, 1, th.x, th.y); put(th.x - rr, .004, th.y + rr, 0, 1, th.x, th.y); shadowN += 6;
      }
      var sprStart = n / 8;
      for (i = 0; i < list.length; i++) {
        th = list[i]; var hw = th.uw / 2, y0 = (th.lift || 0) + (th.bobY || 0), y1 = y0 + th.uh, ax = th.x - R[0] * hw, az = th.y - R[2] * hw, bx = th.x + R[0] * hw, bz = th.y + R[2] * hw, ul = th.face ? 1 : 0, ur = th.face ? 0 : 1;
        put(ax, y0, az, ul, 1, th.x, th.y); put(bx, y0, bz, ur, 1, th.x, th.y); put(bx, y1, bz, ur, 0, th.x, th.y);
        put(ax, y0, az, ul, 1, th.x, th.y); put(bx, y1, bz, ur, 0, th.x, th.y); put(ax, y1, az, ul, 0, th.x, th.y);
      }
      gl.bindVertexArray(sprVAO); gl.bindBuffer(gl.ARRAY_BUFFER, sprBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprData, 0, n);
      gl.useProgram(PS.p); gl.uniformMatrix4fv(PS.u.uVP, false, VP); gl.uniform1f(PS.u.uMir, mir); gl.uniform3f(PS.u.uEye, cam.e[0], cam.e[1], cam.e[2]); gl.uniform1f(PS.u.uTime, t); gl.uniform2f(PS.u.uLMs, 1 / MW, 1 / MH);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lmTex); gl.uniform1i(PS.u.uLM, 1); gl.uniform1i(PS.u.uSpr, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      if (!mir && shadowN) { gl.uniform1f(PS.u.uMode, 1); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, shadowN); gl.depthMask(true); }
      gl.uniform1f(PS.u.uMode, 0); gl.activeTexture(gl.TEXTURE0);
      for (i = 0; i < list.length; i++) { gl.bindTexture(gl.TEXTURE_2D, texFor(list[i].spr)); gl.drawArrays(gl.TRIANGLES, sprStart + i * 6, 6); }
      gl.disable(gl.BLEND);
    }
    var floorVerts = null;
    function draw(S) {
      var w = canvas.width, h = canvas.height; sizeTargets(w, h); syncTex();
      var t = S.t, cam = viewProj(S.x, S.y, S.a, .5), things = S.things;
      /* sort sprites far to near */
      var list = things.slice().sort(function (p, q) { return q.depth - p.depth; });
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
      /* 1) mirrored pass for the polished floors */
      gl.bindFramebuffer(gl.FRAMEBUFFER, reflFB); gl.viewport(0, 0, rt.rw, rt.rh); gl.clearColor(0.01, .012, .02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      bindWorld(1, cam, t, w, h); gl.bindVertexArray(geoVAO); gl.drawArrays(gl.TRIANGLES, wallStart, geoCount - wallStart);
      drawSprites(1, cam, list, t);
      gl.bindTexture(gl.TEXTURE_2D, reflTex); gl.generateMipmap(gl.TEXTURE_2D);
      /* 2) the real scene into a multisampled target */
      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneMS); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      bindWorld(0, cam, t, w, h); gl.bindVertexArray(geoVAO); gl.drawArrays(gl.TRIANGLES, 0, geoCount);
      drawSprites(0, cam, list, t);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sceneMS); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sceneFB); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      /* 3) bloom */
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(quadVAO);
      function pass(p, fb, vw, vh, bind) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, vw, vh); gl.useProgram(p.p); bind(p); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      function src(tex, slot) { gl.activeTexture(gl.TEXTURE0 + (slot || 0)); gl.bindTexture(gl.TEXTURE_2D, tex); }
      pass(PB, rt.A, rt.qw, rt.qh, function (p) { src(sceneTex); gl.uniform1i(p.u.uSrc, 0); });
      pass(PBL, rt.B, rt.qw, rt.qh, function (p) { src(bA); gl.uniform1i(p.u.uSrc, 0); gl.uniform2f(p.u.uDir, 1 / rt.qw, 0); });
      pass(PBL, rt.A, rt.qw, rt.qh, function (p) { src(bB); gl.uniform1i(p.u.uSrc, 0); gl.uniform2f(p.u.uDir, 0, 1 / rt.qh); });
      pass(PBL, rt.C, rt.ew, rt.eh, function (p) { src(bA); gl.uniform1i(p.u.uSrc, 0); gl.uniform2f(p.u.uDir, 2 / rt.ew, 0); });
      pass(PBL, rt.D, rt.ew, rt.eh, function (p) { src(c2A); gl.uniform1i(p.u.uSrc, 0); gl.uniform2f(p.u.uDir, 0, 2 / rt.eh); });
      /* 4) grade and present */
      pass(PC, null, w, h, function (p) { src(sceneTex, 0); gl.uniform1i(p.u.uScene, 0); src(bA, 1); gl.uniform1i(p.u.uB1, 1); src(c2B, 2); gl.uniform1i(p.u.uB2, 2); gl.uniform1f(p.u.uTime, t % 100); gl.uniform2f(p.u.uRes, w, h); });
      gl.activeTexture(gl.TEXTURE0);
    }
    /* floors come first in the vertex stream per cell, so split them out: rebuild the stream with floors leading (done once) */
    var wallStart = 0;
    (function splitFloors() {
      var data = VDATA; gl.bindVertexArray(geoVAO); gl.bindBuffer(gl.ARRAY_BUFFER, geoBuf);
      var fl = [], rest = [];
      for (var i = 0; i < geoCount; i += 6) { var o = i * FLOATS, isFloor = data[o + 4] > .9 && data[o + 1] < .001 && data[o + 8] >= 0; var tgt = isFloor ? fl : rest; for (var k = 0; k < 6 * FLOATS; k++) { tgt.push(data[o + k]); } }
      var out = new Float32Array(fl.length + rest.length); out.set(fl, 0); out.set(rest, fl.length); wallStart = fl.length / FLOATS;
      gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW);
    })();

    return { draw: draw, setLM: setLM, gl: gl, stats: function () { return { verts: geoCount, floor: wallStart }; } };
  }
  root.FPGL = { create: create, supported: function (c) { return !!ctx(c); } };
})(window);
