/* The measuring part of the photo check (photo-check.html).
   It looks only at the photo: how big the head is in the frame, how many pixels there are, how sharp it is, how even the light is and
   how busy the background is. It never judges a face, and none of the measurements depend on how light or dark someone's skin is.
   Photo = { data, width, height } like ImageData. Head = { x, y, h } in pixels: the middle of the head and its height from chin to top. */
const PhotoMetrics = (() => {
  const lum = (d, i) => .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2];
  /* one part of the photo as a small grey picture; NaN where it falls outside the photo */
  function grey(p, x0, y0, w, h, W, H) {
    const g = new Float32Array(W * H), n = Math.max(1, Math.min(4, Math.round(w / W)));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0, c = 0;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
        const sx = Math.floor(x0 + (x + (b + .5) / n) * w / W), sy = Math.floor(y0 + (y + (a + .5) / n) * h / H);
        if (sx >= 0 && sy >= 0 && sx < p.width && sy < p.height) { s += lum(p.data, (sy * p.width + sx) * 4); c++; }
      }
      g[y * W + x] = c ? s / c : NaN;
    }
    return g;
  }
  function blur(g, W, H) { // 3 by 3 average, twice
    let a = g;
    for (let k = 0; k < 2; k++) {
      const b = new Float32Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let s = 0, c = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && xx >= 0 && yy < H && xx < W) { const v = a[yy * W + xx]; if (v === v) { s += v; c++; } } }
        b[y * W + x] = c ? s / c : NaN;
      }
      a = b;
    }
    return a;
  }
  /* inside the face: a slightly smaller oval than the head, below the hair */
  const inFace = (u, v) => ((u - .5) / .36) ** 2 + ((v - .56) / .36) ** 2 <= 1; // u and v run from 0 to 1 across the head box
  const BOX = .76; // a head is about three quarters as wide as it is tall

  /* fine detail compared with coarser detail, so a low contrast photo isn't called blurry. Measured at the size a profile page shows. */
  function sharpness(p, head) {
    const H = 240, W = Math.round(H * BOX), g = grey(p, head.x - head.h * BOX / 2, head.y - head.h / 2, head.h * BOX, head.h, W, H), b1 = blur(g, W, H), b2 = blur(blur(b1, W, H), W, H);
    const fine = [], mid = [];
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (inFace(x / W, y / H)) { const i = y * W + x, f = Math.abs(g[i] - b1[i]), m = Math.abs(b1[i] - b2[i]); if (f === f && m === m) { fine.push(f); mid.push(m); } }
    /* only the places with real edges count (eyes, glasses, lips), so smooth skin doesn't lower the result */
    const cut = [...mid].sort((a, c) => c - a)[Math.floor(mid.length * .12)] || 0;
    let f = 0, m = 0; mid.forEach((v, i) => { if (v >= cut) { f += fine[i]; m += v; } });
    return m > 0 ? f / m : 0;
  }
  /* light on the left side of the face against the right, as a ratio of 1 or more, and which side is darker */
  function light(p, head) {
    const N = 60, w = head.h * BOX, lin = v => (v / 255) ** 2.2; let L = [], R = [], hot = 0, n = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x + .5) / N, v = (y + .5) / N; if (!inFace(u, v)) continue;
      const sx = Math.floor(head.x - w / 2 + u * w), sy = Math.floor(head.y - head.h / 2 + v * head.h); if (sx < 0 || sy < 0 || sx >= p.width || sy >= p.height) continue;
      const i = (sy * p.width + sx) * 4, l = lum(p.data, i); n++;
      if (p.data[i] > 250 && p.data[i + 1] > 246 && p.data[i + 2] > 240) hot++;
      if (u < .44) L.push(lin(l)); else if (u > .56) R.push(lin(l));
    }
    const mid = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0, l = mid(L) + .004, r = mid(R) + .004;
    return { ratio: Math.max(l, r) / Math.min(l, r), darker: l < r ? "left" : "right", hot: n ? hot / n : 0 };
  }
  /* the brightest parts of the whole photo. In a photo that is too dark even these are dim. */
  function brightest(p) {
    const h = new Uint32Array(256); let n = 0; const step = Math.max(1, Math.floor(Math.sqrt(p.width * p.height / 40000)));
    for (let y = 0; y < p.height; y += step) for (let x = 0; x < p.width; x += step) { h[Math.round(lum(p.data, (y * p.width + x) * 4))]++; n++; }
    let c = 0; for (let v = 255; v >= 0; v--) { c += h[v]; if (c >= n * .02) return v; } return 0;
  }
  /* how much is going on around the head: the average edge strength beside and above it */
  function background(p, head) {
    const S = 120, size = head.h * 1.9, x0 = head.x - size / 2, y0 = head.y - size * .5, g = blur(grey(p, x0, y0, size, size, S, S), S, S); let s = 0, n = 0;
    for (let y = 1; y < S * .66; y++) for (let x = 1; x < S - 1; x++) {
      const u = (x / S - .5) * 1.9, v = (y / S - .5) * 1.9; // in head heights from the middle of the head
      if ((u / .56) ** 2 + (v / .68) ** 2 < 1 || (v > .1 && Math.abs(u) < .62)) continue; // skip the head, hair and shoulders
      const i = y * S + x, d = Math.hypot(g[i + 1] - g[i - 1], g[i + S] - g[i - S]); if (d === d) { s += Math.min(d, 60); n++; }
    }
    return n > 60 ? s / n : null;
  }
  /* the best square: the head is 60 percent of the height, with a little more room below than above */
  function bestCrop(p, head) {
    let s = head.h / .6; s = Math.min(s, p.width, p.height);
    const x = Math.min(Math.max(head.x - s / 2, 0), p.width - s), y = Math.min(Math.max(head.y - s * .46, 0), p.height - s);
    return { x, y, s };
  }
  /* the square a website cuts by itself: the middle of the photo */
  const middleCrop = p => { const s = Math.min(p.width, p.height); return { x: (p.width - s) / 2, y: (p.height - s) / 2, s }; };
  function all(p, head) {
    const m = middleCrop(p), b = bestCrop(p, head), top = head.y - head.h / 2, chin = head.y + head.h / 2;
    const r = Math.max(...[[head.x, top], [head.x, chin], [head.x - head.h * .36, head.y], [head.x + head.h * .36, head.y]].map(([x, y]) => Math.hypot(x - (m.x + m.s / 2), y - (m.y + m.s / 2)))) / (m.s / 2); // over 1: the circle cuts into the head
    return { fill: head.h / m.s, cut: r > 1.02, side: Math.min(p.width, p.height), best: b, middle: m, bestFill: head.h / b.s, sharp: sharpness(p, head), light: light(p, head), bright: brightest(p), busy: background(p, head) };
  }
  return { all, bestCrop, middleCrop, sharpness, light, background, brightest };
})();
