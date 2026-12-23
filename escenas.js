/* Utilidades comunes para escenas cinematograficas 2D (canvas). Lienzo 1080x1920. */
(function () {
  var PRO = window.PRO = window.PRO || { escenas: {} };
  var u = PRO.u = {};
  u.rng = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  u.lerp = function (a, b, t) { return a + (b - a) * t; };
  u.mix = function (c1, c2, t) { function p(h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; } var a = p(c1), b = p(c2); return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * t) + "," + Math.round(a[1] + (b[1] - a[1]) * t) + "," + Math.round(a[2] + (b[2] - a[2]) * t) + ")"; };
  /* gradiente vertical por paradas [[0,"#hex"],[1,"#hex"]] sobre y0..y1 */
  u.vgrad = function (c, y0, y1, stops, x0, x1) { var g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); c.fillStyle = g; c.fillRect(x0 || 0, y0, (x1 || 1080) - (x0 || 0), y1 - y0); };
  /* ruido de valor 1D suave: devuelve f(x) en [0,1] */
  u.noise1 = function (seed) { var r = u.rng(seed), v = []; for (var i = 0; i < 256; i++) v.push(r()); return function (x) { var i = Math.floor(x), f = x - i, a = v[i & 255], b = v[(i + 1) & 255], t = f * f * (3 - 2 * f); return a + (b - a) * t; }; };
  /* fractal 1D: octavas */
  u.fbm1 = function (seed, oct) { var n = u.noise1(seed); return function (x) { var s = 0, a = .5, f = 1, t = 0; for (var o = 0; o < (oct || 4); o++) { s += a * n(x * f + o * 17.3); t += a; a *= .5; f *= 2; } return s / t; }; };
  /* silueta de cordillera/colina: rellena desde un perfil y(x) hasta abajo con degradado */
  u.ridge = function (c, W, H, base, amp, freq, seed, colTop, colBot, oct, yBottom) {
    var f = u.fbm1(seed, oct || 5); c.beginPath(); c.moveTo(0, yBottom || H);
    for (var x = 0; x <= W; x += 4) c.lineTo(x, base - amp * f(x * freq));
    c.lineTo(W, yBottom || H); c.closePath();
    var g = c.createLinearGradient(0, base - amp, 0, base + amp * .6); g.addColorStop(0, colTop); g.addColorStop(1, colBot); c.fillStyle = g; c.fill();
  };
  /* neblina atmosferica: banda horizontal con degradado transparente->color->transparente */
  u.haze = function (c, W, y, h, color, alpha) { var g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, "rgba(" + color + ",0)"); g.addColorStop(.5, "rgba(" + color + "," + alpha + ")"); g.addColorStop(1, "rgba(" + color + ",0)"); c.fillStyle = g; c.fillRect(0, y - h / 2, W, h); };
  /* resplandor radial aditivo */
  u.glow = function (c, x, y, r, color, alpha) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(" + color + "," + alpha + ")"); g.addColorStop(.35, "rgba(" + color + "," + alpha * .35 + ")"); g.addColorStop(1, "rgba(" + color + ",0)"); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  /* haces de luz (god rays) desde (x,y) */
  u.rays = function (c, x, y, n, len, alpha, seed, color) { var r = u.rng(seed); c.save(); c.globalCompositeOperation = "lighter"; for (var i = 0; i < n; i++) { var a = r() * Math.PI * 2, w = .02 + r() * .05, g = c.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len); g.addColorStop(0, "rgba(" + (color || "255,235,190") + "," + alpha * (.4 + r() * .6) + ")"); g.addColorStop(1, "rgba(" + (color || "255,235,190") + ",0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len); c.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len); c.closePath(); c.fill(); } c.restore(); };
  /* estrellas */
  u.stars = function (c, W, y0, y1, n, seed) { var r = u.rng(seed); for (var i = 0; i < n; i++) { var x = r() * W, y = y0 + r() * (y1 - y0), s = r(), a = .25 + s * s * .75; c.fillStyle = "rgba(255,255,255," + a + ")"; c.beginPath(); c.arc(x, y, .5 + s * 1.6, 0, 6.2832); c.fill(); } };
  /* nubes suaves (muchos circulos translucidos) */
  u.cloud = function (c, x, y, w, h, color, alpha, seed) { var r = u.rng(seed); for (var i = 0; i < 34; i++) { var px = x + (r() - .5) * w, py = y + (r() - .5) * h * (1 - Math.abs(px - x) / w * .8), rr = h * (.35 + r() * .5); var g = c.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, "rgba(" + color + "," + alpha + ")"); g.addColorStop(1, "rgba(" + color + ",0)"); c.fillStyle = g; c.fillRect(px - rr, py - rr, rr * 2, rr * 2); } };
  /* particulas de luz flotando */
  u.motes = function (c, W, y0, y1, n, seed, color) { var r = u.rng(seed); c.save(); c.globalCompositeOperation = "lighter"; for (var i = 0; i < n; i++) { var x = r() * W, y = y0 + r() * (y1 - y0), s = .8 + r() * 2.8, g = c.createRadialGradient(x, y, 0, x, y, s * 3); g.addColorStop(0, "rgba(" + (color || "255,236,200") + "," + (.25 + r() * .5) + ")"); g.addColorStop(1, "rgba(" + (color || "255,236,200") + ",0)"); c.fillStyle = g; c.fillRect(x - s * 3, y - s * 3, s * 6, s * 6); } c.restore(); };
  /* grano de pelicula + vineta: acabado final (llamarlo al FINAL de cada escena) */
  u.acabado = function (c, W, H, seed, grano) {
    var r = u.rng(seed + 99), g = grano == null ? 14 : grano, id = c.getImageData(0, 0, W, H), d = id.data;
    for (var i = 0; i < d.length; i += 4) { var n = (r() - .5) * g; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    c.putImageData(id, 0, 0);
    var v = c.createRadialGradient(W / 2, H * .38, H * .18, W / 2, H * .45, H * .85); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.42)"); c.fillStyle = v; c.fillRect(0, 0, W, H);
  };
})();
(function () {
  var PRO = window.PRO, u = PRO.u;
  /* ---------- utilidades locales ---------- */
  var cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ss = function (a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var mxc = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  var hx = function (h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; };
  var rgb = function (a, al) { return "rgba(" + (a[0] | 0) + "," + (a[1] | 0) + "," + (a[2] | 0) + "," + (al == null ? 1 : al) + ")"; };
  var mk = function (w, h) { var cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; };
  function mkN(seed) {
    var r = u.rng(seed), t = new Float32Array(65536); for (var i = 0; i < 65536; i++) t[i] = r();
    return function (x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
      var a = t[y0 | x0], b = t[y0 | x1], c = t[y1 | x0], d = t[y1 | x1];
      return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
    };
  }
  function fbm2(n, x, y, oct) { var s = 0, a = .5, f = 1, t = 0; for (var o = 0; o < oct; o++) { s += a * n(x * f + o * 13.1, y * f + o * 7.7); t += a; a *= .5; f *= 2; } return s / t; }
  function ridged(n, x, y, oct) { var s = 0, a = .5, f = 1, t = 0; for (var o = 0; o < oct; o++) { var v = 1 - Math.abs(2 * n(x * f + o * 13.1, y * f + o * 7.7) - 1); s += a * v * v; t += a; a *= .5; f *= 2; } return s / t; }
  function blit(c, cv, x, y, w, h, comp, alpha) { c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; if (comp) c.globalCompositeOperation = comp; if (alpha != null) c.globalAlpha = alpha; c.drawImage(cv, x, y, w, h); c.restore(); }
  function sky(c, W, y1, stops) { u.vgrad(c, 0, y1, stops); }

  /* nubes volumetricas con iluminacion hacia el sol (textura de baja resolucion escalada) */
  function clouds(c, o) {
    var s = o.s || 4, gw = Math.ceil(o.w / s), gh = Math.ceil(o.h / s), cv = mk(gw, gh), cx = cv.getContext("2d"), id = cx.createImageData(gw, gh), d = id.data, n = mkN(o.seed);
    var fx = o.fx, fy = o.fy, L = o.l || 26;
    function dens(x, y, ly) {
      var wx = (fbm2(n, x * fx * .5 + 30, y * fy * .5, 3) - .5) * (o.warp == null ? 2.2 : o.warp);
      var v = fbm2(n, x * fx + wx, y * fy + wx * .6, 5);
      var e = Math.sin(Math.PI * cl(ly / gh, 0, 1));
      return v - o.thr + (e - .6) * (o.env == null ? .5 : o.env);
    }
    for (var ly = 0; ly < gh; ly++) for (var lx = 0; lx < gw; lx++) {
      var x = o.x0 + lx * s, y = o.y0 + ly * s, v = dens(x, y, ly), i = (ly * gw + lx) * 4;
      var a = ss(0, o.soft, v) * o.alpha;
      if (a <= 0.003) { d[i + 3] = 0; continue; }
      var dx = o.sunX - x, dy = o.sunY - y, dist = Math.sqrt(dx * dx + dy * dy) + 1e-3;
      var v2 = dens(x + dx / dist * L, y + dy / dist * L, ly + dy / dist * L / s);
      var lit = cl(.42 + (v - v2) * o.gain + Math.exp(-dist / o.prox) * .55 - ss(0, 1, (y - o.y0) / o.h) * .0, 0, 1);
      var col = mxc(o.shade, o.lit, lit);
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = a * 255;
    }
    cx.putImageData(id, 0, 0); blit(c, cv, o.x0, o.y0, gw * s, gh * s);
  }
  /* niebla / textura con ruido (alpha variable, perfil vertical gaussiano) */
  function fog(c, o) {
    var s = o.s || 6, x0 = o.x0 || 0, w = o.w || 1080, gw = Math.ceil(w / s), h = o.h, gh = Math.ceil(h / s), cv = mk(gw, gh), cx = cv.getContext("2d"), id = cx.createImageData(gw, gh), d = id.data, n = mkN(o.seed), y0 = o.y - h / 2;
    for (var ly = 0; ly < gh; ly++) {
      var py = ly / gh, prof = o.flat ? 1 : Math.exp(-Math.pow((py - .5) * 2.4, 2)) * ss(0, .3, py) * ss(1, .7, py);
      if (o.fadeTop) prof = ss(0, 1, py);
      for (var lx = 0; lx < gw; lx++) {
        var x = x0 + lx * s, y = y0 + ly * s, v = fbm2(n, x * o.fx, y * (o.fy || o.fx), o.oct || 4);
        var a = cl((v - (o.thr == null ? .25 : o.thr)) * (o.gain || 2.2), 0, 1) * prof * o.alpha, i = (ly * gw + lx) * 4;
        var col = o.col2 ? mxc(o.col, o.col2, cl(v * 1.4 - .2, 0, 1)) : o.col;
        d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = a * 255;
      }
    }
    cx.putImageData(id, 0, 0); blit(c, cv, x0, y0, gw * s, gh * s, o.comp);
  }
  /* perfil de picos alpinos */
  function peaksProf(seed, W, base, amp, n, wmin, wmax, xr) {
    var r = u.rng(seed), pk = [], nz = mkN(seed + 5);
    for (var i = 0; i < n; i++) pk.push({ x: (xr ? xr[0] + r() * (xr[1] - xr[0]) : r() * W * 1.2 - W * .1), h: (.35 + r() * .65) * amp, w: wmin + r() * (wmax - wmin) });
    return function (x) {
      var h = 0; for (var i = 0; i < pk.length; i++) { var p = pk[i], t = 1 - Math.abs(x - p.x) / p.w; if (t > 0) h = Math.max(h, p.h * Math.pow(t, 1.2)); }
      var rg = ridged(nz, x * .009, 0, 5), jag = fbm2(nz, x * .05, 9, 4) - .5;
      return base - (h * (.8 + .4 * rg) + amp * .1 * rg + jag * amp * .09 * (.3 + h / amp) + 6);
    };
  }
  function hillProf(seed, base, amp, freq, oct) { var n = mkN(seed); return function (x) { return base - amp * fbm2(n, x * freq, 3.3, oct || 4); }; }

  /* capa de montana con relieve sombreado (mapa de alturas pseudo-3D) */
  function mountain(c, W, o) {
    var P = new Float32Array(W + 1), ymin = 1e9, x;
    for (x = 0; x <= W; x++) { P[x] = o.prof(x); if (P[x] < ymin) ymin = P[x]; }
    var s = o.s || 3, gw = Math.ceil(W / s) + 1, y1 = o.y1, gh = Math.ceil((y1 - ymin) / s) + 1, cv = mk(gw, gh), cx = cv.getContext("2d"), id = cx.createImageData(gw, gh), dd = id.data, n = mkN(o.seed + 11);
    var sun = o.sun, fx = o.fx || .011, hz = o.hazeCol, rl = o.rockLit, rs = o.rockShade, sl = o.snowLit, sh = o.snowShade;
    for (var ly = 0; ly < gh; ly++) for (var lx = 0; lx < gw; lx++) {
      var px = lx * s, xi = Math.min(W, px | 0), y = ymin + ly * s, yT = P[xi], i = (ly * gw + lx) * 4;
      if (y < yT - s) { dd[i + 3] = 0; continue; }
      var d = Math.max(0, y - yT), gxs = (P[Math.min(W, xi + 36)] - P[Math.max(0, xi - 36)]) / 72, gxl = (P[Math.min(W, xi + 12)] - P[Math.max(0, xi - 12)]) / 24;
      var lit0 = cl(-gxl * sun * (o.slopeK || .5), -1, 1), u2 = px + d * gxs * (o.tilt == null ? .9 : o.tilt), nn, nn2, L;
      if (o.soft) { nn = fbm2(n, px * .004, d * .006, 3); nn2 = nn; L = cl(.52 + lit0 * .35 + (nn - .5) * .5 - ss(0, 260, d) * (o.dd == null ? .18 : o.dd), 0, 1); }
      else { nn = ridged(n, u2 * fx * 1.6, d * fx * .5, 4); var pl = ss(.44, .56, fbm2(n, u2 * .0075 + 40, d * .0034, 3)), pl2 = ss(.46, .54, fbm2(n, u2 * .016 + 80, d * .0065, 3)); nn2 = nn;
        var dt = ridged(n, u2 * .05 + 20, d * .02, 3); L = cl(.14 + .52 * pl + .14 * pl2 + lit0 * .32 + (nn - .42) * .22 + (dt - .35) * .3 * (.4 + pl) - ss(0, 420, d) * .08, 0, 1); }
      var snowLine = o.snowY + (fbm2(n, u2 * .006, d * .004 + 3, 3) - .5) * o.snowN + (nn - .45) * (o.snowG || 140);
      var sm = ss(snowLine + 16, snowLine - 16, y) * (1 - .55 * ss(.62, .95, nn));
      var col = mxc(mxc(rs, rl, L), mxc(sh, sl, L), sm);
      var tex = (fbm2(n, px * .12 + 50, y * .12, 2) - .5) * 16; col = [col[0] + tex, col[1] + tex, col[2] + tex];
      var f = cl(o.haze + (1 - o.haze) * (o.fogK == null ? .75 : o.fogK) * ss(o.fogY0, o.fogY1, y), 0, 1);
      col = mxc(col, hz, f); if (o.crest) col = mxc(col, o.crestCol || hz, Math.exp(-d / (o.crestW || 70)) * o.crest);
      dd[i] = col[0]; dd[i + 1] = col[1]; dd[i + 2] = col[2]; dd[i + 3] = 255;
    }
    cx.putImageData(id, 0, 0);
    c.save(); c.beginPath(); c.moveTo(0, y1); for (x = 0; x <= W; x += 2) c.lineTo(x, P[x]); c.lineTo(W, y1); c.closePath(); c.clip();
    c.fillStyle = rgb(mxc(rs, hz, o.haze)); c.fillRect(0, ymin, W, y1 - ymin);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(cv, 0, ymin, gw * s, gh * s); c.restore();
    if (o.rim) {
      c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
      for (x = 0; x < W; x += 3) {
        var g = (P[Math.min(W, x + 6)] - P[Math.max(0, x - 3)]) / 9, a = cl(-g * sun * .6 + .12, 0, 1) * o.rim; if (a < .02) continue;
        c.strokeStyle = rgb(o.rimCol, a); c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, P[x] + 1); c.lineTo(x + 4, P[Math.min(W, x + 4)] + 1); c.stroke();
      }
      c.restore();
    }
    return P;
  }

  /* terreno 3D por trazado de columnas (voxel-space): cordilleras reales con relieve, nieve y perspectiva atmosferica */
  function terrain3D(c, W, o) {
    var s = 2, gw = Math.ceil(W / s), yT = o.yTop, yB = o.yBot, gh = Math.ceil((yB - yT) / s), buf = new Uint8ClampedArray(gw * gh * 4), nz = mkN(o.seed), F = o.F, hz = o.hz, camH = o.camH;
    var LX = o.L[0], LY = o.L[1], LZ = o.L[2], ll = Math.sqrt(LX * LX + LY * LY + LZ * LZ); LX /= ll; LY /= ll; LZ /= ll;
    function Hf(X, Z) {
      var px = X * o.fq, pz = Z * o.fq, wx = (nz(px * .8 + 5, pz * .8) - .5) * 1.3, wz = (nz(px * .8, pz * .8 + 9) - .5) * 1.3; px += wx; pz += wz;
      var rg = ridged(nz, px, pz, 6), base = fbm2(nz, px * .7 + 20, pz * .7, 4), mas = ss(.3, .75, fbm2(nz, px * .45 + 50, pz * .45 + 50, 3));
      var cen = 1 + o.cen * Math.exp(-Math.pow((X - o.cx) / o.cw, 2));
      if (o.hills) return o.amp * Math.pow(fbm2(nz, px * 1.3, pz * 1.3, 5), 1.4) * 2.1 * ss(o.z0, o.z0 + o.zr, Z) * (.5 + .7 * ss(.3, .7, fbm2(nz, px * .5 + 9, pz * .5, 2)));
      var dt = ridged(nz, px * 7 + 30, pz * 7, 3), h = (Math.pow(rg, 1.25) * o.amp + base * o.amp * .22 + dt * o.amp * .07) * (.18 + .95 * mas) * cen;
      return h * ss(o.z0, o.z0 + o.zr, Z);
    }
    var fr = o.fogCol, sunc = o.litCol, shc = o.shadeCol, snl = o.snowLit, sns = o.snowShade;
    for (var i = 0; i < gw; i++) {
      var dx = (i * s - W / 2) / F, ybuf = gh, z = o.z0;
      while (z < o.z1 && ybuf > 0) {
        var X = dx * z + o.camX, Z = z, h = Hf(X, Z), ys = (hz + (camH - h) * F / z - yT) / s;
        var dz = z * .0026 + 5;
        if (ys < ybuf) {
          var e = 70, hx1 = Hf(X + e, Z), hz1 = Hf(X, Z + e), nx = (h - hx1) / e, nzz = (h - hz1) / e, nl = Math.sqrt(nx * nx + 1 + nzz * nzz); nx /= nl; var ny = 1 / nl; nzz /= nl;
          var dif = cl(nx * LX + ny * LY + nzz * LZ, 0, 1), sl = 1 - ny;
          var tex = (nz(X * .004, Z * .004) - .5) * .5 + (nz(X * .02, Z * .02) - .5) * .35;
          var lit = Math.pow(cl(dif * 1.3 + tex * .25, 0, 1), 1.25);
          var rock = mxc(shc, sunc, lit);
          var sline = o.snowH + (nz(X * .0016 + 9, Z * .0016) - .5) * 900 + sl * -900, sm = ss(sline - 120, sline + 160, h) * (1 - ss(.55, .85, sl + tex * .1));
          var col = mxc(rock, mxc(sns, snl, cl(dif * 1.3 + .1, 0, 1)), sm);
          var f = cl(1 - Math.exp(-Math.pow(z / o.zf, 1.35)), 0, 1); f = cl(f + Math.exp(-h / 900) * o.valFog * (.4 + .6 * f), 0, 1);
          col = mxc(col, fr, f);
          var y0 = Math.max(0, Math.floor(ys)), y1 = Math.min(gh, ybuf | 0);
          for (var y = y0; y < y1; y++) { var k = (y * gw + i) * 4, nn = (y - ys); var sh = 1 - Math.exp(-nn * .8); buf[k] = col[0]; buf[k + 1] = col[1]; buf[k + 2] = col[2]; buf[k + 3] = 255; }
          ybuf = ys;
        }
        z += dz;
      }
    }
    var cv = mk(gw, gh), cx = cv.getContext("2d"); cx.putImageData(new ImageData(buf, gw, gh), 0, 0);
    var sm = mk(gw >> 1, gh >> 1), sx2 = sm.getContext("2d"); sx2.imageSmoothingEnabled = true; sx2.imageSmoothingQuality = "high"; sx2.drawImage(cv, 0, 0, gw >> 1, gh >> 1);
    blit(c, sm, 0, yT, gw * s, gh * s);
  }
  function pines(c, W, prof, seed, col, hMin, hMax, step, x0, x1) {
    var r = u.rng(seed); c.fillStyle = col;
    for (var x = x0 == null ? -10 : x0; x < (x1 == null ? W + 10 : x1); x += step * (.5 + r())) {
      var y = prof(x) + 6, h = hMin + r() * (hMax - hMin), w = h * (.17 + r() * .06);
      c.beginPath(); c.moveTo(x, y - h);
      c.lineTo(x + w * .45, y - h * .72); c.lineTo(x + w * .2, y - h * .72); c.lineTo(x + w * .7, y - h * .42); c.lineTo(x + w * .3, y - h * .42);
      c.lineTo(x + w, y - h * .08); c.lineTo(x + w * .1, y); c.lineTo(x - w * .1, y); c.lineTo(x - w, y - h * .08);
      c.lineTo(x - w * .3, y - h * .42); c.lineTo(x - w * .7, y - h * .42); c.lineTo(x - w * .2, y - h * .72); c.lineTo(x - w * .45, y - h * .72); c.closePath(); c.fill();
    }
  }
  function sunDisc(c, x, y, r, a) {
    u.glow(c, x, y, r * 16, "255,200,140", .55 * a); u.glow(c, x, y, r * 7, "255,225,170", .8 * a); u.glow(c, x, y, r * 2.6, "255,244,215", .95 * a);
    c.save(); c.globalCompositeOperation = "lighter"; var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,252,240," + a + ")"); g.addColorStop(.8, "rgba(255,240,205," + a * .9 + ")"); g.addColorStop(1, "rgba(255,225,180,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.restore();
  }
  /* rayos crepusculares continuos (ruido angular, baja resolucion) */
  function godrays(c, o) {
    var s = 6, W = 1080, gw = Math.ceil(W / s), gh = Math.ceil((o.y1 - o.y0) / s), cv = mk(gw, gh), cx = cv.getContext("2d"), id = cx.createImageData(gw, gh), d = id.data, f = u.fbm1(o.seed, 4), f2 = u.noise1(o.seed + 3);
    for (var ly = 0; ly < gh; ly++) for (var lx = 0; lx < gw; lx++) {
      var x = lx * s, y = o.y0 + ly * s, dx = x - o.x, dy = y - o.y, dist = Math.sqrt(dx * dx + dy * dy) + 1, ang = Math.atan2(dy, dx);
      var v = f((ang + 4) * o.n) , v2 = f2((ang + 4) * o.n * 3.1);
      var r = cl((v - .42) * 3.2 + (v2 - .5) * .6, 0, 1), fall = Math.exp(-dist / o.len) * (1 - Math.exp(-dist / 90));
      var a = r * fall * o.alpha * ss(-60, 80, dy) * ss(o.y0, o.y0 + 140, y), i = (ly * gw + lx) * 4;
      d[i] = o.col[0]; d[i + 1] = o.col[1]; d[i + 2] = o.col[2]; d[i + 3] = a * 255;
    }
    cx.putImageData(id, 0, 0); blit(c, cv, 0, o.y0, gw * s, gh * s, "lighter");
  }
  function bottomDark(c, W, H, y0, col, a0, a1) { u.vgrad(c, y0, H, [[0, rgb(col, 0)], [.45, rgb(col, a0)], [1, rgb(col, a1)]]); }
  function bird(c, x, y, s, a) { c.save(); c.strokeStyle = "rgba(30,24,50," + a + ")"; c.lineWidth = Math.max(1.2, s * .09); c.lineCap = "round"; c.beginPath(); c.moveTo(x - s, y - s * .25); c.quadraticCurveTo(x - s * .45, y - s * .55, x, y); c.quadraticCurveTo(x + s * .45, y - s * .55, x + s, y - s * .25); c.stroke(); c.restore(); }

  /* ============================ MONTANA ============================ */
  PRO.escenas.montana = function (c, W, H, seed) {
    var r = u.rng(seed), sx = 760 + (r() - .5) * 120, sy = 505;
    sky(c, W, 900, [[0, "#141b4a"], [.2, "#2b3270"], [.38, "#6c5b98"], [.55, "#c68b93"], [.72, "#f2ac84"], [.88, "#ffd29a"], [1, "#ffe3b4"]]);
    u.stars(c, W, 0, 260, 40, seed + 1);
    sunDisc(c, sx, sy, 34, .95);
    clouds(c, { x0: 0, y0: 130, w: W, h: 400, s: 4, seed: seed + 2, fx: .0036, fy: .011, thr: .5, soft: .22, alpha: .7, sunX: sx, sunY: sy, shade: [92, 84, 140], lit: [255, 206, 160], gain: 5, prox: 300, env: .5 });
    clouds(c, { x0: 0, y0: 360, w: W, h: 230, s: 4, seed: seed + 3, fx: .0044, fy: .016, thr: .52, soft: .2, alpha: .75, sunX: sx, sunY: sy, shade: [170, 120, 140], lit: [255, 226, 175], gain: 5, prox: 380, env: .6 });
    u.glow(c, sx, sy + 40, 700, "255,190,130", .35);
    terrain3D(c, W, { seed: seed + 20, yTop: 100, yBot: 900, F: 1000, hz: 700, camH: 1500, camX: 0, z0: 4500, zr: 5500, z1: 32000, fq: .00024, amp: 3700, cen: .9, cx: 200, cw: 5000, snowH: 2200, zf: 24000, valFog: .8, L: [.7, .5, .45], litCol: hx("#f0b890"), shadeCol: hx("#1b2050"), snowLit: hx("#fff1de"), snowShade: hx("#6f6ca8"), fogCol: hx("#f2b890") });
    var common = { sun: -1, hazeCol: [244, 196, 160], rim: .9, rimCol: [255, 220, 170], snowN: 40, fx: .011 };
    function L(o) { for (var k in common) if (!(k in o)) o[k] = common[k]; return o; }
    mountain(c, W, L({ prof: hillProf(seed + 50, 850, 130, .0042, 5), y1: 1100, seed: seed + 51, rockLit: hx("#5c5470"), rockShade: hx("#1e2140"), snowLit: [0, 0, 0], snowShade: [0, 0, 0], haze: .15, fogK: .5, fogY0: 740, fogY1: 900, snowY: -9999, snowG: 0, snowN: 0, s: 4, slopeK: .4, rim: .5, hazeCol: [120, 100, 140], soft: true, crest: .3, crestW: 60 }));
    fog(c, { y: 820, h: 140, seed: seed + 32, fx: .0045, fy: .02, col: [226, 160, 150], alpha: .55, thr: .18, gain: 1.6 });
    var prof2 = hillProf(seed + 60, 940, 150, .0035, 5);
    c.beginPath(); c.moveTo(0, H); for (var x = 0; x <= W; x += 3) c.lineTo(x, prof2(x)); c.lineTo(W, H); c.closePath();
    c.fillStyle = (function () { var g = c.createLinearGradient(0, 760, 0, 1250); g.addColorStop(0, "#222744"); g.addColorStop(1, "#080b17"); return g; })(); c.fill();
    pines(c, W, prof2, seed + 70, "#161a30", 28, 70, 9);
    fog(c, { y: 900, h: 120, seed: seed + 33, fx: .005, fy: .02, col: [150, 110, 140], alpha: .35, thr: .2, gain: 1.6 });
    var prof3 = hillProf(seed + 80, 1080, 160, .003, 5);
    c.beginPath(); c.moveTo(0, H); for (x = 0; x <= W; x += 3) c.lineTo(x, prof3(x)); c.lineTo(W, H); c.closePath(); c.fillStyle = (function () { var g = c.createLinearGradient(0, 960, 0, 1400); g.addColorStop(0, "#141830"); g.addColorStop(1, "#04060d"); return g; })(); c.fill();
    pines(c, W, prof3, seed + 71, "#12162c", 50, 120, 14);
    bottomDark(c, W, H, 1000, [4, 6, 14], .35, .85);
    u.motes(c, W, 380, 900, 16, seed + 90, "255,225,180");
    u.acabado(c, W, H, seed);
  };

  /* ============================== AGUA ============================== */
  PRO.escenas.agua = function (c, W, H, seed) {
    var r = u.rng(seed), hy = 640, sx = 600 + (r() - .5) * 160;
    sky(c, W, hy + 2, [[0, "#12184a"], [.18, "#2a3071"], [.4, "#735f9c"], [.6, "#d68f8f"], [.8, "#ffbb8a"], [.93, "#ffd9a2"], [1, "#ffe8bf"]]);
    u.stars(c, W, 0, 200, 28, seed + 1);
    clouds(c, { x0: 0, y0: 120, w: W, h: 320, s: 4, seed: seed + 2, fx: .0028, fy: .014, thr: .5, soft: .2, alpha: .75, sunX: sx, sunY: hy, shade: [100, 86, 150], lit: [255, 190, 150], gain: 5, prox: 420, env: .5, warp: 1.6 });
    clouds(c, { x0: 0, y0: 380, w: W, h: 250, s: 4, seed: seed + 3, fx: .0032, fy: .02, thr: .5, soft: .2, alpha: .8, sunX: sx, sunY: hy, shade: [150, 100, 140], lit: [255, 218, 165], gain: 5, prox: 450, env: .5, warp: 1.4 });
    sunDisc(c, sx, hy - 6, 36, .85);
    // orilla lejana
    var n = mkN(seed + 8), shore = function (x) { var m = ss(.9, .1, x / W) * ss(-.0, .08, x / W + .02); return hy + 2 - (24 + 70 * m * fbm2(n, x * .006, 1, 5) + 40 * m * ridged(n, x * .004, 5, 3)) * m; };
    mountain(c, W, { prof: shore, y1: hy + 4, seed: seed + 9, rockLit: hx("#b79aa6"), rockShade: hx("#7d7499"), snowLit: [0, 0, 0], snowShade: [0, 0, 0], haze: .55, fogK: .5, fogY0: hy - 80, fogY1: hy, snowY: -9999, snowN: 0, snowG: 0, sun: -1, hazeCol: [250, 195, 160], s: 4, slopeK: .3 });
    fog(c, { y: hy - 10, h: 120, seed: seed + 5, fx: .004, fy: .02, col: [255, 205, 160], alpha: .6, thr: .1, gain: 1.5 });
    u.glow(c, sx, hy - 20, 520, "255,200,150", .3);
    // agua base
    u.vgrad(c, hy, H, [[0, "#d79a86"], [.12, "#6c5a86"], [.35, "#2c3158"], [1, "#0a0f22"]]);
    // reflejo con ondulacion por filas
    var cv = c.canvas, nn = u.fbm1(seed + 4, 3), nn2 = u.noise1(seed + 6), hh = H - hy;
    c.save(); c.globalAlpha = .62;
    for (var j = 0; j < hh; j += 2) {
      var sy = Math.max(0, hy - 2 - j * .5), p = .12 + Math.pow(j / 700, .9) * 1.0, dx = (nn(j * .045) - .5) * 2 * 26 * p + (nn2(j * .31) - .5) * 5 * p;
      c.globalAlpha = .62 * (1 - j / hh * .5); c.drawImage(cv, 0, sy | 0, W, 2, dx - 40, hy + j, W + 80, 2);
    }
    c.restore();
    // tinte del agua que oscurece hacia abajo
    u.vgrad(c, hy, H, [[0, "rgba(30,30,70,0.05)"], [.3, "rgba(12,16,40,0.35)"], [.7, "rgba(6,10,26,0.7)"], [1, "rgba(3,6,16,0.9)"]]);
    // textura de ondas (horizontal)
    fog(c, { y: hy + 330, h: 1000, s: 6, seed: seed + 12, fx: .006, fy: .09, col: [255, 214, 170], alpha: .22, thr: .45, gain: 3, comp: "lighter", oct: 3 });
    // estela del sol
    c.save(); c.globalCompositeOperation = "lighter";
    c.translate(sx, hy); c.scale(.22, 1); var g = c.createRadialGradient(0, 220, 0, 0, 220, 520); g.addColorStop(0, "rgba(255,214,150,.55)"); g.addColorStop(.4, "rgba(255,180,120,.2)"); g.addColorStop(1, "rgba(255,160,110,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 220, 520, 0, 6.2832); c.fill(); c.restore();
    c.save(); c.globalCompositeOperation = "lighter"; var rr = u.rng(seed + 14);
    for (var k = 0; k < 1100; k++) {
      var jj = Math.pow(rr(), 1.5) * 700, wd = 14 + jj * .38, xx = sx + (rr() + rr() + rr() - 1.5) * wd * 1.6, yy = hy + 3 + jj, len = 8 + rr() * (14 + jj * .12), a = (1 - jj / 760) * (.15 + rr() * .5) * (1 - Math.min(1, Math.abs(xx - sx) / (wd * 1.6)));
      c.fillStyle = "rgba(255," + (205 + rr() * 40 | 0) + "," + (150 + rr() * 50 | 0) + "," + a + ")"; c.fillRect(xx - len / 2, yy, len, 1 + rr() * (1 + jj / 300));
    }
    c.restore();
    u.motes(c, W, 330, 620, 9, seed + 15, "255,226,185");
    bird(c, 250, 330, 18, .55); bird(c, 292, 304, 13, .5); bird(c, 330, 345, 10, .45);
    bottomDark(c, W, H, 1100, [3, 6, 16], .35, .7);
    u.acabado(c, W, H, seed);
  };

  /* ============================== CAMINO ============================== */
  PRO.escenas.camino = function (c, W, H, seed) {
    var r = u.rng(seed), hy = 640, sx = 560 + (r() - .5) * 80, sy = 560, x;
    sky(c, W, hy + 40, [[0, "#171d52"], [.2, "#2e3678"], [.42, "#7a649e"], [.62, "#d98f8e"], [.8, "#ffb98a"], [.93, "#ffd9a0"], [1, "#ffe6b8"]]);
    u.stars(c, W, 0, 180, 24, seed + 1);
    clouds(c, { x0: 0, y0: 130, w: W, h: 330, s: 4, seed: seed + 2, fx: .0034, fy: .012, thr: .5, soft: .22, alpha: .72, sunX: sx, sunY: sy, shade: [100, 88, 150], lit: [255, 200, 155], gain: 5, prox: 360, env: .5 });
    clouds(c, { x0: 0, y0: 400, w: W, h: 220, s: 4, seed: seed + 3, fx: .0042, fy: .02, thr: .53, soft: .2, alpha: .75, sunX: sx, sunY: sy, shade: [170, 118, 140], lit: [255, 224, 170], gain: 5, prox: 400, env: .6 });
    sunDisc(c, sx, sy, 38, .95);
    godrays(c, { x: sx, y: sy, y0: 120, y1: 900, n: 14, len: 650, alpha: .22, seed: seed + 4, col: [255, 214, 160] });
    var common = { sun: -1, hazeCol: [248, 198, 160], snowY: -9999, snowN: 0, snowG: 0, snowLit: [0, 0, 0], snowShade: [0, 0, 0], s: 4 };
    function L(o) { for (var k in common) if (!(k in o)) o[k] = common[k]; return o; }
    terrain3D(c, W, { seed: seed + 20, yTop: 380, yBot: 780, F: 1000, hz: 640, camH: 1300, camX: 0, z0: 9000, zr: 4000, z1: 46000, fq: .00018, amp: 2600, cen: .4, cx: 0, cw: 9000, snowH: 1900, zf: 22000, valFog: .5, L: [.7, .5, .4], litCol: hx("#f0b890"), shadeCol: hx("#443f78"), snowLit: hx("#fff1de"), snowShade: hx("#9a90c4"), fogCol: hx("#f6c49a") });
    fog(c, { y: 690, h: 150, seed: seed + 30, fx: .004, fy: .02, col: [252, 205, 165], alpha: .65, thr: .1, gain: 1.5 });
    var pm = hillProf(seed + 40, 735, 120, .0045, 5);
    mountain(c, W, L({ prof: pm, y1: 900, seed: seed + 41, rockLit: hx("#8e8a86"), rockShade: hx("#3f4170"), haze: .3, fogK: .6, fogY0: 640, fogY1: 800, slopeK: .45, rim: .7, rimCol: [255, 214, 160], soft: true, crest: .4, crestW: 70 }));
    pines(c, W, pm, seed + 42, "rgba(58,56,96,.95)", 22, 52, 14);
    fog(c, { y: 760, h: 150, seed: seed + 31, fx: .0045, fy: .02, col: [248, 196, 158], alpha: .6, thr: .12, gain: 1.6 });
    u.glow(c, sx, 740, 420, "255,205,150", .22);
    // campo
    var gy = 760, fld = hillProf(seed + 50, 810, 90, .0035, 4);
    c.beginPath(); c.moveTo(0, H); for (x = 0; x <= W; x += 3) c.lineTo(x, fld(x)); c.lineTo(W, H); c.closePath();
    var g = c.createLinearGradient(0, 720, 0, 1500); g.addColorStop(0, "#d9b983"); g.addColorStop(.08, "#9a8a58"); g.addColorStop(.25, "#4f5339"); g.addColorStop(.5, "#232b27"); g.addColorStop(1, "#0b1210"); c.fillStyle = g; c.fill();
    fog(c, { y: 840, h: 220, seed: seed + 62, fx: .006, fy: .03, col: [255, 214, 140], alpha: .4, thr: .22, gain: 1.8, comp: "lighter" });
    // bancos laterales (antes del sendero)
    var lf = hillProf(seed + 80, 1000, 200, .004, 4), rf = hillProf(seed + 81, 960, 190, .004, 4);
    c.beginPath(); c.moveTo(0, H); for (x = 0; x <= 520; x += 4) c.lineTo(x, lf(x) + Math.pow(x / 520, 1.6) * 900); c.lineTo(520, H); c.closePath(); g = c.createLinearGradient(0, 860, 0, 1500); g.addColorStop(0, "#2a3028"); g.addColorStop(1, "#070b0b"); c.fillStyle = g; c.fill();
    c.beginPath(); c.moveTo(W, H); for (x = W; x >= 560; x -= 4) c.lineTo(x, rf(x) + Math.pow((W - x) / 520, 1.6) * 900); c.lineTo(560, H); c.closePath(); c.fill();
    c.save(); c.globalCompositeOperation = "lighter"; var gq = u.rng(seed + 83);
    for (x = 0; x < 330; x += 3) { var yy0 = lf(x) + Math.pow(x / 520, 1.6) * 900; c.strokeStyle = "rgba(255,200,130," + (.1 + gq() * .2) + ")"; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yy0 + 2); c.lineTo(x + (gq() - .5) * 5, yy0 - 5 - gq() * 12); c.stroke(); }
    for (x = W; x > 750; x -= 3) { var yy1 = rf(x) + Math.pow((W - x) / 520, 1.6) * 900; c.strokeStyle = "rgba(255,200,130," + (.1 + gq() * .2) + ")"; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yy1 + 2); c.lineTo(x + (gq() - .5) * 5, yy1 - 5 - gq() * 12); c.stroke(); }
    c.restore();
    // sendero: filas con bordes irregulares
    var nz = u.fbm1(seed + 60, 3), pts = [], t, y;
    var cx = function (yy) { var q = (yy - 720) / 1200; return 580 + 330 * Math.sin(q * 5.2 + 1.1) * Math.pow(q, .75) - 60 * q + (sx - 560) * (1 - q) * .5; };
    var wd = function (yy) { var q = (yy - 700) / 1220; return 7 + Math.pow(Math.max(q, 0), 1.7) * 640; };
    var Ls = [], Rs = [];
    for (y = 754; y <= H + 10; y += 6) { var w = wd(y), cxx = cx(y), jl = (nz(y * .02) - .5) * w * .16, jr = (nz(y * .02 + 40) - .5) * w * .16; Ls.push([cxx - w / 2 + jl, y]); Rs.push([cxx + w / 2 + jr, y]); }
    c.save(); c.beginPath(); Ls.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); for (var i = Rs.length - 1; i >= 0; i--) c.lineTo(Rs[i][0], Rs[i][1]); c.closePath(); c.clip();
    g = c.createLinearGradient(0, 706, 0, 1500); g.addColorStop(0, "#ffd9a2"); g.addColorStop(.08, "#e9b585"); g.addColorStop(.3, "#8f6b5c"); g.addColorStop(.6, "#413a45"); g.addColorStop(1, "#14141c"); c.fillStyle = g; c.fillRect(0, 740, W, H);
    // brillo del cielo en el sendero y roderas
    c.globalCompositeOperation = "lighter"; var gl = c.createRadialGradient(sx, 720, 0, sx, 720, 420); gl.addColorStop(0, "rgba(255,210,150,.7)"); gl.addColorStop(1, "rgba(255,200,140,0)"); c.fillStyle = gl; c.fillRect(0, 700, W, 700); c.globalCompositeOperation = "source-over";
    [-.24, .24].forEach(function (off) { c.beginPath(); for (var y2 = 720; y2 <= H; y2 += 8) { var xx = cx(y2) + off * wd(y2), wv = 1 + wd(y2) * .05; y2 === 720 ? c.moveTo(xx, y2) : c.lineTo(xx, y2); } c.strokeStyle = "rgba(40,24,30,.28)"; c.lineWidth = 10; c.stroke(); c.strokeStyle = "rgba(255,215,160,.07)"; c.lineWidth = 3; c.stroke(); });
    c.restore();
    fog(c, { y: 1050, h: 700, s: 6, seed: seed + 61, fx: .02, fy: .06, col: [20, 24, 22], col2: [140, 130, 90], alpha: .26, thr: .3, gain: 2, oct: 4 });
    // cipreses junto al sendero
    var rr = u.rng(seed + 70);
    [[-1, 762, 62], [1, 768, 78], [-1, 790, 112], [1, 822, 150]].forEach(function (t2) { var yy = t2[1], xx = cx(yy) + t2[0] * (wd(yy) * .75 + 26 + rr() * 22), hgt = t2[2], ww = hgt * .055; var gr = c.createLinearGradient(xx - ww, 0, xx + ww, 0); gr.addColorStop(0, "#1c2034"); gr.addColorStop(1, "#322c3e"); c.fillStyle = gr; c.beginPath(); c.moveTo(xx, yy - hgt); c.bezierCurveTo(xx + ww * 1.8, yy - hgt * .6, xx + ww * 1.5, yy - hgt * .1, xx + ww * .6, yy); c.lineTo(xx - ww * .6, yy); c.bezierCurveTo(xx - ww * 1.5, yy - hgt * .1, xx - ww * 1.8, yy - hgt * .6, xx, yy - hgt); c.fill(); });
    u.motes(c, W, 520, 1150, 18, seed + 90, "255,225,175");
    bottomDark(c, W, H, 1000, [4, 7, 12], .35, .85);
    u.acabado(c, W, H, seed);
  };

  /* ================================ LUZ ================================ */
  PRO.escenas.luz = function (c, W, H, seed) {
    var r = u.rng(seed), sx = 540 + (r() - .5) * 140, sy = 470, x;
    sky(c, W, 800, [[0, "#141a4c"], [.18, "#29306f"], [.38, "#6a5b98"], [.56, "#cf8f93"], [.72, "#f9ad84"], [.88, "#ffd59b"], [1, "#ffe6b4"]]);
    sunDisc(c, sx, sy, 44, .95);
    // nubes traseras (iluminadas por detras)
    clouds(c, { x0: 0, y0: 110, w: W, h: 420, s: 4, seed: seed + 2, fx: .0032, fy: .01, thr: .5, soft: .2, alpha: .85, sunX: sx, sunY: sy, shade: [70, 66, 124], lit: [255, 205, 160], gain: 6, prox: 330, env: .45, l: 34 });
    u.glow(c, sx, sy, 520, "255,210,150", .3);
    godrays(c, { x: sx, y: sy, y0: 100, y1: 1100, n: 22, len: 1100, alpha: 1, seed: seed + 4, col: [255, 214, 158] });
    clouds(c, { x0: 0, y0: 90, w: W, h: 300, s: 4, seed: seed + 3, fx: .004, fy: .011, thr: .56, soft: .2, alpha: .92, sunX: sx, sunY: sy, shade: [58, 56, 108], lit: [255, 196, 150], gain: 6, prox: 300, env: .4, l: 34 });
    clouds(c, { x0: 0, y0: 470, w: W, h: 220, s: 4, seed: seed + 5, fx: .0045, fy: .02, thr: .52, soft: .2, alpha: .8, sunX: sx, sunY: sy, shade: [170, 115, 140], lit: [255, 224, 170], gain: 5, prox: 400, env: .6 });
    var common = { sun: -1, hazeCol: [250, 200, 160], snowY: -9999, snowN: 0, snowG: 0, snowLit: [0, 0, 0], snowShade: [0, 0, 0], s: 4 };
    function L(o) { for (var k in common) if (!(k in o)) o[k] = common[k]; return o; }
    terrain3D(c, W, { seed: seed + 20, hills: true, yTop: 520, yBot: 960, F: 1000, hz: 690, camH: 850, camX: 0, z0: 2600, zr: 3000, z1: 36000, fq: .00022, amp: 1500, snowH: 99999, zf: 20000, valFog: .6, L: [.15, .45, .85], litCol: hx("#f0c88e"), shadeCol: hx("#4a4a74"), snowLit: [0, 0, 0], snowShade: [0, 0, 0], fogCol: hx("#f9cb9c") });
    fog(c, { y: 800, h: 200, seed: seed + 31, fx: .0042, fy: .02, col: [250, 200, 160], alpha: .5, thr: .14, gain: 1.6 });
    godrays(c, { x: sx, y: sy, y0: 600, y1: 1100, n: 22, len: 1100, alpha: .35, seed: seed + 4, col: [255, 205, 150] });
    var h3 = hillProf(seed + 50, 930, 160, .0034, 5);
    // arbol solitario
    var tx = 215 + r() * 80, ty = h3(tx) + 10, tr = u.rng(seed + 55);
    c.fillStyle = "#1c2038"; c.beginPath(); c.moveTo(tx - 3, ty); c.lineTo(tx - 1.5, ty - 60); c.lineTo(tx + 1.5, ty - 60); c.lineTo(tx + 3, ty); c.fill();
    for (var i = 0; i < 70; i++) { var a = tr() * 6.283, rr = Math.pow(tr(), .8) * 58, px = tx + Math.cos(a) * rr * 1.25, py = ty - 98 + Math.sin(a) * rr * .8, q = 10 + tr() * 16; var g0 = c.createRadialGradient(px, py, 0, px, py, q); g0.addColorStop(0, "rgba(28,32,58,1)"); g0.addColorStop(.7, "rgba(28,32,58,.9)"); g0.addColorStop(1, "rgba(28,32,58,0)"); c.fillStyle = g0; c.fillRect(px - q, py - q, q * 2, q * 2); }
    mountain(c, W, L({ prof: h3, y1: 1200, seed: seed + 51, rockLit: hx("#9a8450"), rockShade: hx("#1a222d"), haze: .1, fogK: .35, fogY0: 860, fogY1: 960, slopeK: .5, rim: .8, rimCol: [255, 205, 140], hazeCol: [150, 110, 110], soft: true, crest: .5, crestW: 45, dd: 1.7 }));
    fog(c, { y: 960, h: 140, seed: seed + 32, fx: .005, fy: .02, col: [150, 115, 140], alpha: .4, thr: .2, gain: 1.6 });
    var h4 = hillProf(seed + 60, 1080, 190, .003, 5);
    c.beginPath(); c.moveTo(0, H); for (x = 0; x <= W; x += 3) c.lineTo(x, h4(x)); c.lineTo(W, H); c.closePath();
    var g = c.createLinearGradient(0, 900, 0, 1500); g.addColorStop(0, "#1a2220"); g.addColorStop(1, "#05080c"); c.fillStyle = g; c.fill();
    fog(c, { y: 1150, h: 600, s: 6, seed: seed + 61, fx: .03, fy: .08, col: [10, 14, 18], col2: [120, 112, 70], alpha: .3, thr: .3, gain: 2 });
    // espigas/hierba iluminadas en el borde de la loma
    c.save(); c.globalCompositeOperation = "lighter"; var gr = u.rng(seed + 66);
    for (x = 0; x < W; x += 3) { var yy = h4(x), hh = 6 + gr() * 16; c.strokeStyle = "rgba(255," + (190 + gr() * 30 | 0) + ",120," + (.12 + gr() * .22) + ")"; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yy + 3); c.lineTo(x + (gr() - .5) * 6, yy - hh); c.stroke(); }
    c.restore();
    u.motes(c, W, 420, 1000, 18, seed + 90, "255,226,180");
    bottomDark(c, W, H, 1000, [3, 5, 10], .35, .85);
    u.acabado(c, W, H, seed);
  };
})();
(function () {
  var PRO = window.PRO, u = PRO.u, TAU = Math.PI * 2;

  /* ---------- utilidades locales ---------- */
  function rgba(col, a) { return "rgba(" + col + "," + a + ")"; }
  function blob(c, x, y, rx, ry, col, a, mode) {
    c.save(); if (mode) c.globalCompositeOperation = mode;
    c.translate(x, y); c.scale(1, ry / rx);
    var g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(.5, rgba(col, a * .45)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
  }
  /* nube alargada */
  function wisp(c, x, y, w, h, col, a, seed, mode) {
    c.save(); if (mode) c.globalCompositeOperation = mode;
    c.translate(x, y); c.scale(1, .32); u.cloud(c, 0, 0, w, h / .32 * .9, col, a, seed); c.restore();
  }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  /* disco bokeh con borde ligeramente mas brillante */
  function bokeh(c, x, y, r, col, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, a * .55)); g.addColorStop(.75, rgba(col, a * .75)); g.addColorStop(.92, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  /* oscurecimiento inferior para legibilidad */
  function fondoOscuro(c, W, H, col, y0, aMax) {
    var g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, rgba(col, 0)); g.addColorStop(.45, rgba(col, aMax * .7)); g.addColorStop(1, rgba(col, aMax));
    c.fillStyle = g; c.fillRect(0, y0, W, H - y0);
  }
  function ridgeFn(seed, base, amp, freq, oct) {
    var f = u.fbm1(seed, oct || 5); return function (x) { return base - amp * f(x * freq); };
  }
  function fillProfile(c, W, y, fn, g0, g1, yTop, yBot) {
    c.beginPath(); c.moveTo(0, yBot);
    for (var x = 0; x <= W; x += 3) c.lineTo(x, fn(x));
    c.lineTo(W, yBot); c.closePath();
    var g = c.createLinearGradient(0, yTop, 0, yBot); g.addColorStop(0, g0); g.addColorStop(1, g1); c.fillStyle = g; c.fill();
  }

  /* =====================================================  CRUZ  ===================================================== */
  PRO.escenas.cruz = function (c, W, H, seed) {
    var r = u.rng(seed), sx = 545 + (r() - .5) * 40, sy = 548 + (r() - .5) * 20, hy = 708;
    /* cielo */
    u.vgrad(c, 0, H, [[0, "#05080f"], [.1, "#0d1522"], [.19, "#232638"], [.26, "#4a3a47"], [.30, "#8b5545"], [.335, "#d1814a"], [.365, "#f0b46c"], [.40, "#a8683f"], [.5, "#2a1a1a"], [1, "#050403"]]);
    /* resplandor del sol */
    u.glow(c, sx, sy + 40, 900, "255,150,70", .5);
    u.glow(c, sx, sy, 520, "255,200,120", .75);
    u.glow(c, sx, sy, 200, "255,240,205", .95);
    /* bancos de nubes: masa oscura + borde inferior iluminado */
    function banco(y, n, wmin, wmax, dark, lit, la, sd) {
      var q = u.rng(sd);
      for (var k = 0; k < n; k++) {
        var x0 = q() * W, w = wmin + q() * (wmax - wmin), h = 40 + q() * 60;
        c.save(); c.translate(x0, y + (q() - .5) * 50); c.scale(1, .2 + q() * .25); u.cloud(c, 0, 0, w, h * 2.2, dark, .38, sd + k); c.restore();
      }
      for (k = 0; k < n; k++) {
        x0 = q() * W; w = wmin * .6 + q() * (wmax - wmin) * .6;
        c.save(); c.globalCompositeOperation = "lighter"; c.translate(x0, y + 30 + q() * 40); c.scale(1, .14 + q() * .08); u.cloud(c, 0, 0, w, w * .25, lit, la * (.4 + .6 * Math.max(0, 1 - Math.abs(x0 - sx) / 600)), sd + 50 + k); c.restore();
      }
    }
    banco(130, 8, 400, 800, "14,18,30", "150,110,130", .12, seed + 100);
    banco(260, 9, 400, 900, "20,22,34", "230,140,100", .2, seed + 200);
    banco(380, 9, 350, 800, "30,24,34", "255,150,80", .3, seed + 300);
    wisp(c, sx, 470, 900, 60, "255,150,70", .12, seed + 33, "lighter");
    /* rayos suaves entre nubes */
    c.save(); c.globalCompositeOperation = "lighter";
    var nz = u.noise1(seed + 77);
    for (i = 0; i < 70; i++) {
      var an = -Math.PI * (.04 + .92 * r()), wd = .008 + r() * r() * .05, len = 1500, al = .03 * (.3 + nz(an * 4 + 3) * 1.3);
      var rg2 = c.createLinearGradient(sx, sy, sx + Math.cos(an) * len, sy + Math.sin(an) * len);
      rg2.addColorStop(0, "rgba(255,200,130," + al + ")"); rg2.addColorStop(.6, "rgba(255,180,110," + al * .45 + ")"); rg2.addColorStop(1, "rgba(255,170,110,0)");
      c.fillStyle = rg2; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(an - wd) * len, sy + Math.sin(an - wd) * len); c.lineTo(sx + Math.cos(an + wd) * len, sy + Math.sin(an + wd) * len); c.closePath(); c.fill();
    }
    c.restore();
    /* franja baja que cubre parte del sol */
    for (i = 0; i < 7; i++) wisp(c, r() * W, 604 + r() * 40, 300 + r() * 300, 36, "38,24,28", .6, seed + 40 + i);
    wisp(c, sx + 40, 640, 900, 30, "70,40,30", .4, seed + 42);
    /* montanas lejanas con neblina */
    var m1 = ridgeFn(seed + 5, 690, 70, .004, 5), m2 = ridgeFn(seed + 6, 712, 60, .006, 5);
    fillProfile(c, W, 0, m1, "#8a5a50", "#6a4046", 600, 820);
    u.haze(c, W, 700, 110, "245,160,100", .35);
    fillProfile(c, W, 0, m2, "#5a3a42", "#2c1c24", 640, 840);
    u.haze(c, W, 735, 90, "230,140,90", .22);
    /* colina principal */
    function hill(x) { var t = Math.abs(x - 540) / 540; return hy + 95 * smooth(t) * smooth(t) + 22 * smooth(t) + (u.fbm1(seed + 8, 4)(x * .01) - .5) * 26; }
    c.beginPath(); c.moveTo(0, H); for (var x = 0; x <= W; x += 3) c.lineTo(x, hill(x)); c.lineTo(W, H); c.closePath();
    var hg = c.createLinearGradient(0, hy - 10, 0, 1000); hg.addColorStop(0, "#1a0f0d"); hg.addColorStop(.35, "#0a0605"); hg.addColorStop(1, "#030202"); c.fillStyle = hg; c.fill();
    /* luz de contorno en la cresta */
    c.save(); c.globalCompositeOperation = "lighter"; c.lineWidth = 2.2; c.beginPath();
    for (x = 0; x <= W; x += 3) { if (x == 0) c.moveTo(x, hill(x)); else c.lineTo(x, hill(x)); }
    var rg = c.createLinearGradient(0, 0, W, 0); rg.addColorStop(0, "rgba(255,150,80,.0)"); rg.addColorStop(.3, "rgba(255,160,90,.35)"); rg.addColorStop(.5, "rgba(255,200,130,.7)"); rg.addColorStop(.7, "rgba(255,160,90,.35)"); rg.addColorStop(1, "rgba(255,150,80,0)"); c.strokeStyle = rg; c.stroke(); c.restore();
    /* hierba en la cresta */
    c.strokeStyle = "rgba(8,5,4,.95)"; c.lineWidth = 1.4;
    for (i = 0; i < 700; i++) {
      x = r() * W; var yb = hill(x) + 4, hh = 6 + r() * 16 * (1 - Math.abs(x - 540) / 900), lean = (r() - .5) * 8;
      c.beginPath(); c.moveTo(x, yb); c.quadraticCurveTo(x + lean * .3, yb - hh * .6, x + lean, yb - hh); c.stroke();
    }
    /* cruz */
    var cx = 540, base = hill(540) + 6, top = 318, rot = (r() - .5) * .03;
    c.save(); c.translate(cx, base); c.rotate(rot); c.translate(-cx, -base);
    var pw = 34, ph = base - top, cb = top + 105, bw = 250, bh = 31;
    function beam(x0, y0, w, h, jit, vertical) {
      c.beginPath();
      var p = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], n = vertical ? 40 : 30;
      c.moveTo(x0 + (r() - .5) * jit, y0);
      for (var k = 1; k <= n; k++) { var t = k / n; c.lineTo(vertical ? x0 + w + (r() - .5) * jit : x0 + t * w, vertical ? y0 + t * h : y0 + h + (r() - .5) * jit); }
      for (k = n; k >= 0; k--) { t = k / n; c.lineTo(vertical ? x0 + (r() - .5) * jit : x0 + t * w, vertical ? y0 + t * h : y0 + (r() - .5) * jit); }
      c.closePath();
    }
    c.fillStyle = "#050302";
    beam(cx - pw / 2, top, pw, ph, 2.2, true); c.fill();
    beam(cx - bw / 2, cb, bw, bh, 2.2, false); c.fill();
    /* luz de contorno en el lado derecho/arriba (sol detras) */
    c.globalCompositeOperation = "lighter"; c.strokeStyle = "rgba(255,170,95,.55)"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(cx + pw / 2 + .5, top + 2); c.lineTo(cx + pw / 2 + .5, cb); c.moveTo(cx + pw / 2 + .5, cb + bh); c.lineTo(cx + pw / 2 + .5, base - 10); c.stroke();
    c.strokeStyle = "rgba(255,190,115,.5)"; c.beginPath(); c.moveTo(cx - bw / 2, cb - .5); c.lineTo(cx + bw / 2, cb - .5); c.moveTo(cx - pw / 2, top - .5); c.lineTo(cx + pw / 2, top - .5); c.stroke();
    c.strokeStyle = "rgba(255,150,80,.25)"; c.beginPath(); c.moveTo(cx - pw / 2 - .5, top + 4); c.lineTo(cx - pw / 2 - .5, cb); c.stroke();
    c.globalCompositeOperation = "source-over";
    /* vetas de madera sutiles */
    c.strokeStyle = "rgba(60,36,24,.35)"; c.lineWidth = 1;
    for (i = 0; i < 6; i++) { var gx = cx - pw / 2 + 4 + r() * (pw - 8); c.beginPath(); c.moveTo(gx, top + 10 + r() * 20); c.lineTo(gx + (r() - .5) * 4, cb - 4); c.stroke(); c.beginPath(); c.moveTo(gx, cb + bh + 6); c.lineTo(gx + (r() - .5) * 4, base - 20 - r() * 60); c.stroke(); }
    c.restore();
    /* neblina baja y partículas */
    u.haze(c, W, hill(300) + 40, 160, "120,70,50", .22);
    u.motes(c, W, 300, 800, 28, seed + 9, "255,200,140");
    fondoOscuro(c, W, H, "4,3,3", 740, .94);
    u.acabado(c, W, H, seed);
  };

  /* =====================================================  NOCHE  ===================================================== */
  PRO.escenas.noche = function (c, W, H, seed) {
    var r = u.rng(seed), hz = 715, mx = 700 + (r() - .5) * 60, my = 345 + (r() - .5) * 20;
    u.vgrad(c, 0, H, [[0, "#02040b"], [.12, "#050b1b"], [.25, "#0c1a33"], [.37, "#1d3354"], [.42, "#0b1424"], [.55, "#04070f"], [1, "#010204"]]);
    /* Via Lactea: banda diagonal */
    c.save(); c.translate(430, 330); c.rotate(-.62);
    blob(c, 0, 0, 950, 230, "110,140,200", .2, "lighter");
    blob(c, -150, 10, 650, 140, "190,170,200", .15, "lighter");
    blob(c, 220, -10, 500, 70, "150,170,220", .14, "lighter");
    blob(c, 40, 0, 500, 95, "225,220,235", .1, "lighter");
    /* estrellitas densas en la banda */
    for (var i = 0; i < 2600; i++) {
      var gx = (r() + r() + r() - 1.5) * 1000, gy = (r() + r() + r() - 1.5) * 150 * (1 - Math.abs(gx) / 1300) * 1.6;
      c.fillStyle = "rgba(" + (190 + r() * 60 | 0) + "," + (200 + r() * 55 | 0) + ",255," + (.1 + r() * r() * .5) + ")"; c.fillRect(gx, gy, 1 + r() * .8, 1 + r() * .8);
    }
    /* vetas de polvo oscuro */
    for (i = 0; i < 16; i++) blob(c, (r() - .5) * 900, (r() - .5) * 120, 70 + r() * 120, 14 + r() * 30, "3,6,14", .45);
    c.restore();
    /* estrellas */
    u.stars(c, W, 0, 690, 380, seed + 1);
    c.save(); c.globalCompositeOperation = "lighter";
    for (i = 0; i < 1100; i++) { var x = r() * W, y = r() * 690 * (.2 + .8 * Math.sqrt(r())), a = .15 + r() * r() * .55; c.fillStyle = "rgba(220,230,255," + a + ")"; c.fillRect(x, y, 1.1, 1.1); }
    for (i = 0; i < 7; i++) {
      x = r() * W; y = 40 + r() * 460; var s = 7 + r() * 11;
      u.glow(c, x, y, s, "190,210,255", .5);
      c.strokeStyle = "rgba(235,242,255,.35)"; c.lineWidth = .8; c.beginPath(); c.moveTo(x - s * 1.4, y); c.lineTo(x + s * 1.4, y); c.moveTo(x, y - s * 1.4); c.lineTo(x, y + s * 1.4); c.stroke();
      c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(x, y, 1.4, 0, TAU); c.fill();
    }
    c.restore();
    /* luna */
    u.glow(c, mx, my, 650, "90,130,200", .3);
    u.glow(c, mx, my, 300, "170,200,240", .45);
    u.glow(c, mx, my, 120, "225,238,255", .7);
    c.save(); c.beginPath(); c.arc(mx, my, 52, 0, TAU); c.clip();
    var mg = c.createRadialGradient(mx - 14, my - 14, 4, mx, my, 54); mg.addColorStop(0, "#fbfcff"); mg.addColorStop(.7, "#e3e9f5"); mg.addColorStop(1, "#b9c6de"); c.fillStyle = mg; c.fillRect(mx - 60, my - 60, 120, 120);
    for (i = 0; i < 12; i++) { var a = r() * TAU, d = Math.sqrt(r()) * 44; blob(c, mx + Math.cos(a) * d, my + Math.sin(a) * d, 10 + r() * 22, 10 + r() * 22, "120,140,175", .1); }
    var tg = c.createRadialGradient(mx + 18, my + 14, 30, mx + 30, my + 20, 80); tg.addColorStop(0, "rgba(10,20,45,0)"); tg.addColorStop(1, "rgba(10,20,45,.45)"); c.fillStyle = tg; c.fillRect(mx - 60, my - 60, 120, 120);
    c.restore();
    /* nubes finas */
    wisp(c, mx - 200, my + 90, 700, 30, "70,95,140", .07, seed + 5, "lighter");
    
    /* resplandor del horizonte */
    u.glow(c, W / 2, hz + 20, 780, "70,105,160", .3);
    /* montanas */
    var f1 = ridgeFn(seed + 11, 560, 190, .0035, 6), f2 = ridgeFn(seed + 12, 640, 140, .0055, 6), f3 = ridgeFn(seed + 13, 705, 70, .008, 5);
    function mont(f, c0, c1, top) { fillProfile(c, W, 0, f, c0, c1, top, hz + 2); }
    mont(f1, "#223858", "#16263f", 360);
    u.haze(c, W, 640, 160, "70,105,155", .22);
    mont(f2, "#14233b", "#0c1626", 480);
    u.haze(c, W, 690, 100, "60,95,145", .26);
    mont(f3, "#08101c", "#060b14", 640);
    /* lago: reflejo del cielo y las montanas */
    var lg = c.createLinearGradient(0, hz, 0, hz + 380); lg.addColorStop(0, "#1a2d4a"); lg.addColorStop(.12, "#0f1c32"); lg.addColorStop(.5, "#070d18"); lg.addColorStop(1, "#020407");
    c.fillStyle = lg; c.fillRect(0, hz, W, H - hz);
    c.save(); c.beginPath(); c.rect(0, hz, W, 420); c.clip(); c.globalAlpha = .55;
    function refl(f, col, k) { c.beginPath(); c.moveTo(0, hz); for (var x = 0; x <= W; x += 4) c.lineTo(x, hz + (hz - f(x)) * k + 2); c.lineTo(W, hz); c.closePath(); c.fillStyle = col; c.fill(); }
    refl(f1, "rgba(30,50,80,.5)", .45); refl(f2, "rgba(15,28,48,.9)", .8); refl(f3, "rgba(5,9,16,.95)", 1.1);
    c.restore();
    /* reflejo de la luna: rastro de destellos */
    c.save(); c.globalCompositeOperation = "lighter";
    blob(c, mx, hz + 130, 70, 150, "150,185,235", .22);
    for (i = 0; i < 160; i++) {
      var ty = hz + 6 + Math.pow(r(), 1.3) * 330, spread = 8 + (ty - hz) * .22, wv = 14 + r() * (40 + (ty - hz) * .25), tx = mx + (r() - .5) * spread * 2;
      var gl = c.createLinearGradient(tx - wv, 0, tx + wv, 0); gl.addColorStop(0, "rgba(190,215,255,0)"); gl.addColorStop(.5, "rgba(205,225,255," + (.1 + r() * .3) * (1 - (ty - hz) / 420) + ")"); gl.addColorStop(1, "rgba(190,215,255,0)");
      c.fillStyle = gl; c.fillRect(tx - wv, ty, wv * 2, 1 + r() * 2.2);
    }
    /* ondas tenues del cielo */
    for (i = 0; i < 90; i++) { ty = hz + 10 + r() * 360; tx = r() * W; wv = 30 + r() * 120; c.fillStyle = "rgba(90,130,190," + .03 * (1 - (ty - hz) / 400) + ")"; c.fillRect(tx, ty, wv, 1.3); }
    c.restore();
    /* orilla lejana con arboles pequenos */
    c.fillStyle = "#050a12"; c.beginPath(); c.moveTo(0, hz + 4);
    var sh = u.fbm1(seed + 14, 3);
    for (x = 0; x <= W; x += 3) c.lineTo(x, hz - 6 - sh(x * .03) * 12 - (x < 260 || x > 820 ? 18 : 0) * sh(x * .1));
    c.lineTo(W, hz + 6); c.closePath(); c.fill();
    /* pinos de primer plano */
    function pino(px, py, h, w, sd) {
      var rr = u.rng(sd), n = Math.round(h / 22);
      c.fillStyle = "#03060c"; c.beginPath(); c.moveTo(px - 3, py); c.lineTo(px - 2, py - h); c.lineTo(px + 2, py - h); c.lineTo(px + 3, py); c.closePath(); c.fill();
      for (var k = 0; k < n; k++) {
        var t = k / n, yy = py - h * (.08 + .92 * t), ww = w * (1 - t) * (.55 + rr() * .45) + 5, dr = 14 + rr() * 8;
        c.beginPath(); c.moveTo(px, yy - 24);
        c.lineTo(px - ww * .5, yy - 4 + dr * .3); c.lineTo(px - ww, yy + dr);
        c.lineTo(px - ww * .35, yy + dr * .35); c.lineTo(px, yy + dr * .8); c.lineTo(px + ww * .35, yy + dr * .35); c.lineTo(px + ww, yy + dr); c.lineTo(px + ww * .5, yy - 4 + dr * .3); c.closePath(); c.fill();
      }
    }
    c.save(); c.beginPath(); c.rect(0, 0, W, hz + 3); c.clip();
    var sdn = seed + 20; pino(70, 760, 470, 120, sdn); pino(185, 745, 330, 90, sdn + 1); pino(-10, 770, 560, 130, sdn + 2); pino(1000, 760, 400, 105, sdn + 3); pino(920, 750, 270, 80, sdn + 4); pino(1085, 770, 520, 125, sdn + 5);
    pino(340, 722, 120, 40, sdn + 6); pino(790, 722, 100, 36, sdn + 7); c.restore();
    /* luciernagas / motas */
    u.motes(c, W, 520, 760, 26, seed + 15, "170,200,255");
    u.haze(c, W, hz + 4, 90, "80,120,175", .2);
    fondoOscuro(c, W, H, "1,2,4", 740, .95);
    u.acabado(c, W, H, seed);
  };

  /* =====================================================  PALABRA  ===================================================== */
  PRO.escenas.palabra = function (c, W, H, seed) {
    var r = u.rng(seed), fx = 968, fy = 414;
    /* pared de fondo */
    u.vgrad(c, 0, H, [[0, "#0a0605"], [.2, "#140c08"], [.3, "#1c120b"], [.4, "#0f0907"], [1, "#030202"]]);
    u.glow(c, fx, fy, 900, "255,140,50", .35);
    u.glow(c, fx, fy, 420, "255,170,80", .35);
    /* bokeh de fondo */
    c.save(); c.globalCompositeOperation = "lighter";
    for (var i = 0; i < 46; i++) {
      var bx = fx - 900 + r() * 900 + (r() - .5) * 400, by = 80 + r() * 480, br = 18 + r() * 60, near = Math.max(0, 1 - Math.hypot(bx - fx, by - fy) / 800);
      bokeh(c, bx, by, br, r() < .7 ? "255,170,80" : "255,205,130", (.03 + r() * .07) * (.4 + near));
    }
    c.restore();
    /* mesa: superficie de madera */
    var ty = 590, tg = c.createLinearGradient(0, ty, 0, H); tg.addColorStop(0, "#2b1a0f"); tg.addColorStop(.25, "#1b0f08"); tg.addColorStop(1, "#050302");
    c.fillStyle = tg; c.fillRect(0, ty, W, H - ty);
    /* borde lejano mesa (brillo) */
    var eg = c.createLinearGradient(0, ty - 6, 0, ty + 10); eg.addColorStop(0, "rgba(255,170,90,0)"); eg.addColorStop(.5, "rgba(255,170,90,.07)"); eg.addColorStop(1, "rgba(255,170,90,0)"); c.fillStyle = eg; c.fillRect(0, ty - 6, W, 16);
    /* vetas */
    var gn = u.fbm1(seed + 3, 4);
    for (i = 0; i < 90; i++) {
      var gy = ty + 6 + Math.pow(r(), 1.2) * 900, ph = r() * 100, al = .05 + r() * .13, lw = .6 + (gy - ty) * .004 * r();
      c.strokeStyle = r() < .5 ? "rgba(0,0,0," + al * 1.4 + ")" : "rgba(150,90,45," + al * .7 + ")"; c.lineWidth = lw; c.beginPath();
      for (var x = -10; x <= W + 10; x += 20) { var yy = gy + (gn(x * .004 + ph) - .5) * (14 + (gy - ty) * .06); if (x < 0) c.moveTo(x, yy); else c.lineTo(x, yy); }
      c.stroke();
    }
    /* luz de la vela sobre la mesa */
    c.save(); c.beginPath(); c.rect(0, ty, W, H - ty); c.clip();
    blob(c, fx - 60, ty + 140, 760, 260, "255,150,60", .4, "lighter");
    blob(c, fx - 20, ty + 40, 330, 70, "255,190,110", .35, "lighter");
    c.restore();
    /* sombra de la biblia */
    blob(c, 520, 770, 470, 36, "0,0,0", .95); blob(c, 500, 775, 520, 80, "0,0,0", .9); blob(c, 440, 760, 460, 50, "0,0,0", .6);
    /* ---- candelabro ---- */
    var cbx = fx, cbt = 470, cbb = 700;
    var cg = c.createLinearGradient(cbx - 24, 0, cbx + 24, 0); cg.addColorStop(0, "#d8b98a"); cg.addColorStop(.3, "#a98458"); cg.addColorStop(.7, "#4a3320"); cg.addColorStop(1, "#150c07");
    c.fillStyle = cg; c.fillRect(cbx - 24, cbt, 48, cbb - cbt);
    c.fillStyle = "rgba(255,230,180,.2)"; c.fillRect(cbx - 24, cbt, 48, 5);
    c.fillStyle = "#2a1b0e"; c.beginPath(); c.ellipse(cbx, cbb + 4, 46, 11, 0, 0, TAU); c.fill(); var bg2 = c.createLinearGradient(cbx - 46, 0, cbx + 46, 0); bg2.addColorStop(0, "#5a3e1e"); bg2.addColorStop(.35, "#d9b46a"); bg2.addColorStop(1, "#2a1b0b"); c.fillStyle = bg2; c.beginPath(); c.ellipse(cbx, cbb, 44, 10, 0, 0, TAU); c.fill();
    c.fillStyle = "rgba(255,225,170,.35)"; c.beginPath(); c.moveTo(cbx - 20, cbt + 3); c.quadraticCurveTo(cbx - 18, cbt + 40, cbx - 14, cbt + 55); c.lineTo(cbx - 10, cbt + 3); c.fill();
    c.save(); c.globalCompositeOperation = "lighter"; var cg2 = c.createRadialGradient(cbx, cbt, 0, cbx, cbt, 60); cg2.addColorStop(0, "rgba(255,200,120,.7)"); cg2.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = cg2; c.fillRect(cbx - 60, cbt - 20, 120, 100); c.restore();
    c.fillStyle = "#e9cf9d"; c.beginPath(); c.ellipse(cbx, cbt, 24, 6, 0, 0, TAU); c.fill();
    c.fillStyle = "#0d0705"; c.fillRect(cbx - 1, cbt - 14, 2, 12);
    /* llama */
    u.glow(c, cbx, cbt - 38, 560, "255,150,60", .55);
    u.glow(c, cbx, cbt - 38, 150, "255,190,100", .8);
    c.save(); c.translate(cbx, cbt - 8);
    var fg = c.createLinearGradient(0, -78, 0, 0); fg.addColorStop(0, "rgba(255,170,60,0)"); fg.addColorStop(.25, "rgba(255,170,60,.85)"); fg.addColorStop(.65, "rgba(255,225,150,1)"); fg.addColorStop(1, "rgba(120,160,255,.8)");
    c.fillStyle = fg; c.beginPath(); c.moveTo(0, -80); c.bezierCurveTo(14, -48, 15, -22, 0, 0); c.bezierCurveTo(-15, -22, -14, -48, 0, -80); c.fill();
    c.fillStyle = "rgba(255,250,225,.95)"; c.beginPath(); c.moveTo(0, -42); c.bezierCurveTo(6, -28, 6, -14, 0, -5); c.bezierCurveTo(-6, -14, -6, -28, 0, -42); c.fill();
    c.restore();
    /* ---- Biblia ---- */
    function P(side, uu, v) { /* side -1 izq, 1 der; uu 0 lomo..1 borde exterior; v 0 lejos..1 cerca */
      var tl = side < 0 ? [[215, 538], [540, 592], [540, 716], [190, 748]] : [[870, 530], [540, 592], [540, 716], [892, 744]];
      var a = tl[1], b = tl[0], d = tl[2], e = tl[3];
      var x0 = a[0] + (b[0] - a[0]) * uu, y0 = a[1] + (b[1] - a[1]) * uu, x1 = d[0] + (e[0] - d[0]) * uu, y1 = d[1] + (e[1] - d[1]) * uu;
      var lift = -30 * Math.sin(Math.min(1, uu * 1.05) * Math.PI * .85) * (.55 + .45 * (1 - v)) - 12 * Math.sin(v * Math.PI) * uu;
      return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v + lift];
    }
    function poly(side, u0, u1, v0, v1, N) {
      c.beginPath(); var k, p;
      for (k = 0; k <= N; k++) { p = P(side, u0 + (u1 - u0) * k / N, v0); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
      for (k = 0; k <= N; k++) { p = P(side, u1, v0 + (v1 - v0) * k / N); c.lineTo(p[0], p[1]); }
      for (k = N; k >= 0; k--) { p = P(side, u0 + (u1 - u0) * k / N, v1); c.lineTo(p[0], p[1]); }
      for (k = N; k >= 0; k--) { p = P(side, u0, v0 + (v1 - v0) * k / N); c.lineTo(p[0], p[1]); }
      c.closePath();
    }
    /* cubierta de cuero (sobresale) */
    c.fillStyle = "#1a0d07"; c.beginPath();
    var lp = P(-1, 1, 0), rp = P(1, 1, 0), lq = P(-1, 1, 1), rq = P(1, 1, 1);
    c.moveTo(lp[0] - 22, lp[1] - 2); c.quadraticCurveTo(330, lp[1] - 36, 540, 580); c.quadraticCurveTo(760, rp[1] - 36, rp[0] + 22, rp[1] - 2);
    c.lineTo(rq[0] + 26, rq[1] + 30); c.quadraticCurveTo(540, 752, lq[0] - 26, lq[1] + 30); c.closePath();
    var lgr = c.createLinearGradient(100, 0, 980, 0); lgr.addColorStop(0, "#1d0e07"); lgr.addColorStop(.7, "#3a1e0f"); lgr.addColorStop(1, "#5a3218"); c.fillStyle = lgr; c.fill();
    c.save(); c.clip();
    for (var lq2 = 0; lq2 < 900; lq2++) { c.fillStyle = r() < .5 ? "rgba(0,0,0,.18)" : "rgba(160,100,60,.09)"; c.fillRect(100 + r() * 880, 500 + r() * 300, 1 + r() * 2.5, 1 + r() * 1.5); }
    var cl = c.createLinearGradient(0, 735, 0, 790); cl.addColorStop(0, "rgba(0,0,0,0)"); cl.addColorStop(1, "rgba(0,0,0,.5)"); c.fillStyle = cl; c.fillRect(100, 735, 900, 60);
    c.restore();
    c.strokeStyle = "rgba(255,170,90,.3)"; c.lineWidth = 1.5; c.stroke();
    /* bloques de paginas (grosor) */
    [-1, 1].forEach(function (s) {
      for (var k = 0; k < 7; k++) {
        c.beginPath(); var j, p; for (j = 0; j <= 30; j++) { p = P(s, j / 30, 1); p[1] += 2 + k * 2.4; j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
        for (j = 30; j >= 0; j--) { p = P(s, j / 30, 1); p[1] += 4.6 + k * 2.4; c.lineTo(p[0], p[1]); }
        c.closePath(); var sh = 205 - k * 6 - (s < 0 ? 40 : 0) + (r() * 14 | 0); c.fillStyle = "rgb(" + sh + "," + (sh - 28) + "," + (sh - 75) + ")"; c.fill();
      }
      c.beginPath(); for (var j2 = 0; j2 <= 30; j2++) { var pp = P(s, 1, j2 / 30); j2 ? c.lineTo(pp[0], pp[1]) : c.moveTo(pp[0], pp[1]); }
      for (j2 = 0; j2 <= 6; j2++) { pp = P(s, 1, 1); c.lineTo(pp[0] + (s * 3), pp[1] + 2 + j2 * 2.4 + 2); }
      c.fillStyle = "rgba(80,50,25,.6)"; c.fill();
    });
    /* paginas */
    [-1, 1].forEach(function (s) {
      poly(s, 0, 1, 0, 1, 28);
      var pg = c.createLinearGradient(540, 0, s < 0 ? 200 : 890, 0);
      if (s > 0) { pg.addColorStop(0, "#8d7143"); pg.addColorStop(.08, "#d0b27a"); pg.addColorStop(.4, "#f0d9a4"); pg.addColorStop(.8, "#f7e2ae"); pg.addColorStop(1, "#e8c98c"); }
      else { pg.addColorStop(0, "#5e4a2a"); pg.addColorStop(.08, "#9c8052"); pg.addColorStop(.4, "#bda06c"); pg.addColorStop(.8, "#cdb078"); pg.addColorStop(1, "#bfa166"); }
      c.fillStyle = pg; c.fill();
      c.save(); poly(s, 0, 1, 0, 1, 28); c.clip();
      /* sombra del lomo */
      var sg = c.createLinearGradient(540, 0, 540 + s * 110, 0); sg.addColorStop(0, "rgba(20,8,0,.75)"); sg.addColorStop(.5, "rgba(20,8,0,.25)"); sg.addColorStop(1, "rgba(20,8,0,0)"); c.fillStyle = sg; c.fillRect(Math.min(540, 540 + s * 110), 480, 110, 300);
      /* textura de papel */
      for (var q = 0; q < 70; q++) blob(c, 540 + s * r() * 400, 520 + r() * 220, 30 + r() * 60, 12 + r() * 30, r() < .5 ? "140,100,50" : "255,235,190", .06);
      /* texto: lineas */
      var rows = 19;
      for (var ro = 0; ro < rows; ro++) {
        var v = .1 + .8 * ro / (rows - 1), x0 = .1, pcur = x0, dash;
        c.strokeStyle = "rgba(45,28,14," + (.42 + r() * .12) + ")"; c.lineWidth = 1.7 - .6 * (1 - v);
        var endU = .88 - (ro % 7 == 6 ? .35 + r() * .2 : r() * .06);
        if (ro == 0) { endU = .5; }
        while (pcur < endU) {
          dash = .02 + r() * .05; var e = Math.min(endU, pcur + dash), a0 = P(s, pcur, v), a1 = P(s, e, v);
          c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.stroke(); pcur = e + .004 + r() * .006;
        }
      }
      /* curvatura: franja de luz y caida hacia el borde */
      var cv2 = c.createLinearGradient(540, 0, 540 + s * 360, 0); cv2.addColorStop(0, "rgba(255,240,200,0)"); cv2.addColorStop(.25, "rgba(255,240,200," + (s > 0 ? .16 : .06) + ")"); cv2.addColorStop(.6, "rgba(255,240,200,0)"); cv2.addColorStop(1, "rgba(30,12,0," + (s > 0 ? .1 : .3) + ")");
      c.fillStyle = cv2; c.fillRect(Math.min(540, 540 + s * 360), 480, 360, 300);
      c.restore();
    });
    /* hendidura central */
    var gp0 = P(1, 0, 0), gp1 = P(1, 0, 1); var cgx = c.createLinearGradient(520, 0, 560, 0); cgx.addColorStop(0, "rgba(10,4,0,0)"); cgx.addColorStop(.5, "rgba(10,4,0,.8)"); cgx.addColorStop(1, "rgba(10,4,0,0)");
    c.fillStyle = cgx; c.fillRect(520, gp0[1] - 4, 40, gp1[1] - gp0[1] + 10);
    /* brillo de la luz de vela en el borde de las paginas */
    c.save(); c.globalCompositeOperation = "lighter"; poly(1, 0, 1, 0, 1, 28); c.clip();
    blob(c, 880, 600, 360, 160, "255,170,80", .22); c.restore();
    /* marcapaginas */
    var rb = P(1, .05, 1); c.fillStyle = "#6e1018"; c.beginPath(); c.moveTo(rb[0] - 6, rb[1] - 20); c.lineTo(rb[0] + 8, rb[1] - 20); c.lineTo(rb[0] + 12, rb[1] + 70); c.lineTo(rb[0] + 2, rb[1] + 60); c.lineTo(rb[0] - 8, rb[1] + 72); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,160,120,.18)"; c.fillRect(rb[0] - 6, rb[1] - 18, 3, 80);
    /* ---- ambiente final ---- */
    u.motes(c, W, 120, 700, 70, seed + 7, "255,200,130");
    c.save(); c.globalCompositeOperation = "lighter"; for (i = 0; i < 6; i++) bokeh(c, 100 + r() * 500, 120 + r() * 300, 30 + r() * 70, "255,180,90", .04); c.restore();
    u.glow(c, fx, fy + 10, 90, "255,225,170", .5);
    fondoOscuro(c, W, H, "3,2,1", 740, .96);
    u.acabado(c, W, H, seed);
  };

  /* =====================================================  AMOR  ===================================================== */
  PRO.escenas.amor = function (c, W, H, seed) {
    var r = u.rng(seed), hx = 540, hy = 480;
    u.vgrad(c, 0, H, [[0, "#1a0610"], [.15, "#3a0f1c"], [.28, "#6e2230"], [.4, "#3a1219"], [.6, "#1a090c"], [1, "#050203"]]);
    u.glow(c, hx, hy, 900, "230,100,90", .45);
    u.glow(c, hx, hy, 520, "255,170,110", .5);
    u.glow(c, hx, hy, 220, "255,225,180", .4);
    /* bokeh grande de fondo */
    c.save(); c.globalCompositeOperation = "lighter";
    var cols = ["255,190,100", "255,140,130", "255,215,150", "240,120,140", "255,170,110"];
    for (var i = 0; i < 38; i++) {
      var a = r() * TAU, d = 120 + r() * 620, bx = hx + Math.cos(a) * d * 1.1, by = hy + Math.sin(a) * d * .75, br = 50 + r() * 160;
      bokeh(c, bx, by, br, cols[r() * cols.length | 0], .035 + r() * .07 * Math.max(.2, 1 - d / 800));
    }
    /* bokeh medianos */
    for (i = 0; i < 60; i++) {
      bx = r() * W; by = 60 + r() * 700; br = 14 + r() * 48;
      bokeh(c, bx, by, br, cols[r() * cols.length | 0], .05 + r() * .12 * (1 - Math.abs(by - hy) / 500 > 0 ? 1 - Math.abs(by - hy) / 500 : 0));
    }
    c.restore();
    /* corazon de luces */
    function hp(t, s) { return [hx + s * 16 * Math.pow(Math.sin(t), 3), hy - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + 10]; }
    c.save(); c.globalCompositeOperation = "lighter";
    for (i = 0; i < 64; i++) {
      var t = i / 64 * TAU, q = hp(t, 11.5), jx = (r() - .5) * 26, jy = (r() - .5) * 26, rr = 12 + r() * r() * 34;
      bokeh(c, q[0] + jx, q[1] + jy, rr, r() < .6 ? "255,200,130" : "255,160,160", .1 + r() * .16);
    }
    for (i = 0; i < 90; i++) {
      t = r() * TAU; var sc = 11.5 * Math.sqrt(r()); q = hp(t, sc);
      bokeh(c, q[0], q[1], 5 + r() * 16, "255,210,150", .03 + r() * .06);
    }
    for (i = 0; i < 30; i++) { t = i / 30 * TAU + r() * .1; q = hp(t, 11.5); u.glow(c, q[0] + (r() - .5) * 14, q[1] + (r() - .5) * 14, 6 + r() * 8, "255,235,200", .45); }
    c.restore();
    u.glow(c, hx, hy + 10, 300, "255,185,135", .22);
    c.save(); c.globalCompositeOperation = "lighter"; blob(c, hx, hy + 6, 760, 9, "255,205,150", .12); blob(c, hx, hy + 6, 300, 4, "255,240,215", .16); c.restore();
    /* velos de luz */
    wisp(c, 300, 300, 900, 100, "255,140,120", .07, seed + 2, "lighter");
    wisp(c, 800, 640, 900, 80, "255,170,110", .07, seed + 3, "lighter");
    u.motes(c, W, 100, 740, 90, seed + 5, "255,215,170");
    fondoOscuro(c, W, H, "8,2,4", 700, .95);
    u.acabado(c, W, H, seed);
  };
})();
/* Escenas cinematograficas C: pastor, arbol, paloma */
(function () {
  var PRO = window.PRO, u = PRO.u, TAU = Math.PI * 2, D2R = Math.PI / 180;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lp(a, b, t) { return a + (b - a) * t; }
  function mixc(a, b, t, al) { return "rgba(" + ((a[0] + (b[0] - a[0]) * t) | 0) + "," + ((a[1] + (b[1] - a[1]) * t) | 0) + "," + ((a[2] + (b[2] - a[2]) * t) | 0) + "," + (al == null ? 1 : al) + ")"; }
  function puff(c, x, y, r, rgb, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(" + rgb + "," + a + ")"); g.addColorStop(.5, "rgba(" + rgb + "," + a * .45 + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  /* nube volumetrica: base en sombra + masas iluminadas desplazadas hacia la luz */
  function cumulus(c, x, y, w, h, seed, lx, ly, lit, shade, a) {
    var R = u.rng(seed), P = [], i;
    for (i = 0; i < 46; i++) {
      var t = R() * TAU, rr = Math.sqrt(R()), px = x + Math.cos(t) * rr * w * .5, py = y + Math.sin(t) * rr * h * .5 * (Math.sin(t) > 0 ? .55 : 1);
      P.push([px, py, h * (.28 + R() * .38) * (1 - rr * .35)]);
    }
    P.sort(function (p, q) { return q[1] - p[1]; });
    for (i = 0; i < P.length; i++) puff(c, P[i][0], P[i][1], P[i][2] * 1.25, shade, a * .75);
    for (i = 0; i < P.length; i++) puff(c, P[i][0] + lx * P[i][2] * .38, P[i][1] + ly * P[i][2] * .38, P[i][2] * .8, lit, a * .8);
    for (i = 0; i < P.length; i += 2) puff(c, P[i][0] + lx * P[i][2] * .6, P[i][1] + ly * P[i][2] * .6, P[i][2] * .42, lit, a * .55);
    for (i = 0; i < P.length; i++) puff(c, P[i][0] + lx * P[i][2] * .85, P[i][1] + ly * P[i][2] * .85, P[i][2] * .24, lit, a * .7);
  }
  /* estela de bordes: contorno de colina relleno */
  function fillHill(c, W, H, f, g) { c.beginPath(); c.moveTo(0, H); for (var x = 0; x <= W; x += 4) c.lineTo(x, f(x)); c.lineTo(W, H); c.closePath(); c.fillStyle = g; c.fill(); }
  function foreFade(c, W, H, y0, a1, rgb) { rgb = rgb || "8,9,7"; var g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, "rgba(" + rgb + ",0)"); g.addColorStop(.08, "rgba(" + rgb + "," + (a1 * .45) + ")"); g.addColorStop(.2, "rgba(" + rgb + "," + (a1 * .8) + ")"); g.addColorStop(.5, "rgba(" + rgb + "," + a1 + ")"); g.addColorStop(1, "rgba(" + rgb + ",1)"); c.fillStyle = g; c.fillRect(0, y0, W, H - y0); }
  /* nube alargada (estrato): puffs elipticos muy anchos, sombra + luz */
  function streak(c, x, y, w, h, seed, lit, shade, a, lx, ly) {
    var R = u.rng(seed), n = 26, i, P = [];
    for (i = 0; i < n; i++) P.push([x + (R() - .5) * w * (1 - .0), y + (R() - .5) * h, w * (.1 + R() * .18), h * (.35 + R() * .5)]);
    function pf(px, py, rx, ry, rgb, al) { c.save(); c.translate(px, py); c.scale(1, ry / rx); var g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, "rgba(" + rgb + "," + al + ")"); g.addColorStop(.55, "rgba(" + rgb + "," + al * .4 + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)"); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); }
    for (i = 0; i < n; i++) pf(P[i][0], P[i][1] + P[i][3] * .35, P[i][2], P[i][3] * 1.6, shade, a * .8);
    for (i = 0; i < n; i++) pf(P[i][0] + (lx || 0) * P[i][2] * .2, P[i][1] - P[i][3] * .25 + (ly || 0), P[i][2] * .85, P[i][3] * 1.1, lit, a);
  }

  /* ============================== PASTOR ============================== */
  function sheep(c, x, y, s, face, R) {
    var rx = 31 * s, ry = 19 * s, i, bumps = [], n = 13, sdx = .85, sdy = -.5;
    c.save();
    c.fillStyle = "rgba(10,8,5,.35)"; c.beginPath(); c.ellipse(x, y + 1, rx * 1.05, 5 * s, 0, 0, TAU); c.fill();
    c.strokeStyle = "#1c1611"; c.lineWidth = 3.2 * s; c.lineCap = "round";
    var lg = [-.62, -.3, .3, .62];
    for (i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + lg[i] * rx, y - ry * .9); c.lineTo(x + lg[i] * rx + (i % 2 ? 1 : -1) * s, y + 3 * s); c.stroke(); }
    /* cabeza */
    var hx = x + face * (rx + 5 * s), hy = y - ry * 1.1;
    c.fillStyle = "#241c15"; c.beginPath(); c.ellipse(hx, hy + 4 * s, 8.5 * s, 6.5 * s, face * .5, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(hx - face * 6 * s, hy - 3 * s, 7 * s, 3 * s, -face * .5 + .3, 0, TAU); c.fill();
    c.strokeStyle = "rgba(255,214,150,.55)"; c.lineWidth = 1.2 * s; c.beginPath(); c.moveTo(hx - face * 6 * s, hy - 5.5 * s); c.lineTo(hx + face * 4 * s, hy - 3.5 * s); c.stroke();
    /* lana: cuerpo con volumen + vellones pequeños de bajo contraste */
    var bg = c.createLinearGradient(x + rx * .5, y - ry * 2.1, x - rx * .3, y + ry * .3); bg.addColorStop(0, "rgb(138,112,84)"); bg.addColorStop(.35, "rgb(70,58,47)"); bg.addColorStop(1, "rgb(24,20,17)");
    c.fillStyle = bg; c.beginPath(); c.ellipse(x, y - ry * 1.3, rx * .85, ry * .95, 0, 0, TAU); c.fill();
    for (i = 0; i < 26; i++) {
      var t = (i / 26) * TAU + R() * .2, bx = x + Math.cos(t) * rx * .84, by = y - ry * 1.3 + Math.sin(t) * ry * .95, r = (6 + R() * 3.5) * s;
      if (i % 3 == 0) { bx = x + (R() - .5) * rx * 1.2; by = y - ry * (1.2 + R() * .9); }
      bumps.push([bx, by, r]);
    }
    bumps.sort(function (a, b) { return a[1] - b[1]; });
    for (i = 0; i < bumps.length; i++) {
      var b = bumps[i], tt = cl((b[1] - (y - ry * 2)) / (ry * 2.2) + (x - b[0]) / rx * .12, 0, 1);
      var g = c.createRadialGradient(b[0] + b[2] * .35, b[1] - b[2] * .4, 0, b[0], b[1], b[2]);
      g.addColorStop(0, mixc([146, 118, 88], [30, 25, 21], tt, 1)); g.addColorStop(1, mixc([78, 64, 51], [20, 17, 14], tt, 1));
      c.fillStyle = g; c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); c.fill();
    }
    c.lineWidth = 1.3 * s; c.lineCap = "round";
    for (i = 0; i < bumps.length; i++) {
      var q = bumps[i]; if (q[1] > y - ry * 1.4 || q[0] < x - rx * .3) continue; c.strokeStyle = "rgba(255,222,160," + (.45 + R() * .4) + ")";
      c.beginPath(); c.arc(q[0], q[1], q[2] - .5, -1.9, -.1); c.stroke();
    }
    c.restore();
  }

  PRO.escenas.pastor = function (c, W, H, seed) {
    var R = u.rng(seed), i, x, y, sx = 690 + (R() - .5) * 80, sy = 590;
    c.fillStyle = "#0b0d09"; c.fillRect(0, H - 300, W, 300);
    c.save(); c.translate(0, -80);
    u.vgrad(c, 0, H, [[0, "#15263b"], [.09, "#233c56"], [.17, "#4a6a82"], [.24, "#93a4a8"], [.29, "#e1b98e"], [.34, "#f5cd95"], [.4, "#f5cd95"], [1, "#f5cd95"]]);
    u.glow(c, sx, sy, 1000, "255,190,120", .6);
    u.glow(c, sx, sy, 420, "255,214,150", .55);
    u.glow(c, sx, sy, 130, "255,240,200", .6);
    u.rays(c, sx, sy - 10, 16, 1600, .05, seed + 5, "255,214,160");
    /* nubes cinematograficas alargadas */
    for (i = 0; i < 9; i++) {
      var cy = 150 + i * 46 + R() * 30, cx = R() * W, cw = 600 + R() * 700, ch = 22 + R() * 26, near = 1 - cl(Math.abs(cx - sx) / 800, 0, 1), nr = (150 + near * 50) | 0;
      streak(c, cx, cy, cw, ch, seed + i * 7, "255," + (205 + near * 25 | 0) + "," + (160 + near * 40 | 0), "74,88,116", .3 + near * .25, (sx - cx) / 500, 0);
    }
    u.glow(c, sx, sy, 260, "255,232,180", .3);
    /* montañas lejanas con bruma */
    u.ridge(c, W, H, 640, 75, .0034, seed + 1, "#b39d88", "#90857a", 5);
    u.haze(c, W, 690, 130, "246,206,152", .6);
    u.ridge(c, W, H, 690, 62, .0052, seed + 2, "#8f8470", "#615a49", 5);
    /* arboles lejanos */
    var ft = u.fbm1(seed + 2, 5);
    function trees(n, x0, x1, yf, sc, col, rim) {
      for (var k = 0; k < n; k++) {
        var tx0 = x0 + R() * (x1 - x0), ty0 = yf(tx0) + 3, hh = (16 + R() * 20) * sc, ww = hh * (.55 + R() * .5);
        c.fillStyle = col; c.beginPath(); c.ellipse(tx0, ty0 - hh * .6, ww, hh * .6, 0, 0, TAU); c.ellipse(tx0 - ww * .5, ty0 - hh * .35, ww * .7, hh * .4, 0, 0, TAU); c.ellipse(tx0 + ww * .5, ty0 - hh * .38, ww * .7, hh * .4, 0, 0, TAU); c.fill();
        c.fillRect(tx0 - 1, ty0 - hh * .3, 2, hh * .35);
        c.strokeStyle = rim; c.lineWidth = 1.2; c.beginPath(); c.arc(tx0, ty0 - hh * .6, ww, -1.6, -.4); c.stroke();
      }
    }
    trees(46, 0, W, function (x) { return 690 - 62 * ft(x * .0052); }, .65, "rgba(86,78,58,.75)", "rgba(255,210,150,.35)");
    u.haze(c, W, 722, 120, "240,200,150", .5);
    var fm = u.fbm1(seed + 6, 4);
    function mid(x) { return 742 - 40 * fm(x * .004) - 24 * Math.exp(-Math.pow((x - 140) / 200, 2)); }
    var gm = c.createLinearGradient(0, 690, 0, 780); gm.addColorStop(0, "#6e6244"); gm.addColorStop(1, "#3a3826"); fillHill(c, W, H, mid, gm);
    trees(34, 0, 330, mid, .6, "rgba(40,40,26,.92)", "rgba(255,200,130,.5)");
    trees(26, 760, 1080, mid, .6, "rgba(40,40,26,.92)", "rgba(255,200,130,.5)");
    u.haze(c, W, 742, 70, "238,198,150", .35);
    u.glow(c, sx, 700, 500, "255,214,150", .25);
    /* colina principal */
    var fb = u.fbm1(seed + 3, 4);
    var bxS = 400 + (R() - .5) * 60;
    function crest(x) { return 706 - 74 * Math.exp(-Math.pow((x - bxS) / 400, 2)) - 26 * Math.exp(-Math.pow((x - 960) / 230, 2)) + 26 * (fb(x * .006) - .5); }
    var g = c.createLinearGradient(0, 610, 0, 1000); g.addColorStop(0, "#7a6636"); g.addColorStop(.3, "#4d4527"); g.addColorStop(.65, "#2a2b18"); g.addColorStop(1, "#0b0d09");
    fillHill(c, W, H, crest, g);
    /* luz rasante sobre la ladera */
    c.save(); c.globalCompositeOperation = "lighter";
    for (i = 0; i < 46; i++) {
      var d = 2 + i * 3.7 + (i % 3) * 3; c.strokeStyle = "rgba(255,196,120," + (.03 * (1 - i / 46)) + ")"; c.lineWidth = 2 + (i % 4); c.beginPath();
      for (x = 0; x <= W; x += 14) { var yy = crest(x) + d + Math.sin(x * .013 + i * 1.7) * 6 + Math.sin(x * .031 + i) * 3; if (x == 0) c.moveTo(x, yy); else c.lineTo(x, yy); }
      c.stroke();
    }
    c.restore();
    for (i = 0; i < 40; i++) {
      c.strokeStyle = "rgba(5,6,4," + (.02 + R() * .03) + ")"; c.lineWidth = 4 + R() * 8; c.beginPath(); y = crest(0) + 30 + i * 6;
      for (x = 0; x <= W; x += 20) { var y2 = crest(x) + 26 + i * 6 + Math.sin(x * .02 + i * 2) * 5; if (x == 0) c.moveTo(x, y2); else c.lineTo(x, y2); } c.stroke();
    }
    /* hierba rasante en el filo */
    c.lineCap = "round";
    for (i = 0; i < 1300; i++) {
      x = R() * W; y = crest(x) + R() * R() * 26; var hl = 6 + R() * 15, an = -Math.PI / 2 + (R() - .5) * .8 + .15;
      c.strokeStyle = "rgba(" + (230 + R() * 25 | 0) + "," + (170 + R() * 40 | 0) + "," + (90 + R() * 40 | 0) + "," + (.18 + R() * .4) + ")"; c.lineWidth = .8 + R() * 1.1;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * hl, y + Math.sin(an) * hl); c.stroke();
    }
    /* figuras: pastor + rebaño, ordenados por profundidad */
    var items = [], sbx = bxS + 24, sby = crest(sbx) + 7;
    items.push({ y: sby, t: 0 });
    var nS = 20 + (R() * 5 | 0);
    for (i = 0; i < nS; i++) {
      var ox = 80 + R() * 940; if (Math.abs(ox - sbx) < 75) ox += 150;
      var oy = crest(ox) + 16 + Math.pow(R(), 1.3) * 170; if (oy > 860) oy = 860 - R() * 20;
      items.push({ y: oy, x: ox, t: 1, s: .5 + (oy - 600) / 230, f: R() < .5 ? -1 : 1 });
    }
    items.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.t == 1) {
        /* niebla de profundidad sobre las ovejas lejanas */
        sheep(c, it.x, it.y, it.s, it.f, R);
        if (it.y < 690) u.haze(c, W, it.y, 60, "236,196,150", .14);
      } else shepherd(c, sbx, sby, R);
    }
    u.haze(c, W, 700, 100, "240,200,150", .16);
    c.restore();
    foreFade(c, W, H, 690, .92);
    /* hierba alta de primer plano a los lados (contraluz) */
    c.lineCap = "round";
    for (i = 0; i < 56; i++) {
      var side = i % 2 ? 1 : 0; x = side ? 1080 - R() * 150 : R() * 150; var by = 800 + R() * 40, hh = 40 + R() * 80, bend = (R() - .5) * 60;
      c.strokeStyle = "rgba(9,9,6,.92)"; c.lineWidth = 1.6 + R() * 1.6; c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x + bend * .2, by - hh * .6, x + bend, by - hh); c.stroke();
      c.strokeStyle = "rgba(255,190,110,.3)"; c.lineWidth = .8; c.beginPath(); c.moveTo(x + 1.2, by - hh * .55); c.quadraticCurveTo(x + bend * .4, by - hh * .8, x + bend + 1, by - hh); c.stroke();
    }
    foreFade(c, W, H, 790, .6);
    u.motes(c, W, 280, 760, 55, seed + 8, "255,226,170");
    u.acabado(c, W, H, seed);
  };

  function shepherd(c, bx, by, R) {
    var k = 1.05;
    function parts(ox, oy, fill) {
      c.save(); c.translate(bx + ox, by + oy); c.scale(k, k); c.fillStyle = fill; c.strokeStyle = fill; c.lineCap = "round"; c.lineJoin = "round";
      /* tunica */
      c.beginPath(); c.moveTo(-14, -194);
      c.bezierCurveTo(-38, -190, -44, -168, -47, -140); c.bezierCurveTo(-52, -100, -58, -52, -64, -4);
      c.quadraticCurveTo(-30, 8, 0, 4); c.quadraticCurveTo(34, 8, 62, -4);
      c.bezierCurveTo(56, -52, 52, -100, 47, -140); c.bezierCurveTo(44, -168, 38, -190, 14, -194); c.closePath(); c.fill();
      /* manto sobre el hombro */
      c.beginPath(); c.moveTo(-40, -176); c.bezierCurveTo(-30, -200, 30, -200, 40, -176); c.lineTo(34, -150); c.lineTo(-34, -150); c.closePath(); c.fill();
      /* cabeza con tocado */
      c.beginPath(); c.ellipse(0, -213, 19, 22, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-22, -208); c.quadraticCurveTo(-34, -186, -30, -170); c.lineTo(30, -170); c.quadraticCurveTo(34, -186, 22, -208); c.closePath(); c.fill();
      /* brazo y cayado */
      c.lineWidth = 13; c.beginPath(); c.moveTo(38, -176); c.lineTo(60, -124); c.stroke();
      c.lineWidth = 4.6; c.beginPath(); c.moveTo(63, 3); c.lineTo(61, -268); c.stroke();
      c.lineWidth = 4; c.beginPath(); c.moveTo(61, -268); c.bezierCurveTo(63, -292, 36, -298, 32, -276); c.stroke();
      c.beginPath(); c.arc(61, -124, 7, 0, TAU); c.fill();
      c.restore();
    }
    var rg = c.createLinearGradient(0, by - 320, 0, by); rg.addColorStop(0, "#ffe2ac"); rg.addColorStop(.5, "#d9a463"); rg.addColorStop(1, "#6f4a28");
    parts(2.5, -.6, rg);
    var dg = c.createLinearGradient(0, by - 320, 0, by); dg.addColorStop(0, "#15100c"); dg.addColorStop(.7, "#1c150e"); dg.addColorStop(1, "#33281c");
    var dh = c.createLinearGradient(bx - 60, 0, bx + 66, 0); dh.addColorStop(0, "rgba(10,8,6,1)"); dh.addColorStop(.6, "rgba(26,19,13,1)"); dh.addColorStop(1, "rgba(58,40,24,1)");
    parts(-1.6, .4, dh);
    c.save(); c.translate(bx, by); c.scale(k, k); c.lineCap = "round";
    for (var f = 0; f < 9; f++) { var fx = -40 + f * 10 + R() * 4, ft = -150 + R() * 40; c.strokeStyle = f > 5 ? "rgba(255,185,110,.1)" : "rgba(0,0,0,.3)"; c.lineWidth = 2 + R() * 2; c.beginPath(); c.moveTo(fx * .8, ft); c.quadraticCurveTo(fx * 1.1, ft * .4, fx * 1.25, -8); c.stroke(); }
    c.restore();
    /* sombra de contacto y bruma en los pies */
    c.fillStyle = "rgba(8,6,4,.4)"; c.beginPath(); c.ellipse(bx - 14, by + 5, 70, 7, 0, 0, TAU); c.fill();
    u.haze(c, 1080, by - 4, 36, "236,196,150", .25);
    for (var i = 0; i < 40; i++) {
      var gx = bx - 80 + R() * 170, an = -Math.PI / 2 + (R() - .5) * .7, hl = 8 + R() * 14;
      c.strokeStyle = "rgba(20,16,10,.8)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(gx, by + 6); c.lineTo(gx + Math.cos(an) * hl, by + 6 + Math.sin(an) * hl); c.stroke();
    }
  }

  /* ============================== ARBOL ============================== */
  PRO.escenas.arbol = function (c, W, H, seed) {
    var R = u.rng(seed), i, j, x, y, sx = 690 + (R() - .5) * 60, sy = 360;
    u.vgrad(c, 0, H, [[0, "#244458"], [.08, "#3e6279"], [.16, "#86a1a3"], [.23, "#e3c394"], [.3, "#f6d9a2"], [.4, "#f6d9a2"], [1, "#f6d9a2"]]);
    u.glow(c, sx, sy, 1000, "255,200,135", .65);
    u.glow(c, sx, sy, 420, "255,224,170", .6);
    u.glow(c, sx, sy, 130, "255,244,214", .6);
    for (i = 0; i < 8; i++) { var cy = 120 + i * 62 + R() * 40, cx = R() * W, nr = 1 - cl(Math.abs(cx - sx) / 800, 0, 1); streak(c, cx, cy, 600 + R() * 700, 22 + R() * 24, seed + i * 5, "255," + (210 + nr * 20 | 0) + "," + (165 + nr * 35 | 0), "80,96,120", .22 + nr * .22, (sx - cx) / 500, 0); }
    u.ridge(c, W, H, 610, 70, .0032, seed + 1, "#c3b095", "#a39482", 5);
    u.haze(c, W, 655, 120, "248,214,160", .6);
    u.ridge(c, W, H, 665, 55, .0048, seed + 2, "#9d9179", "#6e6753", 5);
    u.haze(c, W, 700, 100, "244,208,156", .5);
    /* colina del arbol */
    var fb = u.fbm1(seed + 3, 4), tx = 510 + (R() - .5) * 40;
    function hy(x) { return 716 - 52 * Math.exp(-Math.pow((x - tx) / 520, 2)) + 16 * (fb(x * .005) - .5); }
    var g = c.createLinearGradient(0, 640, 0, 900); g.addColorStop(0, "#8a7a3a"); g.addColorStop(.15, "#59502a"); g.addColorStop(.5, "#242715"); g.addColorStop(1, "#0a0c08");
    fillHill(c, W, H, hy, g);
    c.save(); c.globalCompositeOperation = "lighter";
    for (i = 0; i < 40; i++) { c.strokeStyle = "rgba(255,200,125," + (.07 * (1 - i / 40)) + ")"; c.lineWidth = 2 + i % 4; c.beginPath(); for (x = 0; x <= W; x += 14) { var yy = hy(x) + 3 + i * 3.4 + Math.sin(x * .012 + i) * 3; if (x == 0) c.moveTo(x, yy); else c.lineTo(x, yy); } c.stroke(); }
    c.restore();
    /* sombra alargada del arbol hacia el espectador */
    var by0 = hy(tx), sg = c.createRadialGradient(tx - 40, by0 + 40, 10, tx - 40, by0 + 40, 380); sg.addColorStop(0, "rgba(4,5,3,.75)"); sg.addColorStop(1, "rgba(4,5,3,0)");
    c.save(); c.translate(0, by0 + 40); c.scale(1.5, .38); c.translate(0, -(by0 + 40)); c.fillStyle = sg; c.fillRect(0, by0 - 400, W, 900); c.restore();
    /* arroyo */
    var sp = [], sw = [];
    for (i = 0; i <= 24; i++) { var tt = i / 24; sp.push([1140 - tt * 1240, 698 + tt * 66 + Math.sin(tt * 7 + 1) * 7]); sw.push(5 + tt * 22 + Math.sin(tt * 11) * 2); }
    c.beginPath(); c.moveTo(sp[0][0], sp[0][1] - sw[0]);
    for (i = 1; i < sp.length; i++) c.lineTo(sp[i][0], sp[i][1] - sw[i] * .6); for (i = sp.length - 1; i >= 0; i--) c.lineTo(sp[i][0], sp[i][1] + sw[i] * .6); c.closePath();
    var wg = c.createLinearGradient(0, 690, 0, 790); wg.addColorStop(0, "rgba(255,230,172,.95)"); wg.addColorStop(.5, "rgba(236,196,136,.85)"); wg.addColorStop(1, "rgba(90,72,54,.7)"); c.fillStyle = wg; c.fill();
    c.strokeStyle = "rgba(255,226,170,.5)"; c.lineWidth = 1.5; c.beginPath(); for (i = 0; i < sp.length; i++) { if (i == 0) c.moveTo(sp[i][0], sp[i][1] - sw[i] * .6); else c.lineTo(sp[i][0], sp[i][1] - sw[i] * .6); } c.stroke();
    c.save(); c.globalCompositeOperation = "lighter"; for (i = 0; i < 70; i++) { var k = R() * (sp.length - 1) | 0, px = sp[k][0], py = sp[k][1] + (R() - .5) * sw[k] * .8; c.fillStyle = "rgba(255,244,210," + (.25 + R() * .45) + ")"; c.fillRect(px, py, 8 + R() * 36, 1 + R() * 1.4); } c.restore();
    /* tronco */
    var trunkTop = 470, base = by0 + 12;
    function cx0(y) { return tx + 10 * Math.sin(y * .018) + (y - 560) * .02; }
    function hw(y) { var t = cl((y - trunkTop) / (base - trunkTop), 0, 1); return 30 + 22 * t + 46 * Math.pow(t, 6); }
    var tn = u.fbm1(seed + 11, 3), L = [], Rr = [];
    for (y = trunkTop - 20; y <= base; y += 6) { L.push([cx0(y) - hw(y) + (tn(y * .05) - .5) * 9, y]); Rr.push([cx0(y) + hw(y) + (tn(y * .05 + 40) - .5) * 9, y]); }
    c.save(); c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (i = 1; i < L.length; i++) c.lineTo(L[i][0], L[i][1]); for (i = Rr.length - 1; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]); c.closePath();
    var tg = c.createLinearGradient(tx - 80, 0, tx + 90, 0); tg.addColorStop(0, "#0b0805"); tg.addColorStop(.45, "#1c120b"); tg.addColorStop(.8, "#4a301a"); tg.addColorStop(.93, "#b17a42"); tg.addColorStop(1, "#f0b872"); c.fillStyle = tg; c.fill(); c.clip();
    for (i = 0; i < 300; i++) {
      var ux = (R() - .5) * 2, yy0 = trunkTop - 20 + R() * (base - trunkTop + 20), len = 20 + R() * 60, xx = cx0(yy0) + ux * hw(yy0);
      c.strokeStyle = ux > .35 ? "rgba(255,196,120," + (.08 + R() * .2) + ")" : "rgba(0,0,0," + (.25 + R() * .35) + ")"; c.lineWidth = .8 + R() * 2.6; c.beginPath(); c.moveTo(xx, yy0);
      for (j = 1; j <= 4; j++) c.lineTo(xx + Math.sin(yy0 * .1 + j + i) * 2.6 + ux * j * .8, yy0 + len * j / 4); c.stroke();
    }
    for (i = 0; i < 40; i++) { var yy1 = trunkTop + R() * (base - trunkTop), w1 = hw(yy1); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx0(yy1) - w1 * .9 * R(), yy1); c.lineTo(cx0(yy1) + w1 * .5 * R(), yy1 + (R() - .5) * 6); c.stroke(); }
    c.restore();
    /* ramas: recursion, recolecta anclas de follaje */
    var anchors = [];
    function branch(x0, y0, ang, len, w, dp) {
      var px = x0, py = y0, a = ang, segs = 6, wn;
      for (var s = 0; s < segs; s++) {
        a += (R() - .5) * .28 - (a < -Math.PI / 2 ? -.02 : .02) * (dp > 0 ? 1 : 0); wn = w * (1 - (s + 1) / segs * .4);
        var nx = px + Math.cos(a) * len / segs, ny = py + Math.sin(a) * len / segs;
        c.lineCap = "round"; c.strokeStyle = "#1a110a"; c.lineWidth = w * (1 - s / segs * .4); c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke();
        c.strokeStyle = "rgba(220,150,80,.45)"; c.lineWidth = Math.max(.8, w * .16); c.beginPath(); c.moveTo(px + w * .28, py - w * .1); c.lineTo(nx + wn * .28, ny - wn * .1); c.stroke();
        px = nx; py = ny;
      }
      if (dp >= 4) { anchors.push([px, py, a, dp]); return; }
      if (dp == 3) anchors.push([px, py, a, dp]);
      var nc = dp == 0 ? 3 : 2 + (R() < .5 ? 1 : 0);
      for (var k = 0; k < nc; k++) {
        var na = a + (k - (nc - 1) / 2) * (.5 + R() * .35) + (R() - .5) * .3;
        var ex = px + Math.cos(na) * len * .7, ey = py + Math.sin(na) * len * .7;
        var inside = Math.pow((ex - tx) / 410, 2) + Math.pow((ey - 350) / 200, 2) < 1;
        if (!inside) na = Math.atan2(350 - py, tx - px) + (R() - .5) * .8;
        branch(px, py, na, len * (.7 + R() * .06), w * .62, dp + 1);
      }
    }
    var nm = 6;
    for (i = 0; i < nm; i++) { var a0 = lp(-165, -15, (i + .5) / nm) * D2R + (R() - .5) * .2; branch(cx0(trunkTop - 10) + (i - 2.5) * 6, trunkTop - 10, a0, 130 + R() * 40 + (Math.abs(i - 2.5) < 1.2 ? 50 : 0), 26, 0); }
    /* follaje */
    var LC = [[8, 15, 10], [22, 38, 20], [62, 74, 32], [146, 128, 58], [236, 200, 120]];
    function leafCol(t, a) { t = cl(t, 0, .999) * 4; var k = t | 0, f = t - k; return mixc(LC[k], LC[k + 1], f, a); }
    var Cx = tx, Cy = 350;
    for (i = 0; i < 26; i++) { var t2 = R() * TAU, rr = Math.sqrt(R()); anchors.push([Cx + Math.cos(t2) * rr * 300, Cy + Math.sin(t2) * rr * 135 + 10, 0, 9]); }
    anchors.forEach(function (a) { a.z = a[1] * .5 + R() * 220 + (a[3] == 9 ? -80 : 0); });
    anchors.sort(function (p, q) { return p.z - q.z; });
    for (i = 0; i < anchors.length; i++) {
      var an = anchors[i], ax = an[0], ay = an[1], rad = 30 + R() * 24 + (an[3] == 9 ? 14 : 0);
      var dxs = sx - ax, dys = sy - ay, dl = Math.sqrt(dxs * dxs + dys * dys) || 1; dxs /= dl; dys /= dl;
      puff(c, ax, ay + 4, rad * 1.05, "8,16,8", .8);
      var big = an[3] == 9 ? 1.1 : 1, top = cl(1 - (ay - 230) / 330, 0, 1);
      for (j = 0; j < 62; j++) {
        var ra = Math.sqrt(R()) * rad, ta = R() * TAU, ox = Math.cos(ta) * ra, oy = Math.sin(ta) * ra * .8, ls = (5 + R() * 6) * big;
        var face = (ox / rad) * dxs + (oy / rad) * dys;
        var lit = cl(.14 + face * .34 + top * .16 + (R() - .5) * .3, 0, 1);
        c.fillStyle = leafCol(Math.pow(lit, 1.15), .96); c.beginPath(); c.ellipse(ax + ox, ay + oy, ls, ls * .45, R() * TAU, 0, TAU); c.fill();
      }
      for (j = 0; j < 20; j++) {
        var ra2 = Math.sqrt(R()) * rad * .95, ta2 = Math.atan2(dys, dxs) + (R() - .5) * 2.2, ox2 = Math.cos(ta2) * ra2 * .8, oy2 = Math.sin(ta2) * ra2 * .75 - 3, ls2 = 4 + R() * 5;
        c.fillStyle = leafCol(.5 + R() * .4 * (1 - ra2 / rad * .3), .9); c.beginPath(); c.ellipse(ax + ox2, ay + oy2, ls2, ls2 * .45, R() * TAU, 0, TAU); c.fill();
      }
    }
    /* luz filtrada: brillo a traves del follaje + huecos de cielo + rayos */
    u.glow(c, sx, sy, 520, "255,222,150", .3);
    for (i = 0; i < 80; i++) { var gx = Cx - 100 + R() * 420, gy = Cy - 130 + R() * 260; if (Math.pow((gx - Cx) / 300, 2) + Math.pow((gy - Cy) / 150, 2) < 1) puff(c, gx, gy, 3 + R() * 6, "255,232,170", .25 + R() * .45); }
    u.rays(c, sx, sy, 22, 1500, .075, seed + 4, "255,224,160");
    c.save(); c.globalCompositeOperation = "lighter";
    for (i = 0; i < 14; i++) { var ra3 = R() * .5 + .25, ang3 = (65 + R() * 50) * D2R, ox3 = sx - 200 + R() * 400, gg = c.createLinearGradient(ox3, 160, ox3 + Math.cos(ang3) * 640, 160 + Math.sin(ang3) * 640); gg.addColorStop(0, "rgba(255,226,160," + .09 * ra3 + ")"); gg.addColorStop(1, "rgba(255,226,160,0)"); c.fillStyle = gg; c.beginPath(); c.moveTo(ox3 - 10, 160); c.lineTo(ox3 + 12 + R() * 20, 160); c.lineTo(ox3 + Math.cos(ang3) * 640 + 60, 160 + Math.sin(ang3) * 640); c.lineTo(ox3 + Math.cos(ang3) * 640 - 60, 160 + Math.sin(ang3) * 640); c.closePath(); c.fill(); }
    c.restore();
    /* hierba de primer plano */
    c.lineCap = "round";
    for (i = 0; i < 900; i++) {
      x = R() * W; y = hy(x) + 4 + R() * R() * 60; var hl2 = 7 + R() * 18, an2 = -Math.PI / 2 + (R() - .5) * .8 + .12;
      var lowd = cl((y - hy(x)) / 60, 0, 1);
      c.strokeStyle = "rgba(" + (225 + R() * 30 | 0) + "," + (165 + R() * 40 | 0) + "," + (80 + R() * 40 | 0) + "," + ((.15 + R() * .4) * (1 - lowd * .7)) + ")"; c.lineWidth = .8 + R() * 1.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an2) * hl2, y + Math.sin(an2) * hl2); c.stroke();
    }
    u.haze(c, W, 715, 90, "240,200,150", .14);
    foreFade(c, W, H, 700, .97);
    for (i = 0; i < 50; i++) {
      var sd = i % 2; x = sd ? 1080 - R() * 160 : R() * 160; var bb = 800 + R() * 40, hh = 30 + R() * 60, bd = (R() - .5) * 60;
      c.strokeStyle = "rgba(10,10,6,.95)"; c.lineWidth = 1.6 + R() * 1.6; c.beginPath(); c.moveTo(x, bb); c.quadraticCurveTo(x + bd * .3, bb - hh * .55, x + bd, bb - hh); c.stroke();
      c.strokeStyle = "rgba(255,190,110,.3)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 1.5, bb - hh * .5); c.quadraticCurveTo(x + bd * .45, bb - hh * .75, x + bd + 1, bb - hh); c.stroke();
    }
    foreFade(c, W, H, 790, .6);
    u.motes(c, W, 200, 760, 34, seed + 8, "255,232,170");
    u.acabado(c, W, H, seed);
  };

  /* ============================== PALOMA ============================== */
  function dirv(a) { return [Math.cos(a), Math.sin(a)]; }
  function fcol(sh, a) { /* sh 0 = blanco luz, 1 = sombra azulada */ return "rgba(" + ((255 - sh * 88) | 0) + "," + ((252 - sh * 72) | 0) + "," + ((246 - sh * 44) | 0) + "," + (a == null ? 1 : a) + ")"; }
  function feather(L, x, y, ang, len, w1, w2, shBase, shTip, edge) {
    L.save(); L.translate(x, y); L.rotate(ang);
    L.beginPath(); L.moveTo(0, 0);
    L.bezierCurveTo(len * .2, -w1 * .75, len * .6, -w1 * 1.0, len * .92, -w1 * .5);
    L.quadraticCurveTo(len * 1.04, -w1 * .1, len * .98, w2 * .3);
    L.bezierCurveTo(len * .75, w2 * 1.0, len * .25, w2 * .85, 0, 0);
    var g = L.createLinearGradient(0, 0, len, 0); g.addColorStop(0, fcol(shBase)); g.addColorStop(.5, fcol((shBase + shTip) / 2)); g.addColorStop(1, fcol(shTip));
    L.fillStyle = g; L.fill(); L.strokeStyle = edge; L.lineWidth = 1.2; L.stroke();
    L.strokeStyle = "rgba(110,126,160,.3)"; L.lineWidth = 1; L.beginPath(); L.moveTo(len * .04, 0); L.lineTo(len * .96, w2 * .03); L.stroke();
    L.lineWidth = .8; L.strokeStyle = "rgba(120,136,170,.14)";
    for (var k = 1; k < 7; k++) { var bx = len * (.1 + k * .12); L.beginPath(); L.moveTo(bx, 0); L.lineTo(bx + len * .1, -w1 * (.55 - k * .04)); L.moveTo(bx, 0); L.lineTo(bx + len * .1, w2 * (.55 - k * .04)); L.stroke(); }
    L.restore();
  }
  function wing(L, S, arm, aLen, hLen, pLen, sLen, sc, sh, R, edge) {
    var d1 = dirv(arm), W1 = [S[0] + d1[0] * aLen * sc, S[1] + d1[1] * aLen * sc], hk = 14 * D2R, d2 = dirv(arm + hk), H1 = [W1[0] + d2[0] * hLen * sc, W1[1] + d2[1] * hLen * sc], i, n;
    /* secundarias (de fuera hacia dentro: las internas encima) */
    n = 11;
    for (i = 0; i < n; i++) { var t = i / (n - 1), b = [lp(W1[0], S[0], t * .92), lp(W1[1], S[1], t * .92)]; feather(L, b[0], b[1], arm + (74 + t * 40) * D2R + (R() - .5) * .05, sLen * sc * lp(1, .7, t * t), 15 * sc, 28 * sc, sh + .2, sh * .3, edge); }
    /* primarias: i=0 mas externa */
    n = 10;
    for (i = n - 1; i >= 0; i--) { var t2 = i / (n - 1), b2 = [lp(H1[0], W1[0], t2 * .85), lp(H1[1], W1[1], t2 * .85)]; feather(L, b2[0], b2[1], arm + hk + lp(-6, 66, Math.pow(t2, .9)) * D2R + (R() - .5) * .03, pLen * sc * lp(1, .72, Math.pow(t2, 1.6)) * (i == 0 ? .93 : 1), 11 * sc, 21 * sc, sh + .15, sh * .2, edge); }
    /* coberteras */
    var rows = [[.55, 13], [.36, 14], [.22, 15]];
    for (var r = 0; r < rows.length; r++) {
      for (i = 0; i < rows[r][1]; i++) {
        var t3 = i / (rows[r][1] - 1), b3 = [lp(W1[0], S[0], t3 * .95) + d1[0] * -r * 4, lp(W1[1], S[1], t3 * .95) + d1[1] * -r * 4];
        feather(L, b3[0], b3[1], arm + (70 + t3 * 45) * D2R + (R() - .5) * .08, sLen * sc * rows[r][0], 11 * sc, 17 * sc, sh + .1, sh * .15, edge);
      }
      for (i = 0; i < 9; i++) { var t4 = i / 8, b4 = [lp(H1[0], W1[0], t4), lp(H1[1], W1[1], t4)]; feather(L, b4[0], b4[1], arm + hk + lp(-4, 62, t4) * D2R, pLen * sc * rows[r][0] * .8, 8 * sc, 13 * sc, sh + .1, sh * .15, edge); }
    }
    /* alula */
    feather(L, W1[0], W1[1], arm - 28 * D2R, 60 * sc, 6 * sc, 9 * sc, sh, sh * .2, edge);
    return { W: W1, H: H1 };
  }
  function inBody(x, y) {
    function e(cx, cy, rx, ry, rot) { var dx = x - cx, dy = y - cy, ca = Math.cos(-rot), sa = Math.sin(-rot), px = dx * ca - dy * sa, py = dx * sa + dy * ca; return px * px / (rx * rx) + py * py / (ry * ry) < 1; }
    return e(540, 660, 148, 58, .2) || e(468, 650, 82, 62, .1) || e(434, 612, 38, 46, -.5);
  }

  PRO.escenas.paloma = function (c, W, H, seed) {
    var R = u.rng(seed), i, x, y, lx = 540, ly = 20;
    u.vgrad(c, 0, H, [[0, "#1b2f56"], [.07, "#2d4c7e"], [.15, "#456fa4"], [.25, "#6f92b8"], [.34, "#6a7ea6"], [.44, "#3b4468"], [.7, "#1a1d34"], [1, "#101224"]]);
    u.glow(c, lx, ly + 60, 1000, "255,232,196", .5);
    u.glow(c, lx, ly + 40, 460, "255,244,220", .6);
    u.glow(c, lx, ly + 20, 140, "255,252,240", .45);
    /* nubes altas */
    for (i = 0; i < 5; i++) { var cx = (i % 2 ? 900 : 180) + (R() - .5) * 300, cy = 260 + R() * 300; cumulus(c, cx, cy, 500 + R() * 300, 80 + R() * 40, seed + i, (lx - cx) / 700, -.8, "214,226,244", "110,130,176", .2); }
    /* rayos celestiales descendentes */
    c.save(); c.globalCompositeOperation = "lighter";
    for (i = 0; i < 60; i++) {
      var ang = (90 + (R() - .5) * 80) * D2R, w = .004 + R() * .016, len = 1300 + R() * 500, a = .03 + R() * .07, ox = lx + (R() - .5) * 140, oy = -40;
      var g = c.createLinearGradient(ox, oy, ox + Math.cos(ang) * len, oy + Math.sin(ang) * len); g.addColorStop(0, "rgba(255,244,214," + a + ")"); g.addColorStop(.6, "rgba(255,240,205," + a * .5 + ")"); g.addColorStop(1, "rgba(255,240,205,0)");
      c.fillStyle = g; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + Math.cos(ang - w) * len, oy + Math.sin(ang - w) * len); c.lineTo(ox + Math.cos(ang + w) * len, oy + Math.sin(ang + w) * len); c.closePath(); c.fill();
    }
    c.restore();
    /* bancos de nubes inferiores */
    for (i = 0; i < 5; i++) { cumulus(c, 90 + i * 240 + R() * 80, 790 + R() * 60, 560, 200, seed + 20 + i, .1, -1, "186,196,226", "52,58,96", .35); }
    for (i = 0; i < 3; i++) { cumulus(c, (i ? 960 : 120) + R() * 40, 660 + R() * 60, 520, 190, seed + 40 + i, i ? -.6 : .6, -.9, "236,242,252", "104,122,164", .32); }
    

    /* ---- paloma en capa aparte ---- */
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var L = cv.getContext("2d");
    var edge = "rgba(120,138,176,.55)", edgeF = "rgba(80,98,140,.6)";
    var S1 = [505, 650];
    /* ala lejana */
    wing(L, [492, 640], -113 * D2R, 160, 80, 215, 190, .95, .55, R, edgeF);
    /* cola */
    for (i = 0; i < 9; i++) { var ta = (-4 + i * 4.5) * D2R; feather(L, 650, 668, ta + .05, 235 - Math.abs(i - 4) * 6, 17, 22, .35, .1, edge); }
    /* cuerpo */
    var bg = L.createLinearGradient(0, 590, 0, 725); bg.addColorStop(0, "#fffdf8"); bg.addColorStop(.5, "#f1f0f2"); bg.addColorStop(1, "#aebad2");
    L.fillStyle = bg; L.beginPath(); L.ellipse(540, 660, 148, 58, .2, 0, TAU); L.fill();
    L.beginPath(); L.ellipse(468, 650, 82, 62, .1, 0, TAU); L.fill();
    L.beginPath(); L.ellipse(434, 612, 38, 46, -.5, 0, TAU); L.fill();
    /* plumas del pecho: escamas */
    L.lineCap = "round";
    for (i = 0; i < 700; i++) {
      x = 380 + R() * 330; y = 570 + R() * 160; if (!inBody(x, y)) continue; var sz = 7 + R() * 7;
      L.strokeStyle = "rgba(128,146,184," + (.1 + R() * .2) + ")"; L.lineWidth = 1; L.beginPath(); L.arc(x, y, sz, .25 * Math.PI, .8 * Math.PI); L.stroke();
    }
    /* cabeza */
    var hg = L.createRadialGradient(400, 570, 4, 405, 584, 36); hg.addColorStop(0, "#ffffff"); hg.addColorStop(.7, "#f6f5f6"); hg.addColorStop(1, "#c9d0e0");
    L.fillStyle = hg; L.beginPath(); L.arc(405, 584, 31, 0, TAU); L.fill();
    L.fillStyle = "#cdb9a2"; L.beginPath(); L.moveTo(376, 580); L.quadraticCurveTo(358, 586, 346, 595); L.quadraticCurveTo(364, 599, 378, 597); L.closePath(); L.fill();
    L.strokeStyle = "rgba(90,70,60,.6)"; L.lineWidth = 1; L.beginPath(); L.moveTo(376, 589); L.lineTo(352, 594); L.stroke();
    L.fillStyle = "#e7d6c8"; L.beginPath(); L.arc(378, 580, 4, 0, TAU); L.fill();
    L.fillStyle = "#c9d2e4"; L.beginPath(); L.arc(395, 577, 6.5, 0, TAU); L.fill();
    L.fillStyle = "#12141f"; L.beginPath(); L.arc(395, 577, 4, 0, TAU); L.fill();
    L.fillStyle = "rgba(255,255,255,.9)"; L.beginPath(); L.arc(394, 575.5, 1.2, 0, TAU); L.fill();
    /* ala cercana */
    L.globalCompositeOperation = "source-atop"; puff(L, 505, 668, 110, "84,104,170", .45); puff(L, 640, 690, 90, "84,104,170", .3); L.globalCompositeOperation = "source-over";
    wing(L, S1, -61 * D2R, 175, 85, 250, 215, 1, .12, R, edge);
    /* sombra y luz sobre la paloma */
    L.globalCompositeOperation = "source-atop";
    var lg = L.createLinearGradient(0, 230, 0, 470); lg.addColorStop(0, "rgba(255,246,222,.7)"); lg.addColorStop(1, "rgba(255,246,222,0)"); L.fillStyle = lg; L.fillRect(0, 200, W, 300);
    var dg = L.createLinearGradient(0, 600, 0, 760); dg.addColorStop(0, "rgba(90,110,170,0)"); dg.addColorStop(1, "rgba(70,86,150,.5)"); L.fillStyle = dg; L.fillRect(0, 600, W, 200);
    L.globalCompositeOperation = "source-over";
    /* halo y composicion */
    c.save(); c.shadowColor = "rgba(255,244,214,.8)"; c.shadowBlur = 45; c.drawImage(cv, 0, 0); c.shadowColor = "rgba(255,244,214,.6)"; c.shadowBlur = 14; c.drawImage(cv, 0, 0); c.restore();
    c.drawImage(cv, 0, 0);
    /* luz de borde: rayos que atraviesan la paloma */
    
    c.save(); c.globalCompositeOperation = "lighter";
    for (i = 0; i < 8; i++) { var ang2 = (92 + (R() - .5) * 40) * D2R, ox = 540 + (R() - .5) * 400, g2 = c.createLinearGradient(ox, 100, ox + Math.cos(ang2) * 700, 100 + Math.sin(ang2) * 700); g2.addColorStop(0, "rgba(255,244,214,.06)"); g2.addColorStop(1, "rgba(255,244,214,0)"); c.fillStyle = g2; c.beginPath(); c.moveTo(ox - 8, 100); c.lineTo(ox + 8, 100); c.lineTo(ox + Math.cos(ang2) * 700 + 50, 100 + Math.sin(ang2) * 700); c.lineTo(ox + Math.cos(ang2) * 700 - 50, 100 + Math.sin(ang2) * 700); c.closePath(); c.fill(); }
    c.restore();
    /* nubes frontales bajas */
    for (i = 0; i < 4; i++) cumulus(c, 150 + i * 270 + R() * 60, 830 + R() * 40, 520, 150, seed + 60 + i, 0, -1, "160,172,208", "40,46,86", .3);
    foreFade(c, W, H, 720, .93);
    u.motes(c, W, 180, 740, 60, seed + 8, "255,244,214");
    u.acabado(c, W, H, seed);
  };
})();
