/* Taranmış sayfa: leke temizliği + şema/fotoğraf bölgelerini ayırma.
   c: sayfanın çizildiği canvas, data: tesseract sonucu -> { L: satırlar, res: resim bölgeleri } */
// harf tanımanın bilinen karışıklıkları: "@Gittes" / "@ittes" / "QGittes" = Gittes, » = ”
const duzelt = s => s.replace(/^@(?=[A-Z])/, '').replace(/^@(?=[a-z]{2})/, 'G').replace(/^Q(?=[A-Z][a-z])/, '').replace(/»/g, '”');
const LEKE = /^[|:;.,·_~`'‘’*=«»\\/{}©®°¢¥§-]+$/;
function taramaDuzenle(c, data) {
  let L = [];
  for (const l of data.lines || []) {
    const g = l.words.filter(x => x.text.trim() && (x.confidence > 30 || /[A-Za-z]{2}|\d/.test(x.text))).map(x => ({ t: duzelt(x.text.trim()), g: x.confidence, b: x.bbox }));
    while (g.length > 1 && LEKE.test(g[0].t) && !(/^\.+$/.test(g[0].t) && (g[0].t.length > 1 || g[1].t[0] === '.'))) g.shift();
    while (g.length > 1 && LEKE.test(g.at(-1).t) && !(/^\.+$/.test(g.at(-1).t) && (g.at(-1).t.length > 1 || g.at(-2).t.endsWith('.')))) g.pop();
    if (!g.length || !/[A-Za-z0-9]/.test(g.map(x => x.t).join(''))) continue;
    const dip = l.baseline ? (l.baseline.y0 + l.baseline.y1) / 2 : l.bbox.y1;
    L.push({ g, h: Math.max(8, (l.rowAttributes?.row_height || l.bbox.y1 - l.bbox.y0) * .8), y0: l.bbox.y0, y1: dip });
  }
  const olc = l => {
    l.x0 = l.g[0].b.x0; l.x1 = l.g.at(-1).b.x1; l.alt = Math.max(...l.g.map(x => x.b.y1));
    l.n = l.g.reduce((a, x) => a + x.t.length, 0); l.gv = l.g.reduce((a, x) => a + x.g * x.t.length, 0) / l.n;
  };
  L.forEach(olc);
  const uzun = L.filter(l => l.n > 30), temel = uzun.length ? uzun : L;
  const oh = ort(temel.map(l => l.h)) || 24;
  const sol = uzun.length ? ort(uzun.map(l => l.x0)) : c.width * .15;
  const sag = uzun.length ? uzun.map(l => l.x1).sort((a, b) => a - b)[Math.floor(uzun.length * .8)] : c.width * .85;
  // sütun dışına taşan kısa lekeler; güvenle okunan ve satıra bitişik kelime (madde numarası, "The" gibi) leke değildir
  const leke = (x, ara) => x.t.length < 4 && (x.g < 80 || ara > oh * 3);
  for (const l of L) {
    while (l.g.length > 1 && l.g[0].b.x1 < sol - oh * .25 && leke(l.g[0], l.g[1].b.x0 - l.g[0].b.x1)) l.g.shift();
    while (l.g.length > 1 && l.g.at(-1).b.x0 > sag + oh * .5 && leke(l.g.at(-1), l.g.at(-1).b.x0 - l.g.at(-2).b.x1)) l.g.pop();
    olc(l); if (l.h < oh * 1.3) l.h = oh;
  }
  L = L.filter(l => !(l.n < 4 && l.gv < 80 && (l.x1 < sol - oh * .3 || l.x0 > sag + oh)));

  // yazı kutularının dışında kalan mürekkep = çizim
  const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data, O = 4;
  const sw = Math.ceil(W / O), sh = Math.ceil(H / O), M = new Uint8Array(sw * sh);
  const acik = l => l.g.some((x, i) => i && x.b.x0 - l.g[i - 1].b.x1 > oh * 2.2); // kelimeleri aralıklı satır: tablo ya da şema etiketi
  const duz = l => !acik(l) && ((l.n > 28 && l.gv > 72 && l.x1 - l.x0 > (sag - sol) * .55) || (l.gv > 78 && l.g.filter(x => /^[(“"‘']?[a-z]/.test(x.t)).length > 2)); // uzun satır ya da en az üç küçük harfli kelime (diyalog)
  for (const l of L) for (const x of l.g) if ((x.g > 55 && x.t.length > 1) || duz(l)) {
    const a = Math.max(0, Math.floor((x.b.x0 - 8) / O)), b = Math.min(sw, Math.ceil((x.b.x1 + 8) / O));
    for (let y = Math.max(0, Math.floor((x.b.y0 - 8) / O)); y <= (x.b.y1 + 8) / O && y < sh; y++) M.fill(1, y * sw + a, y * sw + b);
  }
  const xa = Math.floor(Math.max(W * .04, sol - oh * 3) / O), xb = Math.floor(Math.min(W * .96, sag + oh * 3) / O), bant = [];
  let b = null;
  for (let y = Math.floor(H * .05 / O); y < H * .96 / O; y++) {
    let n = 0;
    for (let x = xa; x < xb; x++) { if (M[y * sw + x]) continue; const i = (y * O * W + x * O) * 4; if (d[i] + d[i + 1] + d[i + 2] < 420) n++; }
    if (!n) continue;
    if (b && y * O - b.e < oh * 1.6) { b.e = y * O; b.n += n; } else bant.push(b = { a: y * O, e: y * O, n });
  }
  const aday = [], prose = L.filter(duz);
  for (const z of bant) {
    if (z.e - z.a < oh * 1.7 || z.n < 70) continue;
    let a = z.a - oh * .6, e = z.e + oh * .6;
    for (let t = 0; t < 3; t++) for (const l of L) // şemanın etiketleri
      if (!duz(l) && l.y1 > a - oh * .9 && l.y0 < e + oh * .9 && (l.x1 - l.x0 < (sag - sol) * .6 || acik(l))) { a = Math.min(a, l.y0 - 4); e = Math.max(e, l.alt + 4); }
    for (const l of prose) { // düz metin satırlarını resme katma
      const o = (l.y0 + l.y1) / 2;
      if (o < (a + e) / 2) a = Math.max(a, l.y1 + oh * .3); else e = Math.min(e, l.y0 - 2);
    }
    if (e - a < oh * 2) continue;
    const on = aday.at(-1);
    if (on && a - on.e < oh) on.e = Math.max(on.e, e); else aday.push({ y: a, e });
  }
  for (const r of aday) { // şemanın altında aralıklı etiketler sürüyorsa onları da al
    const alt = []; for (const l of L.filter(l => l.y0 >= r.e - 4).sort((p, q) => p.y0 - q.y0)) { if (duz(l) || aday.some(q => q !== r && l.alt > q.y && l.y0 < q.e)) break; alt.push(l); }
    const son = alt.findLastIndex(acik); if (son >= 0) r.e = Math.max(...alt.slice(0, son + 1).map(l => l.alt)) + 6;
  }
  const res = [];
  for (const r of aday) {
    const k = murekkep(c, r.y, r.e); if (!k) continue;
    // sütundan dışarı doğru, boşluk kalana kadar genişlet (kenar gölgesini alma)
    const dolu = x => { for (let y = k.y; y < k.y + k.h; y += 2) { const i = (y * W + x) * 4; if (d[i] + d[i + 1] + d[i + 2] < 420) return true; } return false; };
    let x0 = xa * O, x1 = xb * O;
    for (let x = x0, bos = 0; x > W * .02 && bos < oh * 1.2; x -= 2) if (dolu(x)) { x0 = x - 6; bos = 0; } else bos += 2;
    for (let x = x1, bos = 0; x < W * .98 && bos < oh * 1.2; x += 2) if (dolu(x)) { x1 = x + 6; bos = 0; } else bos += 2;
    x0 = Math.max(0, k.x, x0); x1 = Math.min(W, k.x + k.w, x1);
    if (x1 - x0 < oh * 4) continue;
    r.k = { x: x0, y: k.y, w: x1 - x0, h: k.h }; res.push(r);
  }
  const orta = l => (l.y0 + l.y1) / 2;
  L = L.filter(l => !res.some(r => orta(l) > r.y && orta(l) < r.e) && (l.gv > 45 || l.n > 20 || l.g.some(x => x.g > 60 && /[A-Za-z]{2}/.test(x.t)) || (l.gv > 35 && l.x0 > sol - oh && l.x1 < sag + oh * 2))).sort((p, q) => p.y0 - q.y0);
  return { res, L: L.map(l => ({ x0: l.x0, x1: l.x1, y0: l.y0, y1: l.y1, h: l.h, r: [[l.g.map((x, i) => i && x.t === '|' ? 'I' : x.t).join(' '), '']] })) };
}
