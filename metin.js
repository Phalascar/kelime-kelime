/* PDF sayfasını okunur paragraflara çevirir. Kelimelere dokunmaz; yalnızca satırları birleştirir. */
const SURUM = 8;
const LIG = { 'ﬁ': 'fi', 'ﬂ': 'fl', 'ﬀ': 'ff', 'ﬃ': 'ffi', 'ﬄ': 'ffl', 'ﬅ': 'st', 'ﬆ': 'st' };
const ligat = s => s.replace(/[ﬁﬂﬀﬃﬄﬅﬆ]/g, c => LIG[c]).replace(/ /g, ' ');
const ort = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };

/* pdf.js öğeleri -> satırlar */
function ogedenSatir(ogeler, stil, H) {
  const L = [];
  for (const o of ogeler) {
    if (!o.str) continue; const h = Math.hypot(o.transform[2], o.transform[3]) || o.height || 10;
    if (Math.abs(o.transform[1]) > Math.abs(o.transform[0]) * .3) continue; // dik yazı
    const x = o.transform[4], y = H - o.transform[5];
    let s = null; for (let i = L.length - 1; i >= 0 && i > L.length - 6; i--) if (Math.abs(L[i].y - y) < Math.min(h, L[i].h) * .45) { s = L[i]; break; }
    if (!s) { if (!o.str.trim()) continue; s = { y, h, p: [] }; L.push(s); }
    s.p.push({ x, w: o.width, t: ligat(o.str), s: stil(o.fontName), h }); if (o.str.trim().length > 2) s.h = Math.max(s.h * .999, h);
  }
  return L.sort((a, b) => a.y - b.y).map(s => {
    s.p.sort((a, b) => a.x - b.x); const r = []; let son = null;
    for (const p of s.p) {
      const ara = son && p.x - son > s.h * .13 && !/\s$/.test(r.at(-1)[0]) && !/^\s/.test(p.t) ? ' ' : '';
      if (r.length && (r.at(-1)[1] === p.s || !p.t.trim())) r.at(-1)[0] += ara + p.t; else r.push([ara + p.t, p.s]);
      son = p.x + p.w;
    }
    const d = s.p.filter(p => p.t.trim()); if (!d.length) return null;
    return { x0: d[0].x, x1: Math.max(...d.map(p => p.x + p.w)), y0: s.y - s.h * .8, y1: s.y + s.h * .2, h: s.h, r };
  }).filter(Boolean);
}
const yazi = s => s.r.map(x => x[0]).join('');

/* satırlar -> bloklar  {t:'p'|'h'|'g', r:[[metin,stil]]} */
function blokla(S, biliniyor, resimler = [], sec = {}) {
  const son = { bl: [], no: '', bas: '' }; S = S.filter(s => yazi(s).trim());
  // sayfa üstü/altı: numara + BÜYÜK HARFLİ bölüm adı
  const num = x => { let d = (x || '').replace(/[Il]/g, '1').replace(/[Oo]/g, '0').replace(/\D/g, ''); if (!sec.n) return d; while (d && Math.abs(+d - sec.n) > 12) d = d.slice(1); return d; };
  const bas = s => {
    const t = yazi(s).trim(); if (/^\d{1,4}$/.test(t)) return [num(t), ''];
    const m = t.match(/^(?:(\d[\dIlOo]{0,3}|[IlOo]{1,3}\d[\dIlOo]{0,2}|[IlOo]{2,3}(?=\s))?[^A-Za-z0-9]{0,6}(?:[a-z] )?)([A-Z][A-Z ,.'’&:!?-]{3,50}?)(?:[^A-Za-z0-9]{0,6}(?:[a-z] )?(\d[\dIlOo]{0,3}|[IlOo]{1,3}\d[\dIlOo]{0,2})?[^\w]{0,3})$/); if (!m) return null;
    const ad = m[2].trim(), no = m[1] || m[3]; if (no) { sec.adlar?.add(ad); return [num(no), ad]; }
    return sec.adlar?.has(ad) ? ['', ad] : null;
  };
  if (S.length > 2) {
    const b = bas(S[0]); if (b && (b[1] || S[1].y0 - S[0].y1 > S[0].h * .6)) { son.no = b[0]; son.bas = b[1]; S.shift(); }
    const c = bas(S.at(-1)); if (c && !c[1]) { son.no ||= c[0]; S.pop(); }
  }
  const govde = S.filter(s => yazi(s).length > 25), kume = govde.length > 3 ? govde : S;
  const H = ort(kume.map(s => s.h)) || 10, sag = kume.map(s => s.x1).sort((a, b) => a - b)[Math.floor(kume.length * .85)] || 0;
  const say = {}; for (const s of kume) { const k = Math.round(s.x0 / (H * .4)); say[k] = (say[k] || 0) + 1; }
  const sol = Number(Object.entries(say).sort((a, b) => b[1] - a[1])[0]?.[0] || 0) * H * .4;
  const ara = []; for (let i = 1; i < S.length; i++) { const d = S[i].y1 - S[i - 1].y1; if (d > H * .7 && d < H * 2.6) ara.push(d); }
  const G = ort(ara) || H * 1.3;
  const kalin = s => s.r.every(x => !x[0].trim() || x[1].includes('b')), buyuk = s => { const t = yazi(s); return /[A-Z]{3}/.test(t) && t === t.toUpperCase() && t.length < 70; };
  const basMi = s => { const t = yazi(s).trim(); return t.length < 90 && /[A-Za-z]{2}/.test(t) && (s.h > H * 1.22 || (kalin(s) && !/[.,;]$/.test(t) && t.length < 70) || (buyuk(s) && t.split(/\s+/).length <= 10 && s.x1 < sag - H * 2 && !/[.,]$/.test(t))); };
  let p = null, once = null, ilk = true; const R = resimler.slice().sort((a, b) => a.y - b.y);
  const bitir = () => { if (p) { if (p.t === 'p' && p.m > sol + H * 2.2) p.k = 1; delete p.m; for (const x of p.r) x[0] = x[0].replace(/\s+/g, ' '); p.r = p.r.filter(x => x[0]); if (p.r.length) son.bl.push(p); } p = null; };
  for (const s of S) {
    while (R.length && R[0].y <= s.y0 + H * .5) { bitir(); son.bl.push({ t: 'g', img: R.shift().img }); once = null; }
    const b = basMi(s); let yeni = !p || !once;
    if (!yeni) {
      const d = s.y1 - once.y1, oncekiT = yazi(once).trim();
      if (b !== (p.t === 'h')) yeni = true;
      else if (b) yeni = d > Math.max(G, s.h) * 1.7;
      else if (d > G * 1.42) yeni = true;
      else if (s.x0 > once.x0 + H * .75) yeni = !(once.x1 - once.x0 < H * 3 && /^[•\d]/.test(oncekiT)) && !(/^\s*(?:\d{1,2}\.|[•—-])\s/.test(oncekiT) && ilk);
      else if (s.x0 < once.x0 - H * .75) yeni = !ilk;
      else if (once.x1 < sag - (sag - sol) * .18 && /[.!?:”"’')\]]$/.test(oncekiT)) yeni = true;
    }
    // ilk satırı kısa kalmış, noktasız, ardından büyük harfle devam eden satır = ara başlık
    if (!yeni && !b && p.t === 'p' && ilk && once.x1 < sag - (sag - sol) * .25 && once.x0 < sol + H && !/[.,;:!?—”"’'-]$/.test(yazi(once).trim()) && /^[“"‘']?[A-Z0-9]/.test(yazi(s).trim()) && yazi(s).length > 30 && yazi(once).trim().split(/\s+/).length < 10) { p.t = 'h'; yeni = true; }
    if (yeni) { bitir(); p = { t: b ? 'h' : 'p', r: s.r.map(x => [x[0], x[1]]) }; p.m = s.x0; ilk = true; once = s; p.r[0][0] = p.r[0][0].trimStart(); continue; }
    p.m = Math.min(p.m, s.x0);
    // satır sonu tiresi
    const e = p.r.at(-1), m = e[0].match(/([A-Za-zÀ-ÿ’']+)[-­]\s*$/), n = s.r[0][0].match(/^\s*([a-zà-ÿ’']+)/); let ek = ' ';
    if (m && n) { const tam = m[1] + n[1]; const ayri = !biliniyor(tam) && biliniyor(m[1]) && biliniyor(n[1]) && m[1].length > 2; e[0] = e[0].replace(/[-­]\s*$/, ayri ? '-' : ''); ek = ''; }
    else if (/[—–-]\s*$/.test(e[0]) && /\S[—–-]\s*$/.test(e[0])) { ek = ''; e[0] = e[0].trimEnd(); }
    else e[0] = e[0].trimEnd();
    s.r.forEach((x, i) => { const t = i ? x[0] : ek + x[0].trimStart(); if (p.r.at(-1)[1] === x[1]) p.r.at(-1)[0] += t; else p.r.push([t, x[1]]); });
    ilk = false; once = s;
  }
  bitir(); for (const r of R) son.bl.push({ t: 'g', img: r.img });
  return son;
}
/* cümleyi bulur: metin içindeki konumu saran cümle */
function cumleBul(t, i) {
  const KIS = /(?:\b(?:Mr|Mrs|Ms|Dr|St|vs|etc|e\.g|i\.e|Jr|Sr|No|INT|EXT)|\b[A-Z])\.$/; let a = 0, b = t.length;
  for (const m of t.matchAll(/[.!?…]+[”"’')\]]*\s+(?=[“"‘'(\[]?[A-Z0-9])/g)) { const s = m.index + m[0].length; if (KIS.test(t.slice(0, m.index + 1))) continue; if (s <= i) a = s; else { b = s; break; } }
  return [a, b];
}
if (typeof module !== 'undefined') module.exports = { ogedenSatir, blokla, cumleBul };
