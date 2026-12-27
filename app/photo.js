// Picture work done in the browser: find the head, blend the edited face back in,
// add the camera finish. A port of gigi/detail.py and gigi/finish.py.
const Photo = (() => {
  const tick = () => new Promise(r => setTimeout(r));
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), {width: Math.round(w), height: Math.round(h)});
  const ctx2d = c => {
    const g = c.getContext('2d', {willReadFrequently: true});
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    return g;
  };
  const toBlob = (c, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('The browser could not save the picture.')), 'image/jpeg', q));

  let ready;
  function loadFaces() {
    return ready ||= (async () => {
      await new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.js';
        s.onload = ok; s.onerror = () => no(new Error('The face finder did not load.'));
        document.head.append(s);
      });
      try { await faceapi.tf.setBackend('webgl'); } catch { await faceapi.tf.setBackend('cpu'); }
      await faceapi.tf.ready();
      const n = faceapi.nets;
      await Promise.all([n.tinyFaceDetector, n.faceLandmark68Net, n.faceRecognitionNet].map(x => x.loadFromUri('models')));
    })().catch(e => { ready = null; throw e; });
  }

  const FIND = () => new faceapi.TinyFaceDetectorOptions({inputSize: 608, scoreThreshold: .3});

  // Detector boxes are loose, so look twice: find the face, then measure it close up.
  async function look(img, withPrint) {
    await loadFaces();
    const k = Math.min(1, 1216 / Math.max(img.width, img.height)), c = canvas(img.width * k, img.height * k);
    ctx2d(c).drawImage(img, 0, 0, c.width, c.height);
    const main = all => {       // the largest of the confident finds
      const sure = .7 * Math.max(...all.map(d => (d.detection ?? d).score));
      return all.filter(d => (d.detection ?? d).score >= sure).sort((p, q) => (q.detection ?? q).box.area - (p.detection ?? p).box.area)[0];
    };
    const b = main(await faceapi.detectAllFaces(c, FIND()))?.box;
    if (!b) return null;
    const size = Math.max(b.width, b.height) / k * 2, x = (b.x + b.width / 2) / k - size / 2, y = (b.y + b.height / 2) / k - size / 2;
    const z = canvas(608, 608);
    ctx2d(z).drawImage(img, x, y, size, size, 0, 0, 608, 608);
    const near = faceapi.detectAllFaces(z, FIND()).withFaceLandmarks();
    const d = main(await (withPrint ? near.withFaceDescriptors() : near));
    if (!d) return null;
    const P = d.landmarks.positions, s = size / 608, X = P.map(q => q.x), brow = Math.min(...P.slice(17, 27).map(q => q.y));
    const chin = Math.max(...P.slice(0, 17).map(q => q.y)), left = Math.min(...X), top = brow - .42 * (chin - brow);
    return {box: {x: x + left * s, y: y + top * s, w: (Math.max(...X) - left) * s, h: (chin - top) * s}, print: d.descriptor};
  }
  const face = async img => (await look(img))?.box ?? null;                 // {x, y, w, h}
  const print = async img => (await look(img, true))?.print ?? null;        // 128 numbers; close means alike
  const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

  // A 4:5 box around the head, kept inside the picture.
  function headBox(f, W, H) {
    const w = Math.min(1.95 * f.w, W, H * .8), h = w * 1.25;
    const clamp = (v, hi) => Math.max(0, Math.min(v, hi));
    return {x: Math.round(clamp(f.x + f.w / 2 - w / 2, W - w)), y: Math.round(clamp(f.y + f.h / 2 - .48 * h, H - h)),
            w: Math.floor(w), h: Math.floor(h)};
  }

  // The crop as a JPEG under `limit` bytes, at the most detail that fits.
  async function crop(img, b, limit = 62000) {
    for (const w of [1200, 1000, 840, 700, 600, 500, 420, 340, 280]) {
      if (w > b.w * 1.15 && w > 280) continue;
      const c = canvas(w, w * 1.25);
      ctx2d(c).drawImage(img, b.x, b.y, b.w, b.h, 0, 0, c.width, c.height);
      for (const q of [.94, .88, .82]) { const out = await toBlob(c, q); if (out.size <= limit) return out; }
    }
    throw new Error('The face crop is too large to send.');
  }

  // Blurred brightness of a picture at a small size.
  function gray(img, w, h) {
    const c = canvas(w, h), g = ctx2d(c);
    g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    let a = new Float32Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = .299 * d[4 * i] + .587 * d[4 * i + 1] + .114 * d[4 * i + 2];
    for (let k = 0; k < 2; k++) {
      const b = a.slice();
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        b[i] = (4 * a[i] + 2 * (a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) + a[i - w - 1] + a[i - w + 1] + a[i + w - 1] + a[i + w + 1]) / 16;
      }
      a = b;
    }
    return a;
  }

  function solve(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
      if (Math.abs(A[i][i]) < 1e-9) return null;
      for (let r = i + 1; r < n; r++) {
        const f = A[r][i] / A[i][i];
        for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
        b[r] -= f * b[i];
      }
    }
    for (let i = n - 1; i >= 0; i--) { for (let c = i + 1; c < n; c++) b[i] -= A[i][c] * b[c]; b[i] /= A[i][i]; }
    return b;
  }

  // Find the small shift, turn and stretch that lays picture `b` on picture `a`.
  // Coordinates run -0.5..0.5 around the centre, so the answer fits any size.
  function align(a, b) {
    let p = [1, 0, 0, 0, 1, 0], score = 0;       // x' = p0 x + p1 y + p2,  y' = p3 x + p4 y + p5
    for (const [w, h] of [[80, 100], [160, 200], [320, 400]]) {
      const T = gray(a, w, h), I = gray(b, w, h);
      let gain = 1, bias = 0;
      for (let it = 0; it < 40; it++) {
        const A = Array.from({length: 8}, () => new Float64Array(8)), r = new Float64Array(8);
        let n = 0, st = 0, si = 0, stt = 0, sii = 0, sti = 0;
        for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
          const u = x / w - .5, v = y / h - .5;
          if (u * u / .1 + v * v / .1 > 1) continue;     // the face, not the loose hair around it
          const X = (p[0] * u + p[1] * v + p[2] + .5) * w, Y = (p[3] * u + p[4] * v + p[5] + .5) * h;
          const xi = Math.floor(X), yi = Math.floor(Y);
          if (xi < 1 || yi < 1 || xi > w - 3 || yi > h - 3) continue;
          const fx = X - xi, fy = Y - yi, i = yi * w + xi;
          const at = j => (I[j] * (1 - fx) + I[j + 1] * fx) * (1 - fy) + (I[j + w] * (1 - fx) + I[j + w + 1] * fx) * fy;
          const val = at(i), gx = gain * (at(i + 1) - at(i - 1)) / 2 * w, gy = gain * (at(i + w) - at(i - w)) / 2 * h;
          const t = T[y * w + x], e = t - gain * val - bias;
          const J = [gx * u, gx * v, gx, gy * u, gy * v, gy, val, 1];
          for (let q = 0; q < 8; q++) { r[q] += J[q] * e; for (let s = q; s < 8; s++) A[q][s] += J[q] * J[s]; }
          n++; st += t; si += val; stt += t * t; sii += val * val; sti += t * val;
        }
        if (n < 200) return {p, score: 0};
        score = (sti - st * si / n) / Math.sqrt((stt - st * st / n) * (sii - si * si / n) + 1e-9);
        for (let q = 0; q < 8; q++) for (let s = 0; s < q; s++) A[q][s] = A[s][q];
        const d = solve(A, r);
        if (!d) break;
        for (let q = 0; q < 6; q++) p[q] += d[q];
        gain += d[6]; bias += d[7];
        if (Math.max(...d.slice(0, 6).map(Math.abs)) < 2e-5) break;
      }
    }
    return {p, score};
  }

  const enlarge = (img, long = 3072) => {
    const k = Math.max(long / Math.max(img.width, img.height), 1), c = canvas(img.width * k, img.height * k);
    ctx2d(c).drawImage(img, 0, 0, c.width, c.height);
    return c;
  };

  // Feather the edited face into the enlarged photo. Returns false, leaving the photo
  // as it was, when the edit moved the head and blending would show a double edge.
  async function blend(out, edited, box, f, scale) {
    const [x, y, w, h] = [box.x, box.y, box.w, box.h].map(v => Math.round(v * scale));
    const roi = canvas(w, h); ctx2d(roi).drawImage(out, x, y, w, h, 0, 0, w, h);
    const {p, score} = align(roi, edited);
    if (score < .95) return {ok: false, score};
    await tick();
    // canvas draws edited -> photo, so use the inverse of the warp (photo -> edited), in pixels
    const [a, b, c, d, e, g] = p, det = a * e - b * d, ia = e / det, ib = -b / det, id = -d / det, ie = a / det;
    const nw = canvas(w, h), n2 = ctx2d(nw);
    n2.drawImage(edited, 0, 0, w, h);             // covers any sliver the shift leaves bare
    n2.setTransform(ia, id * h / w, ib * w / h, ie,
      w * (.5 - ia * (.5 + c) - ib * (.5 + g)), h * (.5 - id * (.5 + c) - ie * (.5 + g)));
    n2.drawImage(edited, 0, 0, w, h);
    const g1 = ctx2d(roi), R = g1.getImageData(0, 0, w, h), N = n2.getImageData(0, 0, w, h).data, D = R.data;
    const cx = (f.x + f.w / 2 - box.x) * scale, cy = (f.y + f.h / 2 - box.y) * scale;
    const rx = f.w * .56 * scale, ry = f.h * .56 * scale, soft = f.w * .16 * scale;
    const mask = new Float32Array(w * h), hist = [0, 1, 2].map(() => new Uint32Array(511));
    let ring = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const r = Math.hypot((i - cx) / rx, (j - cy) / ry), t = Math.max(0, Math.min(1, .5 + (1 - r) * Math.min(rx, ry) / (2 * soft)));
      const m = mask[j * w + i] = t * t * (3 - 2 * t);
      if (m > .1 && m < .6) { ring++; const k = 4 * (j * w + i); for (let q = 0; q < 3; q++) hist[q][D[k + q] - N[k + q] + 255]++; }
    }
    const shift = hist.map(q => { let s = 0, v = 0; while (v < 510 && (s += q[v]) < ring / 2) v++; return v - 255; });
    for (let k = 0; k < mask.length; k++) {
      const m = mask[k];
      if (m) for (let q = 0; q < 3; q++) D[4 * k + q] = D[4 * k + q] * (1 - m) + (N[4 * k + q] + shift[q]) * m;
    }
    g1.putImageData(R, 0, 0);
    ctx2d(out).drawImage(roi, x, y);
    return {ok: true, score};
  }

  // Lens and sensor: softer, darker corners, a hair of colour fringing, grain, rolled-off whites.
  async function finish(c, k = .35) {
    const w = c.width, h = c.height, g = ctx2d(c), im = g.getImageData(0, 0, w, h), D = im.data, S = new Uint8ClampedArray(D);
    const G = new Float32Array(1 << 18);
    for (let i = 0; i < G.length; i += 2) {
      const r = Math.sqrt(-2 * Math.log(1 - Math.random())), t = 2 * Math.PI * Math.random();
      G[i] = r * Math.cos(t); G[i + 1] = r * Math.sin(t);
    }
    const seed = n => Array.from({length: n}, () => Math.random() * G.length | 0), mod = G.length - 1;
    const row = seed(h + 2), tint = [0, 1, 2].map(() => seed((h >> 1) + 2));
    const grain = (x, y) => {      // lightly smeared, like a sensor after noise reduction
      const a = row[y] + x, b = row[y + 1] + x;
      return (G[a & mod] * .75 + (G[(a + 1) & mod] + G[b & mod]) * .42) * 1.05;
    };
    const grow = [1 / (1 + .0018 * k), 1 / (1 + .0009 * k), 1];
    const at = (X, Y, q) => {
      const x = Math.max(0, Math.min(w - 2, X | 0)), y = Math.max(0, Math.min(h - 2, Y | 0)), fx = X - x, fy = Y - y, i = 4 * (y * w + x) + q;
      return (S[i] * (1 - fx) + S[i + 4] * fx) * (1 - fy) + (S[i + 4 * w] * (1 - fx) + S[i + 4 * w + 4] * fx) * fy;
    };
    const v = [0, 0, 0];
    for (let y = 0; y < h; y++) {
      if (y % 256 === 0) await tick();
      for (let x = 0; x < w; x++) {
        const dx = 2 * x / w - 1, dy = 2 * y / h - 1, r = Math.sqrt((dx * dx + dy * dy) / 2), i = 4 * (y * w + x);
        const edge = Math.max(0, (r - .55) / .45) * .55 * k, dark = 1 - .1 * k * Math.pow(r, 2.2);
        for (let q = 0; q < 3; q++) {
          let s = q === 2 ? S[i + 2] : at(w / 2 + (x - w / 2) * grow[q], h / 2 + (y - h / 2) * grow[q], q);
          if (edge > .02 && x && y && x < w - 1 && y < h - 1) {
            const j = i + q, W = 4 * w;
            s += edge * ((4 * S[j] + 2 * (S[j - 4] + S[j + 4] + S[j - W] + S[j + W]) + S[j - W - 4] + S[j - W + 4] + S[j + W - 4] + S[j + W + 4]) / 16 - S[j]);
          }
          v[q] = s * dark;
        }
        const amp = 1.15 - .75 * (.299 * v[0] + .587 * v[1] + .114 * v[2]) / 255, n = grain(x, y) * 3.2 * k;
        for (let q = 0; q < 3; q++) {
          const s = v[q] + (n + G[(tint[q][y >> 1] + (x >> 1)) & mod] * 1.1 * k) * amp;
          D[i + q] = s > 235 ? 235 + (s - 235) * .55 : s;
        }
      }
    }
    g.putImageData(im, 0, 0);
    return tag(await toBlob(c, .92));
  }

  // The standard IPTC marker for AI-made pictures. Keep it: re-encoding would drop it silently.
  const XMP = 'http://ns.adobe.com/xap/1.0/\0<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/">' +
    '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" ' +
    'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta><?xpacket end="w"?>';
  async function tag(blob) {
    const b = new Uint8Array(await blob.arrayBuffer()), x = new TextEncoder().encode(XMP), n = x.length + 2;
    const cut = b[2] === 0xff && b[3] === 0xe0 ? 4 + (b[4] << 8 | b[5]) : 2;
    return new Blob([b.slice(0, cut), new Uint8Array([0xff, 0xe1, n >> 8, n & 255]), x, b.slice(cut)], {type: 'image/jpeg'});
  }

  return {loadFaces, face, print, distance, headBox, crop, enlarge, blend, finish, toBlob, canvas, align};
})();
