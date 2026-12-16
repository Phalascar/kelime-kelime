{
const U = window.KKO || null; // telefona kurulan sürümde uygulama.js tanımlar
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const I = { x: 'M6 6l12 12M18 6L6 18', ses: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 010 6M18 6.500a8 8 0 010 11', arti: 'M12 5v14M5 12h14', tik: 'M5 12.500l4.500 4.500L19 7.500', cop: 'M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13', kalem: 'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z', imza: 'M7 4h10v16l-5-4-5 4z', resim: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4' };
const ik = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const say = n => n.toLocaleString('tr-TR');
const yerel = { al(k, v) { try { return JSON.parse(localStorage.getItem('kk.' + k)) ?? v; } catch { return v; } }, koy(k, v) { try { localStorage.setItem('kk.' + k, JSON.stringify(v)); } catch { } } };
let tostT; function tost(m, ad, f) { const t = $('#tost'); t.innerHTML = `<span>${esc(m)}</span>` + (ad ? `<button>${esc(ad)}</button>` : ''); t.classList.add('acik'); if (ad) $('button', t).onclick = () => { t.classList.remove('acik'); f(); }; clearTimeout(tostT); tostT = setTimeout(() => t.classList.remove('acik'), ad ? 6000 : 2600); }

/* ---------- sözlük ---------- */
const S = new Map(), OBEK = new Set(); let sozHazir;
const sozYukle = () => sozHazir ??= fetch('sozluk.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(a => { for (const [w, k, ...d] of a) { S.set(w, [k, d]); if (w.includes(' ')) OBEK.add(w.toLowerCase()); } }).catch(e => { sozHazir = null; throw e; });
const var_mi = k => S.has(k);
const kokBellek = new Map();
function kok(h) { const k = h.toLowerCase().replace(/[’‘]/g, "'"); if (kokBellek.has(k)) return kokBellek.get(k); const L = hepsi(k); const r = L[0]?.kok ?? k.replace(/'s$/, ''); kokBellek.set(k, r); return r; }
function hepsi(h) { // olası kökler; düzensiz biçimlerde önce asıl fiil
  h = h.replace(/[’‘]/g, "'"); const m = h.match(/^(.+?)(n't|'ll|'ve|'re|'d|'m|'s|')$/i); if (m && !S.get(h.toLowerCase())?.[0]) { const g = m[2].toLowerCase(), on = g === "n't" ? ({ ca: 'can', wo: 'will', sha: 'shall' }[m[1].toLowerCase()] || m[1]) : m[1]; const L = on === 'I' || on === 'i' ? [{ kok: 'I', not: '' }] : hepsi(on).map(o => ({ ...o })); if (L.length) L[0].kisa = `${on === 'i' ? 'I' : on} ${KEK[g]}`; return L; }
  const ks = kokler(h), out = [], d = ks[0], duz = Object.hasOwn(DUZENSIZ, d) && var_mi(DUZENSIZ[d]); if (d === 'i') return [{ kok: 'I', not: '' }];
  const kars = /^(better|best|worse|worst|more|most|less|least|us|me|him|her|them|my|our|his|their|its|your|these|those|an)$/.test(d); if (duz && !kars) out.push({ kok: DUZENSIZ[d], not: '' });
  for (const k of ks) if (var_mi(k) && !out.some(o => o.kok === k) && !/^\(bak\.?\)/.test(kisalt(k)) && (k === d || k.length > 2 || /^(go|do|be)$/.test(k))) out.push({ kok: k, not: '' });
  if (!out.length) { const r = bul(h, var_mi); if (r) out.push(r); }
  if (!duz) out.sort((a, b) => !S.get(a.kok)?.[0] - !S.get(b.kok)?.[0]);
  return out.slice(0, kars ? 1 : 2);
}
const KEK = { "n't": '+ not (olumsuz)', "'ll": '+ will (gelecek zaman)', "'ve": '+ have', "'re": '+ are', "'d": '+ would ya da had', "'m": '+ am (ben …-im)', "'s": "+ is ya da has; isimden sonra iyelik eki: -(n)in", "'": "+ iyelik eki: -(n)in" };
const kisalt = k => { const e = S.get(k); if (!e) return ''; if (e[0]) return e[0]; return (e[1][0] || '').split('; ').slice(0, 3).join('; ').slice(0, 110); };

/* ---------- saklama: defter + kaldığın yer ---------- */
const V = yerel.al('veri', {}); let db = null, uid = null, kuyruk = new Map(), yaziyor = false;
const kaydet = (id, o) => { V[id] = { ...V[id], ...o, g: Date.now() }; yerel.koy('veri', V); kuyruk.set(id, 1); if (id.startsWith('b_')) yerT ||= setTimeout(() => { yerT = 0; gonder(); }, 12000); else gonder(); }; let yerT = 0; // kaldığın yer en sık 12 saniyede bir buluta gider
async function gonder() { if (!db || yaziyor) return; yaziyor = true; try { while (kuyruk.size) { const id = kuyruk.keys().next().value; kuyruk.delete(id); try { await db.doc(`data/users/${uid}/${id}`).set(JSON.parse(JSON.stringify(V[id]))); } catch (e) { kuyruk.set(id, 1); await new Promise(r => setTimeout(r, e?.code === 'rate_limited' ? 20000 : 8000)); if (++gonder.h > 5) { gonder.h = 0; break; } } } } finally { yaziyor = false; } } gonder.h = 0;
async function baglan() {
  const c = window.claude; if (!c?.use) return;
  c.use('sample').then(s => { claudeSor = s; if ($('#kelime').classList.contains('acik')) kelimeCiz(); });
  c.use('tts').then(t => { tts = t; });
  try { const [d, u] = await Promise.all([c.use('db'), c.use('user')]); if (!d || !u) return; uid = await u.id(); if (!uid) return; db = d;
    let ilk = true; db.collection(`data/users/${uid}`).onSnapshot(s => {
      let deg = false; const var_ = new Set(); for (const x of s.docs) { var_.add(x.id); const v = x.data(); if (v && (v.g || 0) > (V[x.id]?.g || 0)) { V[x.id] = { ...v }; deg = true; } else if (V[x.id] && (V[x.id].g || 0) > (v?.g || 0)) kuyruk.set(x.id, 1); }
      if (ilk && !s.metadata?.fromCache) { ilk = false; for (const id in V) if (!var_.has(id)) kuyruk.set(id, 1); }
      if (deg) { yerel.koy('veri', V); yenile(); } gonder();
    }, () => { });
  } catch { }
}
const kelimeler = () => Object.entries(V).filter(([k, v]) => k.startsWith('k_') && !v.sil).map(([id, v]) => ({ id, ...v }));
const kid = k => 'k_' + k.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 60);
const defterde = k => V[kid(k)] && !V[kid(k)].sil;
function yenile() { rozet(); isaretle(); const e = document.body.dataset.e; if (e === 'kitap') kitaplik(); if (e === 'defter' && !$('#defter input:focus')) defterCiz(); }

/* ---------- cihazdaki kitaplar (IndexedDB) ---------- */
let idb; const bellek = new Map();
const ac = () => idb ??= new Promise((ok, no) => { const r = indexedDB.open('kelime-kelime', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kitap'); r.result.createObjectStore('sayfa'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }).catch(() => null);
const is = async (d, m, f) => { const x = await ac(); if (!x) throw 0; return new Promise((ok, no) => { const t = x.transaction(d, m), r = f(t.objectStore(d)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
const oku_ = async (d, k) => { try { const v = await is(d, 'readonly', s => s.get(k)); return v ?? bellek.get(d + k); } catch { return bellek.get(d + k); } };
const yaz_ = async (d, k, v) => { try { await is(d, 'readwrite', s => s.put(v, k)); return true; } catch { bellek.set(d + k, v); return false; } };
const anahtarlar = async d => { try { return await is(d, 'readonly', s => s.getAllKeys()); } catch { return [...bellek.keys()].filter(k => k.startsWith(d)).map(k => k.slice(d.length)); } };

/* ---------- kitaplıklar ---------- */
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/', TES = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/', TESC = 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0';
const betik = {}; const yukle = u => betik[u] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete betik[u]; no(Error('Kitaplık yüklenemedi. İnternet bağlantını kontrol et.')); }; document.head.append(s); });
async function pdfjs() { await yukle(PDFJS + 'pdf.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc = U ? U.pdfIsci : PDFJS + 'pdf.worker.min.js'; return pdfjsLib; }
let ocrW; const ocr = () => ocrW ??= (async () => {
  if (U) { await yukle(TES + 'tesseract.min.js'); return Tesseract.createWorker('eng', 1, { workerPath: U.ocrIsci, workerBlobURL: false, corePath: TESC, langPath: U.dil, gzip: true, cacheMethod: 'none', errorHandler: e => console.warn('ocr', e) }); }
  const [, p] = await Promise.all([yukle(TES + 'tesseract.min.js'), fetch('ocr.json').then(r => { if (!r.ok) throw Error('Harf tanıma verisi yüklenemedi.'); return r.json(); })]);
  // dil verisini işçinin içine gömer: dış adrese ya da cihaz deposuna ihtiyaç kalmaz
  const kod = `const P=${JSON.stringify(p)},F=self.fetch;self.fetch=(u,...a)=>{if(!/traineddata/.test(String(u)))return F(u,...a);const b=P.map(atob),d=new Uint8Array(b.reduce((n,s)=>n+s.length,0));let o=0;for(const s of b)for(let i=0;i<s.length;i++)d[o++]=s.charCodeAt(i);P.length=0;return Promise.resolve(new Response(d))};importScripts(${JSON.stringify(TES + 'worker.min.js')});`;
  const url = URL.createObjectURL(new Blob([kod], { type: 'text/javascript' }));
  const w = await Tesseract.createWorker('eng', 1, { workerPath: url, workerBlobURL: false, corePath: TESC, langPath: 'https://yok.invalid', gzip: false, cacheMethod: 'none', errorHandler: e => console.warn('ocr', e) }); URL.revokeObjectURL(url); return w;
})().catch(e => { ocrW = null; throw e instanceof Error ? e : Error('Harf tanıma başlatılamadı.'); });

/* ---------- açık kitap ---------- */
let K = null; // {fp, ad, n, tur, pdf, belge}
const KAYIT = () => V['b_' + K.fp] || {};
async function parmak(buf) { try { const h = await crypto.subtle.digest('SHA-1', buf.slice(0, 400000)); return [...new Uint8Array(h)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('') + buf.byteLength.toString(36); } catch { return 'b' + buf.byteLength.toString(36); } }
const adTemizle = a => { let s = a.replace(/\.(pdf|txt)$/i, '').replace(/_/g, ' ').replace(/\s*\(pdf\)|\s*-\s*libgen[.\w]*/gi, '').replace(/\s+/g, ' ').trim(); return s.length > 70 ? s.slice(0, 68).replace(/\s\S*$/, '') + '…' : s; };
async function dosyaAl(f) {
  if (!f) return; git('oku'); mesaj(bekle('Kitap açılıyor')); $('#oad').textContent = '';
  try {
    const buf = await f.arrayBuffer(), bas = new Uint8Array(buf.slice(0, 5)); const pdf = String.fromCharCode(...bas) === '%PDF-';
    if (!pdf && !/\.txt$/i.test(f.name)) throw Error('Bu dosya PDF ya da TXT değil.');
    const fp = await parmak(buf); const ad = V['b_' + fp]?.ad || adTemizle(f.name);
    const kayit = { fp, ad, tur: pdf ? 'pdf' : 'txt', dosya: new Blob([buf], { type: pdf ? 'application/pdf' : 'text/plain' }) };
    if (await yaz_('kitap', fp, kayit)) navigator.storage?.persist?.().catch(() => { }); else tost('Kitap bu oturum için açıldı, telefonda saklanamadı.');
    await kitapAc(fp, kayit);
  } catch (e) { mesaj(`<div class="bekle"><div><p>${esc(e?.name === 'PasswordException' ? 'Bu PDF şifreli, açılamadı.' : e?.message || 'Kitap açılamadı.')}</p><p style="margin-top:14px"><button class="dugme sari" data-dosya>Başka dosya seç</button></p></div></div>`); K = null; }
}
const bekle = m => `<div class="bekle"><span class="don"></span><span>${esc(m)}</span></div>`;
async function kitapAc(fp, kayit, konum) {
  git('oku'); if (K?.fp !== fp) {
    mesaj(bekle('Kitap açılıyor')); kayit ??= await oku_('kitap', fp); if (!kayit) { tost('Bu kitabın dosyası bu cihazda yok. Dosyayı yeniden seç.', 'Seç', () => $('#dosya').click()); git('kitap'); K = null; return; }
    if (K?.pdf) K.pdf.destroy?.(); const buf = await kayit.dosya.arrayBuffer(); const y = { fp, ad: kayit.ad, tur: kayit.tur, stil: {}, adlar: new Set() };
    if (y.tur === 'pdf') { const L = await pdfjs(); y.pdf = await L.getDocument({ data: buf, isEvalSupported: false, verbosity: 0 }).promise; y.n = y.pdf.numPages; }
    else { const P = new TextDecoder().decode(buf).replace(/\r/g, '').split(/\n\s*\n/).map(x => x.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean); y.say = []; let g = [], u = 0; for (const p of P) { g.push({ t: p.length < 60 && !/[.,;:]$/.test(p) ? 'h' : 'p', r: [[p, '']] }); u += p.length; if (u > 1800) { y.say.push(g); g = []; u = 0; } } if (g.length) y.say.push(g); y.n = y.say.length || 1; }
    y.hazir = new Set(); for (const a of await anahtarlar('sayfa')) { const [f, s, n] = String(a).split(':'); if (f === fp && +s === SURUM) y.hazir.add(+n); } y.ocr = V['b_' + fp]?.ocr || 0; K = y; kaydet('b_' + fp, { ad: y.ad, n: y.n, son: Date.now() });
  }
  const k = konum || KAYIT(); await goster(k.s || 1, konum || { tam: k.tam, hr: k.hr, ek: k.ek, et: k.et });
}

/* ---------- sayfa metni ---------- */
const sayfaIs = new Map(); let zincir = Promise.resolve();
function sayfa(n, once = true) { // paragraflar; hazır değilse çıkarır
  const a = K.fp + ':' + SURUM + ':' + n; if (sayfaIs.has(a)) return sayfaIs.get(a); const k = K;
  const p = (async () => { if (k.tur === 'txt') return { bl: k.say[n - 1] || [], no: '', bas: '' }; const v = await oku_('sayfa', a); if (v) return v; const y = await cikar(k, n); if (y.hata) sayfaIs.delete(a); else await yaz_('sayfa', a, y); return y; })();
  sayfaIs.set(a, p); p.catch(() => sayfaIs.delete(a)); return p;
}
const ciz = async (s, gen) => { const v = s.getViewport({ scale: 1 }), o = gen / v.width, w = s.getViewport({ scale: o }), c = document.createElement('canvas'); c.width = Math.round(w.width); c.height = Math.round(w.height); const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await s.render({ canvasContext: x, viewport: w }).promise; return [c, o]; };
const kirp = (c, x, y, w, h) => new Promise(ok => { const d = document.createElement('canvas'), o = Math.min(1, 1000 / w); d.width = w * o; d.height = h * o; d.getContext('2d').drawImage(c, x, y, w, h, 0, 0, d.width, d.height); d.toBlob(ok, 'image/jpeg', .85); });
function murekkep(c, y0, y1) { // boş olmayan kutu
  y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(c.height, Math.ceil(y1)); if (y1 - y0 < 20) return null; const d = c.getContext('2d').getImageData(0, y0, c.width, y1 - y0).data; let a = c.width, b = 0, e = y1, f = y0, n = 0;
  for (let y = y0; y < y1; y += 2) for (let x = 0; x < c.width; x += 2) { const i = ((y - y0) * c.width + x) * 4; if (d[i] + d[i + 1] + d[i + 2] < 640) { n++; if (x < a) a = x; if (x > b) b = x; if (y < e) e = y; if (y > f) f = y; } }
  return n ? { x: Math.max(0, a - 6), y: Math.max(y0, e - 6), w: Math.min(c.width, b + 6) - Math.max(0, a - 6), h: Math.min(y1, f + 6) - Math.max(y0, e - 6), oran: n * 4 / ((y1 - y0) * c.width) } : null;
}
async function cikar(k, n) {
  const s = await k.pdf.getPage(n), v = s.getViewport({ scale: 1 }), tc = await s.getTextContent(); const uz = tc.items.reduce((a, o) => a + (o.str || '').trim().length, 0);
  let R;
  if (uz > 30) {
    const ops = await s.getOperatorList(), O = pdfjsLib.OPS, resimli = ops.fnArray.some(f => f === O.paintImageXObject || f === O.paintJpegXObject || f === O.paintInlineImageXObject);
    const stil = f => k.stil[f] ??= (() => { let a = ''; try { a = s.commonObjs.get(f)?.name || ''; } catch { } return (/bold|black|heavy|semibold|demi/i.test(a) ? 'b' : '') + (/ital|obliq/i.test(a) ? 'i' : ''); })();
    const L = ogedenSatir(tc.items, stil, v.height), res = [];
    if (resimli && L.length) { const [c, o] = await ciz(s, 1000); const bos = []; let y = 0; for (const l of L) { if (l.y0 - y > l.h * 4) bos.push([y, l.y0]); y = Math.max(y, l.y1 + l.h * .2); } if (v.height - y > 60) bos.push([y, v.height]);
      for (const [a, b] of bos) { const m = murekkep(c, a * o + 2, b * o - 2); if (m && m.h > 60 && m.w > 80 && m.oran > .02) res.push({ y: a, img: await kirp(c, m.x, m.y, m.w, m.h) }); } c.width = 0; }
    R = blokla(L, w => !!bul(w, var_mi)?.kok, res, { adlar: k.adlar });
  } else {
    const [c] = await ciz(s, 1750); const m = murekkep(c, 0, c.height);
    if (!m || m.oran < .0006) R = { bl: [], no: '', bas: '' };
    else {
      let sonuc; try { sonuc = (await (await ocr()).recognize(c)).data; } catch (e) { console.warn('ocr', e); R = { bl: [{ t: 'g', img: await kirp(c, m.x, m.y, m.w, m.h) }], no: '', bas: '', hata: 1 }; c.width = 0; s.cleanup?.(); return R; }
      const { L, res } = taramaDuzenle(c, sonuc);
      for (const r of res) r.img = await kirp(c, r.k.x, r.k.y, r.k.w, r.k.h);
      R = blokla(L, w => !!bul(w, var_mi)?.kok, res, { n, adlar: k.adlar }); R.ocr = 1;
    }
    if (!R.bl.length && m && m.oran > .0006) R.bl.push({ t: 'g', img: await kirp(c, m.x, m.y, m.w, m.h) }); c.width = 0;
  }
  s.cleanup?.(); return R;
}

/* ---------- okuma ekranı: sayfa sayfa ----------
   Kitabın her sayfası bir yapraktır; ekrana sığmayan yaprak yana doğru ekranlara bölünür.
   Konum yaprağın kaçıncı harfinde olduğunla saklanır, yazı boyu ya da ekran değişse de yer kaybolmaz. */
const oku = $('#oku'), pen = $('#pencere'), met = $('#metin'); let nesil = 0, yap = 1, ekran = 0, ekranlar = 1, EN = 0, dugum = [], simdi = { s: 1, hr: 0, ek: 0, et: 1 }, konT, tamSayfa = 1, devamVar = false, sonraEk = null, yuklu = 0;
const blokHtml = b => b.t === 'g' ? `<img alt="Kitaptaki görsel" src="${URL.createObjectURL(b.img)}">` : `<${b.t === 'h' ? 'h3' : 'p'}${b.k ? ' class="k"' : ''}>${b.r.map(([t, s]) => { let x = esc(t); if (s.includes('i')) x = `<i>${x}</i>`; if (s.includes('b') && b.t !== 'h') x = `<b>${x}</b>`; return x; }).join('')}</${b.t === 'h' ? 'h3' : 'p'}>`;
const sayfaAd = (n, y) => { const bas = (y?.bas || '').toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()); return `Sayfa ${n}${y?.no && Number(y.no) !== n ? ` (kitapta ${esc(y.no)})` : ''}${bas ? ' · ' + esc(bas) : ''}`; };
const duzMetin = b => b.r.map(x => x[0]).join('');
/* Sayfanın ilk paragrafı küçük harfle başlıyorsa önceki sayfadan sürüyordur: başladığı sayfada tamamlanır.
   Yalnız önceki sayfada gerçekten görüldüyse burada yinelenmez (tam = 0); sayfa doğrudan açılınca baştan sona tam gösterilir. */
const devami = y => y && y.bl.length > 1 && y.bl[0].t === 'p' && /^[“"‘'(]?[a-zà-ÿ]/.test(duzMetin(y.bl[0]).trim()) ? y.bl[0] : null;
function bagla(a, b) { // yarım paragraf + devamı
  const R = a.r.map(x => [...x]), N = b.r.map(x => [...x]), e = R.at(-1), m = e[0].match(/([A-Za-zÀ-ÿ’']+)[-­]\s*$/), n = N[0][0].match(/^\s*([a-zà-ÿ’']+)/), bil = w => !!bul(w, var_mi)?.kok; N[0][0] = N[0][0].trimStart();
  if (m && n) e[0] = e[0].replace(/[-­]\s*$/, !bil(m[1] + n[1]) && bil(m[1]) && bil(n[1]) && m[1].length > 2 ? '-' : ''); else e[0] = e[0].trimEnd() + (/[—–]\s*$/.test(e[0]) ? '' : ' ');
  return { ...a, r: [...R, ...N] };
}
function yaprakBlok(y, sonra, tam) {
  const L = !tam && devami(y) ? y.bl.slice(1) : y.bl.slice(), d = devami(sonra); if (!d) return L;
  const s = L.at(-1); if (s?.t === 'p' && !/[.!?:…][”"’')\]]*\s*$/.test(duzMetin(s))) L[L.length - 1] = bagla(s, d); else L.push(d); return L;
}
const yaprakHtml = (n, y, sonra, tam) => { const L = yaprakBlok(y, sonra, tam); return `<section class="sy" data-n="${n}"><div class="no"><button data-asil="${n}">${sayfaAd(n, y)}</button></div>` + (y.hata ? `<p class="kucuk" style="font-family:var(--ui)">Bu sayfanın yazısı tanınamadı, resmi gösteriliyor. <button class="dugme bos" style="margin-top:8px" data-tekrar="${n}">Yeniden dene</button></p>` : '') + (L.length ? L.map(blokHtml).join('') : '<p class="kucuk" style="text-align:center;font-family:var(--ui)">Bu sayfa boş.</p>') + '</section>'; };
const mesaj = h => { met.className = 'tek'; met.style.transform = ''; met.innerHTML = h; dugum = []; ekran = 0; ekranlar = 1; noktala(); };
const ustYaz = n => { $('#oad').innerHTML = `<b>${esc(K.ad)}</b>Sayfa ${n} / ${K.n} · %${Math.round(n / K.n * 100)}`; $('#oilk').style.width = n / K.n * 100 + '%'; };

async function goster(n, o = {}) { // o: {hr, ek, et} kayıtlı yer · {tam} ilk paragraf da gösterilsin mi · {p} paragraf · {ara} aranan söz · {son} son ekran · {yon} çevirme yönü
  const g = ++nesil, k = K; n = Math.min(k.n, Math.max(1, n | 0)); const tam = n === 1 ? 1 : o.tam ?? 1; kelimeKapat(); yap = n; ustYaz(n);
  let y, sonra; const t = setTimeout(() => g === nesil && mesaj(bekle(k.tur === 'pdf' && !ocrW ? `Sayfa ${n} hazırlanıyor. Taranmış kitaplarda ilk sayfa biraz sürebilir.` : `Sayfa ${n} hazırlanıyor`)), 120);
  try { await sozYukle().catch(() => tost('Sözlük yüklenemedi. Bağlantını kontrol et.')); y = await sayfa(n); } catch (e) { clearTimeout(t); if (g === nesil) yuklu = g, mesaj(`<div class="bekle"><div><p>Bu sayfa hazırlanamadı. ${esc(e?.message || '')}</p><p style="margin-top:14px"><button class="dugme sari" data-tekrar="${n}">Yeniden dene</button></p></div></div>`); return; }
  if (g !== nesil) return clearTimeout(t);
  const bekleyen_ = n < k.n ? sayfa(n + 1).catch(() => null) : null; if (bekleyen_) sonra = await Promise.race([bekleyen_, new Promise(r => setTimeout(r, o.son ? 60000 : 90))]);
  clearTimeout(t); if (g !== nesil) return;
  if (!await yazDiz(yaprakHtml(n, y, sonra, tam), g)) return; yuklu = g; tamSayfa = tam; devamVar = !!sonra; let e = 0;
  if (o.son) e = ekranlar - 1; else if (o.et === ekranlar && o.ek < ekranlar) e = o.ek; else if (o.hr) e = harfEkrani(o.hr);
  if (o.p) { const h = $$('.sy>p,.sy>h3,.sy>img', met)[o.p - (!tam && devami(y) ? 1 : 0)]; if (h) e = kutuEkrani(h.getClientRects()[0]); }
  if (o.ara) { const t = dugum.map(x => x[0].data).join('').toLowerCase(); for (const a of o.ara) { const i = a ? t.indexOf(a.toLowerCase()) : -1; if (i >= 0) { e = harfEkrani(i); break; } } }
  ekranaGit(e, false); if (o.yon && pen.animate && !document.hidden && !matchMedia('(prefers-reduced-motion:reduce)').matches) pen.animate([{ transform: `translateX(${o.yon * EN * .3}px)`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'cubic-bezier(.2,.7,.3,1)' });
  if (bekleyen_ && !sonra) bekleyen_.then(v => { // paragrafın devamı sonradan gelirse sona eklenir; kelime paneli açıksa kapanınca
    if (g !== nesil || !v) return; if (!devami(v)) { devamVar = true; return; }
    const ekle = async () => { if (g !== nesil) return; if (!await yazDiz(yaprakHtml(n, y, v, tam), g)) return; devamVar = true; ekranaGit(ekran, false); }; if (Q) sonraEk = ekle; else ekle();
  });
  onden();
}
/* yaprağı ekranlara böl; resimlerin boyu belli olunca yeniden böler */
async function yazDiz(html, g) { diz(html); const R = $$('img', met); if (R.length) { await Promise.race([Promise.all(R.map(i => i.decode().catch(() => { }))), new Promise(r => setTimeout(r, 800))]); if (g === nesil) diz(); } return g === nesil; }
function diz(html) {
  if (html != null) { for (const i of $$('img', met)) URL.revokeObjectURL(i.src); met.className = ''; met.innerHTML = html; }
  EN = pen.clientWidth; const B = pen.clientHeight, pay = Math.max(innerWidth < 360 ? 16 : 22, (EN - 640) / 2); met.style.transition = 'none';
  for (const [a, v] of [['--pay', pay], ['--gen', EN - 2 * pay], ['--yuk', B]]) met.style.setProperty(a, v + 'px');
  for (const h of $$('.yeni', met)) h.classList.remove('yeni');
  const R = $$('img', met); for (const i of R) i.style.maxHeight = '';
  for (const i of R) { // az farkla sığmayan şema sonraki ekrana atlayıp boşluk bırakmasın: okunur kalacaksa kalan yere sığdır
    const r = i.getClientRects()[0], o = i.previousElementSibling && [...i.previousElementSibling.getClientRects()].at(-1); if (!r?.height || !o || kutuEkrani(r) !== kutuEkrani(o) + 1) continue;
    const kalan = pen.getBoundingClientRect().bottom - o.bottom - 24, gen = r.width * kalan / r.height; if (kalan > 120 && gen >= Math.min(420, r.width * .75)) i.style.maxHeight = kalan + 'px';
  }
  for (let t = 0; t < 6; t++) { const h = $$('h3', met).find(x => x.nextElementSibling && !x.classList.contains('yeni') && kutuEkrani(x.getClientRects()[0]) < kutuEkrani(x.nextElementSibling.getClientRects()[0]) && kutuEkrani(x.getClientRects()[0]) >= 0 && x.previousElementSibling?.matches('p,img,h3')); if (!h) break; h.classList.add('yeni'); } // başlık, altındaki metinden kopmasın (Safari kendisi yapmıyor)
  dugum = []; let u = 0; const w = document.createTreeWalker(met, NodeFilter.SHOW_TEXT); let x; while (x = w.nextNode()) if (!x.parentElement.closest('.no,.kucuk')) { dugum.push([x, u]); u += x.data.length; } dugum.u = u;
  const son = $('.sy', met)?.lastElementChild, r = son && [...son.getClientRects()].at(-1); ekranlar = r ? Math.max(1, kutuEkrani(r) + 1) : 1;
}
const kutuEkrani = r => r ? Math.max(0, Math.floor((r.left - met.getBoundingClientRect().left + 2) / EN)) : 0;
const aralik = document.createRange();
function harfEkrani(h) { if (!dugum.length) return 0; h = Math.min(dugum.u - 1, Math.max(0, h)); let i = dugum.findLastIndex(x => x[1] <= h); const t = dugum[i][0]; let c = Math.min(t.data.length - 1, h - dugum[i][1]); while (c > 0 && /\s/.test(t.data[c])) c--; aralik.setStart(t, c); aralik.setEnd(t, c + 1); return kutuEkrani(aralik.getClientRects()[0]); }
function ekranHarfi(e) { if (!e || !dugum.length) return 0; let a = 0, b = dugum.u - 1; while (a < b) { const m = (a + b) >> 1; if (harfEkrani(m) >= e) b = m; else a = m + 1; } return a; }
function ekranaGit(e, kay) { ekran = Math.min(ekranlar - 1, Math.max(0, e)); met.style.transition = kay ? '' : 'none'; met.style.transform = `translateX(${-ekran * EN}px)`; noktala(); isaretle(); simdi = { s: yap, tam: tamSayfa, hr: ekranHarfi(ekran), ek: ekran, et: ekranlar }; clearTimeout(konT); konT = setTimeout(yerKaydet, 900); }
const yerKaydet = () => { if (K && document.body.dataset.e === 'oku' && $('.sy', met)) kaydet('b_' + K.fp, { ad: K.ad, n: K.n, ...simdi, son: Date.now() }); };
function noktala() { const e = $('#nok'); e.innerHTML = ekranlar > 10 ? `${ekran + 1} / ${ekranlar}` : ekranlar > 1 ? Array.from({ length: ekranlar }, (_, i) => `<i class="${i === ekran ? 'd' : ''}"></i>`).join('') : ''; e.setAttribute('aria-label', `Bu sayfanın ${ekranlar} ekranından ${ekran + 1}. ekran`); $('[data-cev="-1"]').disabled = yap <= 1 && ekran <= 0; }
function cevir(y) { if (!K || (y > 0 && yuklu !== nesil)) return; kelimeKapat(); const e = ekran + y; if (e >= 0 && e < ekranlar) return ekranaGit(e, true); const n = yap + y; if (n < 1) return ekranaGit(0, true); if (n > K.n) { ekranaGit(ekranlar - 1, true); return tost('Kitabın sonuna geldin.'); } goster(n, { son: y < 0 && yuklu === nesil, yon: y, tam: y > 0 && !devamVar ? 1 : 0 }); }
let dizT; const yenidenDiz = () => { clearTimeout(dizT); dizT = setTimeout(() => { if (!K || !dugum.length && !$('.sy', met) || document.body.dataset.e !== 'oku') return; const h = simdi.hr, e = simdi.et, s = simdi.ek; diz(); ekranaGit(e === ekranlar ? s : harfEkrani(h), false); simdi.hr = h; }, 40); }; // yer, düzen kaç kez değişirse değişsin aynı harfe bağlı kalır
/* parmakla çevirme */
pen.addEventListener('scroll', () => { pen.scrollLeft = pen.scrollTop = 0; }); // seçim sürüklenince tarayıcı sayfayı kaydırmasın
let P0 = null, kaydi = 0;
pen.addEventListener('touchstart', e => { P0 = e.touches.length === 1 && !getSelection()?.toString() ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null; }, { passive: true });
pen.addEventListener('touchmove', e => { if (!P0) return; const x = e.touches[0].clientX - P0.x, y = e.touches[0].clientY - P0.y; if (!P0.yan) { if (Math.abs(x) < 10 && Math.abs(y) < 10) return; if (e.touches.length > 1 || Math.abs(x) < Math.abs(y) * 1.2 || getSelection()?.toString()) { P0 = null; return; } P0.yan = 1; } P0.d = x; const kenar = ekran + (x < 0 ? 1 : -1); met.style.transition = 'none'; met.style.transform = `translateX(${-ekran * EN + x * (kenar < 0 || kenar >= ekranlar ? .4 : 1)}px)`; }, { passive: true });
const birak = () => { const p = P0; P0 = null; if (!p?.yan) return; kaydi = Date.now(); if (Math.abs(p.d) > Math.min(70, EN * .18) || (Math.abs(p.d) > 24 && Date.now() - p.t < 260)) cevir(p.d < 0 ? 1 : -1); else ekranaGit(ekran, true); };
pen.addEventListener('touchend', birak); pen.addEventListener('touchcancel', () => { if (P0?.yan) ekranaGit(ekran, true); P0 = null; });

/* ---------- sayfaları önceden hazırlama ---------- */
async function onden() { // düz PDF'in tamamı, taranmış kitabın sonraki birkaç sayfası; istenirse tamamı
  const k = K; if (!k?.pdf || k.calisiyor) return; k.calisiyor = true; let bitti = false; const A = k.atla = new Set(), var_ = i => k.hazir.has(i) || A.has(i);
  try { for (;;) { if (K !== k || document.hidden) break; const sinir = k.ocr && !k.tumu ? Math.min(k.n, yap + 8) : k.n; let n = 0; for (let i = yap; i <= sinir && !n; i++) if (!var_(i)) n = i; if (sinir === k.n && !(k.ocr && !k.tumu)) for (let i = 1; i < yap && !n; i++) if (!var_(i)) n = i; if (!n) { bitti = true; break; }
    const a = k.fp + ':' + SURUM + ':' + n; try { const y = await sayfa(n); (y.hata ? A : k.hazir).add(n); if (y.ocr && !k.ocr) { k.ocr = 1; kaydet('b_' + k.fp, { ocr: 1 }); if (k.n > 20) tost('Taranmış kitap: sayfalar okudukça hazırlanır.', 'Tamamını hazırla', () => tumunuHazirla(k.fp)); } if (Math.abs(n - yap) > 3 && !bellek.has('sayfa' + a)) sayfaIs.delete(a); } catch { A.add(n); } hazirYaz(k); await new Promise(r => setTimeout(r, 15)); } }
  finally { k.calisiyor = false; } if (k.tumu && bitti) { k.tumu = 0; uyanik(false); tost(A.size ? `${A.size} sayfa hazırlanamadı, açınca yeniden denenir.` : 'Kitabın tamamı hazır.'); hazirYaz(k); }
}
const hazirMetin = k => !k ? '' : k.hazir.size >= k.n ? 'Kitabın tamamı hazır' : `${k.hazir.size} / ${k.n} sayfa hazır`;
const hazirYaz = k => { for (const e of $$('[data-hz]')) if (e.dataset.hz === k.fp) e.textContent = hazirMetin(k) + (k.tumu && k.hazir.size < k.n ? ', sürüyor' : ''); };
let kilit = null; async function uyanik(a) { try { if (a) kilit ??= await navigator.wakeLock?.request('screen'); else { await kilit?.release(); kilit = null; } } catch { kilit = null; } }
async function tumunuHazirla(fp) { if (K?.fp !== fp) await kitapAc(fp); if (K?.fp !== fp) return; K.tumu = 1; uyanik(true); onden(); hazirYaz(K); tost('Hazırlanıyor. Uygulama açık kaldıkça okurken de sürer.'); }

/* ---------- defterdeki kelimeleri metinde işaretle ---------- */
const HL = typeof Highlight !== 'undefined' && CSS.highlights;
function isaretle() {
  if (!HL || !S.size) return; const h = new Highlight(); CSS.highlights.set('defter', h);
  const D = kelimeler(), set = new Set(D.filter(k => !k.w.includes(' ')).map(k => k.w)), obk = [...new Set(D.filter(k => k.w.includes(' ')).flatMap(k => [k.w, (k.h || k.w).toLowerCase()]))]; if (!D.length) return;
  { const b = met, t = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let x; while (x = t.nextNode()) { if (x.parentElement.closest('.no,button')) continue; for (const m of x.data.matchAll(/[A-Za-zÀ-ÿ]+(?:['’][a-z]+)?/g)) if (set.has(kok(m[0]))) { const r = new Range(); r.setStart(x, m.index); r.setEnd(x, m.index + m[0].length); h.add(r); } if (obk.length) { const kt = x.data.toLowerCase(); for (const o of obk) for (let i = kt.indexOf(o); i >= 0; i = kt.indexOf(o, i + o.length)) if (!/[a-z]/.test(kt[i - 1] || ' ') && !/[a-z]/.test(kt[i + o.length] || ' ')) { const r = new Range(); r.setStart(x, i); r.setEnd(x, i + o.length); h.add(r); } } } }
}

/* ---------- kelimeye dokunma ---------- */
let Q = null; // {w, r(ange), cumle, ci, obek, kok, ai}
function nokta(x, y) { if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(x, y); return c && [c.offsetNode, c.offset]; } const r = document.caretRangeFromPoint?.(x, y); return r && [r.startContainer, r.startOffset]; }
function kelimeYakala(ev, kutu) {
  const c = nokta(ev.clientX, ev.clientY); if (!c || c[0].nodeType !== 3) return false; const [n, o] = c, t = n.data; if (!kutu.contains(n) || n.parentElement.closest('button')) return false; const H = /[A-Za-zÀ-ÿ'’-]/; let a = o, b = o; while (a > 0 && H.test(t[a - 1])) a--; while (b < t.length && H.test(t[b])) b++;
  while (a < b && /['’-]/.test(t[a])) a++; while (b > a && /['’-]/.test(t[b - 1])) b--; if (a === b || !/[A-Za-z]/.test(t.slice(a, b))) return false;
  const r = new Range(); r.setStart(n, a); r.setEnd(n, b); if (![...r.getClientRects()].some(q => ev.clientX > q.left - 8 && ev.clientX < q.right + 8 && ev.clientY > q.top - 8 && ev.clientY < q.bottom + 8)) return false;
  const blok = n.parentElement.closest('p,h3,div') || n.parentElement, on = new Range(); on.setStart(blok, 0); on.setEnd(n, a);
  const tum = blok.textContent, i = on.toString().length, w = t.slice(a, b), sy = blok.closest('.sy');
  const [ca, cb] = cumleBul(tum, i);
  kelimeAc({ w, r, cumle: tum.slice(ca, cb).trim(), ci: i - ca - (tum.slice(ca).length - tum.slice(ca).trimStart().length), s: +(sy?.dataset.n || 0) }); return true;
}
function obekBul(cumle, i, w) {
  const T = [...cumle.matchAll(/[A-Za-zÀ-ÿ]+(?:['’][a-z]+)?/g)].map(m => ({ t: m[0].toLowerCase().replace(/’/g, "'"), i: m.index, b: m.index + m[0].length })); const x = T.findIndex(q => q.i >= i && q.i < i + w.length || (q.i <= i && q.b > i)); if (x < 0) return null;
  for (let L = 5; L > 1; L--) for (let a = Math.max(0, x - L + 1); a <= x && a + L <= T.length; a++) { const g = T.slice(a, a + L); if (/[.!?;:,()]/.test(cumle.slice(g[0].i, g.at(-1).b))) continue; const son = g.slice(1).map(q => q.t).join(' '); for (const f of [g[0].t, ...kokler(g[0].t)]) if (OBEK.has(f + ' ' + son)) return { k: f + ' ' + son, ham: cumle.slice(g[0].i, g.at(-1).b) }; }
  return null;
}
async function kelimeAc(q) {
  pen.style.transform = ''; Q = q; if (HL) CSS.highlights.set('secili', new Highlight(q.r)); panelKapat(); $('#kelime').classList.add('acik'); if (!S.size) { $('#kelime .kay').innerHTML = bekle('Sözlük yükleniyor'); $('#kelime .dip').innerHTML = ''; try { await sozYukle(); } catch { } if (Q !== q) return; isaretle(); }
  const L = hepsi(q.w); q.L = L; q.kok = L[0]?.kok ?? q.w.toLowerCase().replace(/['’]s$/, ''); q.obek = obekBul(q.cumle, q.ci, q.w); if (L[0]?.parca) q.kok = q.w.toLowerCase(); kelimeCiz(); $('#kelime .kay').scrollTop = 0;
  const rc = q.r.getBoundingClientRect(), ust = innerHeight - $('#kelime').offsetHeight; if (rc.bottom > ust - 12 && met.contains(q.r.startContainer)) pen.style.transform = `translateY(${-(rc.bottom - ust + 46)}px)`; // kelime panelin altında kalmasın
}
const cumleHtml = (c, i, w) => i >= 0 && c.slice(i, i + w.length) === w ? esc(c.slice(0, i)) + `<mark>${esc(w)}</mark>` + esc(c.slice(i + w.length)) : esc(c);
function kelimeCiz() {
  const q = Q; if (!q) return; const L = q.L, ana = L[0]; let h = `<div class="bas"><h2 lang="en">${esc(q.w.toLowerCase() === q.kok.toLowerCase() || q.kok === 'I' ? q.w : q.w.toLowerCase())}${ana && !ana.parca && ana.kok.toLowerCase() !== q.w.toLowerCase() ? `<small>${esc(ana.kok)}</small>` : ''}</h2><button class="simge" data-ses="${esc(q.w)}" aria-label="Telaffuzu dinle">${ik('ses')}</button><button class="simge" data-kapat aria-label="Kapat">${ik('x')}</button></div>`;
  if (q.obek) h += `<button class="obek" data-obek><b lang="en">${esc(q.obek.k)}</b><br>${esc(kisalt(q.obek.k))}</button>`;
  if (!ana) h += `<p class="kisa">Sözlükte yok</p><p class="kucuk">Özel isim ya da nadir bir kelime olabilir.${claudeSor ? ' Cümledeki anlamını aşağıdan sorabilirsin.' : ''}</p>`;
  else if (ana.parca) h += ana.parca.map(p => `<p class="kisa"><span lang="en">${esc(p.ham)}</span>: ${esc(kisalt(p.kok))}</p>`).join('');
  else { h += `<p class="kisa">${esc(kisalt(ana.kok))}</p>`; if (ana.kisa) h += `<p class="kucuk">${esc(ana.kisa)}</p>`; if (ana.not) h += `<p class="kucuk">${esc(ana.kok)} + ek. ${esc(ana.not)}</p>`; for (const d of L.slice(1)) if (kisalt(d.kok)) h += `<p style="margin-top:6px"><b lang="en">${esc(d.kok)}</b>: ${esc(kisalt(d.kok))}</p>`; }
  if (q.ai) h += q.ai.bek ? bekle('Claude cümleye bakıyor') : q.ai.hata ? `<p class="cl">${esc(q.ai.hata)}</p>` : `<div class="cl"><b>${esc(q.ai.anlam)}</b>${q.ai.aciklama ? `<p>${esc(q.ai.aciklama)}</p>` : ''}${q.ai.ceviri ? `<p class="kucuk">Cümlenin çevirisi: ${esc(q.ai.ceviri)}</p>` : ''}</div>`;
  else if (claudeSor) h += `<p style="margin-top:12px"><button class="dugme bos" data-ai style="width:100%">Bu cümlede ne demek?</button></p>`; else if (U) h += `<p style="margin-top:12px"><a class="dugme bos" style="width:100%" target="_blank" rel="noopener noreferrer" href="https://translate.google.com/?sl=en&tl=tr&op=translate&text=${encodeURIComponent(q.cumle.slice(0, 1500))}">Cümleyi Google Çeviri’de aç</a></p>`;
  h += `<p class="cum" lang="en">${cumleHtml(q.cumle, q.ci, q.w)}</p>`; const det = ana && !ana.parca ? (S.get(ana.kok)?.[1] || []) : []; if (det.length) h += `<p class="kucuk" style="margin-top:14px">Sözlükteki diğer anlamlar</p><ul class="anl" style="margin-top:4px">${det.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`;
  $('#kelime .kay').innerHTML = h; const v = defterde(q.kok), ov = q.obek && defterde(q.obek.k);
  $('#kelime .dip').innerHTML = (q.obek ? `<button class="dugme ${ov ? 'bos' : ''}" data-ekle="obek">${ik(ov ? 'tik' : 'arti')}${ov ? 'Öbek defterde' : 'Öbeği ekle'}</button>` : '') + `<button class="dugme ${v ? 'bos' : 'sari'}" data-ekle="kelime">${ik(v ? 'tik' : 'arti')}${v ? 'Defterde' : q.obek ? 'Kelimeyi ekle' : 'Deftere ekle'}</button>`;
}
function ekle(obek) {
  const q = Q; if (!q) return; const w = obek ? q.obek.k : q.kok, id = kid(w); if (defterde(w)) { const es = { ...V[id] }; kaydet(id, { sil: 1 }); tost('Defterden çıkarıldı', 'Geri al', () => { kaydet(id, { ...es, sil: 0 }); kelimeCiz(); yenile(); }); }
  else { const p = q.L[0]; kaydet(id, { sil: 0, w, tr: (!obek && q.ai?.anlam) || (p?.parca && !obek ? p.parca.map(x => kisalt(x.kok).split(';')[0]).join(' + ') : kisalt(w)) || '', c: q.cumle.slice(0, 400), h: obek ? q.obek.ham : q.w, fp: q.s ? K?.fp || '' : '', ka: q.s ? K?.ad || '' : '', s: q.s || 0, e: Date.now(), ku: 0, sr: Date.now(), d: 0, y: 0 }); tost('Deftere eklendi'); }
  kelimeCiz(); yenile();
}
const kelimeKapat = () => { $('#kelime').classList.remove('acik'); pen.style.transform = ''; Q = null; const f = sonraEk; sonraEk = null; f?.(); if (HL) CSS.highlights.delete('secili'); };

/* ---------- Claude: cümledeki anlam ---------- */
let claudeSor = null, tts = null;
async function cumledeAnlam() {
  const q = Q; if (!q || !claudeSor) return; const ne = q.obek ? q.obek.ham : q.w; q.ai = { bek: 1 }; kelimeCiz(); $('#kelime .cl,#kelime .bekle')?.scrollIntoView({ block: 'nearest' });
  try { const r = await claudeSor.json(`Ana dili Türkçe olan, orta düzey İngilizce bilen biri senaryo yazarlığı üzerine bir kitap okuyor. Cümle: """${q.cumle.slice(0, 700)}"""\nBu cümlede "${ne}" ne demek? Yalnızca şu JSON'u ver: {"anlam":"bu cümledeki kısa Türkçe karşılığı, en çok 6 kelime","aciklama":"en çok iki kısa Türkçe cümle: neden bu anlamda, kalıp ya da mecaz varsa belirt","ceviri":"cümlenin doğal Türkçe çevirisi"}`, { modelTier: 'quick' }); q.ai = { anlam: String(r?.anlam || ''), aciklama: String(r?.aciklama || ''), ceviri: String(r?.ceviri || '') }; }
  catch (e) { q.ai = { hata: e?.code === 'rate_limited' ? 'Çok hızlı sordun, biraz sonra yeniden dene.' : 'Şu an cevap alınamadı. Yeniden denemek için kelimeye tekrar dokun.' }; if (e?.code === 'not_granted') claudeSor = null; }
  if (Q === q) { kelimeCiz(); const v = V[kid(q.kok)]; if (q.ai.anlam && v && !v.sil && !v.el && !q.obek) kaydet(kid(q.kok), { tr: q.ai.anlam }); }
}
function seslendir(t) { const s = window.speechSynthesis; const v = s?.getVoices?.().filter(x => /^en/i.test(x.lang)); if (s && (v.length || !tts)) { s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; const iyi = v.find(x => /Samantha|Ava|Google US/i.test(x.name)) || v[0]; if (iyi) u.voice = iyi; u.rate = .9; s.speak(u); } else if (tts) tts.speak(t, { language: 'en' }).catch(() => tost('Ses şu an çalınamadı.')); else tost('Bu tarayıcıda seslendirme yok.'); }

/* ---------- paneller ---------- */
const panel = h => { kelimeKapat(); $('#panel .kay').innerHTML = h; $('#panel').classList.add('acik'); $('#perde').classList.add('acik'); $('#panel .kay').scrollTop = 0; };
const panelKapat = () => { $('#panel').classList.remove('acik'); $('#perde').classList.remove('acik'); };
const pbas = t => `<div class="bas"><h2>${t}</h2><button class="simge" data-pkapat aria-label="Kapat">${ik('x')}</button></div>`;
const A = { boy: 19, ara: 1.62, tema: 'oto', font: 'serif', ...yerel.al('ayar', {}) };
function ayarUygula() { const r = document.documentElement; r.style.setProperty('--boy', A.boy + 'px'); r.style.setProperty('--ara', A.ara); r.style.setProperty('--yazi', A.font === 'serif' ? 'Literata,Georgia,serif' : '"Instrument Sans",system-ui,sans-serif'); if (A.tema === 'oto') delete r.dataset.oku; else r.dataset.oku = A.tema; yerel.koy('ayar', A); if (K) yenidenDiz(); }
const secim = (ad, o) => `<div class="sec">${o.map(([v, t]) => `<button data-a="${ad}" data-v="${v}" aria-pressed="${String(A[ad]) === String(v)}">${t}</button>`).join('')}</div>`;
const ayarPanel = () => panel(pbas('Yazı ayarları') + `<div class="ayar"><span>Yazı boyu</span><div class="satir" style="flex-wrap:nowrap"><button class="dugme bos" data-boy="-1" aria-label="Küçült" style="font-size:15px">A</button><input type="range" id="aboy" min="15" max="30" value="${A.boy}" aria-label="Yazı boyu"><button class="dugme bos" data-boy="1" aria-label="Büyüt" style="font-size:24px">A</button></div></div><div class="ayar"><span>Satır aralığı</span>${secim('ara', [[1.45, 'Dar'], [1.62, 'Orta'], [1.85, 'Geniş']])}</div><div class="ayar"><span>Renk</span>${secim('tema', [['oto', 'Otomatik'], ['acik', 'Beyaz'], ['sepya', 'Sepya'], ['gece', 'Gece']])}</div><div class="ayar"><span>Harf</span>${secim('font', [['serif', 'Kitap'], ['sans', 'Düz']])}</div>`);
function gitPanel() { const im = KAYIT().im || []; const var_ = im.some(x => x.n === simdi.s); panel(pbas('Sayfaya git') + `<form id="gf" class="satir" style="flex-wrap:nowrap;margin-top:12px"><input type="number" id="gn" inputmode="numeric" min="1" max="${K.n}" value="${simdi.s}" aria-label="Sayfa numarası"><button class="dugme sari">Git</button></form><input type="range" id="gr" min="1" max="${K.n}" value="${simdi.s}" aria-label="Sayfa kaydırıcısı"><p class="satir" style="margin-top:6px"><button class="dugme bos" data-im>${ik('imza')}${var_ ? 'Yer imini kaldır' : `Sayfa ${simdi.s} için yer imi`}</button><button class="dugme bos" data-asil="${simdi.s}">${ik('resim')}Orijinal sayfa</button></p>` + (im.length ? `<h3 class="bolum">Yer imleri</h3>` + im.slice().sort((a, b) => a.n - b.n).map(x => `<button class="sonuc" data-sayfa="${x.n}"><small>Sayfa ${x.n}</small>${esc(x.t)}</button>`).join('') : '')); }
let araG = 0; const araPanel = () => { panel(pbas('Kitapta ara') + `<form id="af" class="satir" style="flex-wrap:nowrap;margin-top:12px"><input type="search" id="an" placeholder="İngilizce kelime ya da söz" aria-label="Aranacak söz" autocapitalize="off" autocomplete="off"><button class="dugme sari">Ara</button></form><div id="as"></div>`); $('#an').focus(); };
async function ara(s) {
  const g = ++araG, k = K; s = s.trim().toLowerCase(); const H = $('#as'); if (s.length < 2) { H.innerHTML = '<p class="kucuk" style="margin-top:12px">En az iki harf yaz.</p>'; return; } let say_ = 0, eksik = 0; H.innerHTML = `<p class="kucuk" id="ad" style="margin-top:12px">Aranıyor</p><div id="al"></div>`; const haz = new Set((await anahtarlar('sayfa')).map(String)); const tarama = (await sayfa(simdi.s).catch(() => 0))?.ocr;
  for (let n = 1; n <= k.n && say_ < 80; n++) { if (g !== araG || k !== K || !$('#al')) return; if (tarama && !haz.has(k.fp + ':' + SURUM + ':' + n)) { eksik++; continue; } let y; try { y = await sayfa(n); } catch { continue; } if (n % 10 === 0) { $('#ad') && ($('#ad').textContent = `Aranıyor, sayfa ${n}`); await new Promise(r => setTimeout(r)); }
    y.bl.forEach((b, p) => { if (b.t === 'g' || say_ >= 80) return; const t = b.r.map(x => x[0]).join(''), i = t.toLowerCase().indexOf(s); if (i < 0) return; say_++; const a = Math.max(0, i - 50); $('#al')?.insertAdjacentHTML('beforeend', `<button class="sonuc" data-sayfa="${n}" data-p="${p}"><small>Sayfa ${n}</small>${a ? '…' : ''}${esc(t.slice(a, i))}<mark>${esc(t.slice(i, i + s.length))}</mark>${esc(t.slice(i + s.length, i + s.length + 70))}…</button>`); }); }
  if ($('#ad')) $('#ad').textContent = (say_ ? `${say_}${say_ >= 80 ? '+' : ''} sonuç` : 'Sonuç yok') + (eksik ? `. Taranmış kitap olduğu için yalnızca hazırlanmış sayfalarda arandı, ${eksik} sayfa henüz hazır değil.` : '');
}
async function asilAc(n) { panelKapat(); kelimeKapat(); if (K?.tur !== 'pdf') return tost('Bu kitap düz metin, ayrı bir sayfa görüntüsü yok.'); const e = $('#asil'); e.classList.add('acik'); $('.bar span', e).textContent = `Sayfa ${n}`; $('.kay', e).innerHTML = bekle('Sayfa çiziliyor'); try { const [c] = await ciz(await K.pdf.getPage(n), 1500); const im = new Image(); im.alt = `Sayfa ${n}, orijinal görünüm`; im.src = c.toDataURL('image/jpeg', .88); im.dataset.b = 0; im.style.width = '100%'; $('.kay', e).replaceChildren(im); c.width = 0; } catch { $('.kay', e).innerHTML = '<div class="bekle">Sayfa açılamadı.</div>'; } }

/* ---------- kitaplık ---------- */
function hazirSatir(b, burada, hz) { // taranmış kitapta kaç sayfanın yazısı tanındı
  if (!b.ocr || !burada.has(b.fp)) return ''; const acik = K?.fp === b.fp ? K : null, k = acik || { n: b.n, hazir: { size: hz[b.fp] || 0 } };
  return `<div class="hz"><span class="kucuk" data-hz="${esc(b.fp)}">${hazirMetin(k)}${k.tumu ? ', sürüyor' : ''}</span>${k.hazir.size < b.n && !k.tumu ? `<button class="dugme bos" data-hepsi="${esc(b.fp)}">Tamamını hazırla</button>` : ''}</div>`;
}
const DENEME = 'Every good scene turns. A character walks in wanting something, and by the time she leaves, the world has pushed back. That gap between what we expect and what we get is the engine of a story.';
async function kitaplik() {
  const B = Object.entries(V).filter(([k, v]) => k.startsWith('b_') && !v.sil).map(([k, v]) => ({ fp: k.slice(2), ...v })).sort((a, b) => (b.son || 0) - (a.son || 0)); const burada = new Set(await anahtarlar('kitap')), hz = {}; for (const a of await anahtarlar('sayfa')) { const [f, s] = String(a).split(':'); if (+s === SURUM) hz[f] = (hz[f] || 0) + 1; } const el = $('#kitap'), telefon = U && (U.ios || U.android);
  el.innerHTML = `<div class="kapak"><div class="ic"><h1>Kelime kelime</h1>${telefon ? kurulum() : ''}${B.length ? '' : `<p>İngilizce kitabını aç, bilmediğin kelimeye dokun, Türkçesini gör. Aşağıdaki cümlede dene:</p><p class="deneme" id="deneme" lang="en">${DENEME}</p>`}<button class="dugme" data-dosya style="${B.length ? 'margin-top:18px' : ''}">${ik('arti')}PDF kitap aç</button></div></div><div class="ic">` + (telefon ? '' : kurulum()) + (B.length ? `<h2 class="bolum" style="margin-top:4px">Kitapların</h2>` + B.map(b => `<div class="kt"><button class="satir orta" data-kitap="${esc(b.fp)}" style="flex-wrap:nowrap;text-align:left;gap:14px"><span class="sirt" aria-hidden="true">${esc((b.ad || '?')[0].toUpperCase())}</span><span class="orta"><b>${esc(b.ad)}</b><span class="kucuk">${burada.has(b.fp) ? `Sayfa ${b.s || 1} / ${b.n}` : `Sayfa ${b.s || 1} / ${b.n} · dosya bu cihazda yok, seçmek için dokun`}</span><span class="cubuk" style="display:block"><i style="width:${(b.s || 1) / b.n * 100}%"></i></span></span></button><button class="simge" data-ksil="${esc(b.fp)}" aria-label="${esc(b.ad)} kitabını kaldır">${ik('cop')}</button></div>` + hazirSatir(b, burada, hz)).join('') : '') + `<h2 class="bolum">Nasıl kullanılır?</h2><ol class="adim"><li>Kitabın PDF dosyasını telefonuna kaydet, sonra yukarıdaki düğmeyle seç. Dosya telefonunda kalır, hiçbir yere yüklenmez.</li><li>Sayfayı parmağınla yana kaydırarak ya da alttaki oklarla çevir.</li><li>Okurken bilmediğin kelimeye dokun. Türkçesi altta açılır.</li><li>“Deftere ekle” dediğin kelimeler metinde sarı görünür ve Defter’de birikir.</li><li>Tekrar bölümünde kartlarla çalış. Bildiklerin seyrek, bilemediklerin sık sorulur.</li></ol><p class="kucuk" style="margin-top:18px">Sözlük: FreeDict İngilizce–Türkçe 0.3 (GPL 2 veya üstü) ve bu uygulama için yazılan karşılıklar. Taranmış sayfaları Tesseract okur, harf hatası olabilir. Aslını görmek için sayfa numarasına dokun.</p>${U ? `<p class="kucuk" style="margin-top:10px" id="durum" role="status">${esc(U.durum)}</p>` : ''}</div>`;
}

/* ---------- kurulum yardımı ve defter yedeği (kurulan sürüm) ---------- */
function kurulum() {
  if (!U || U.kurulu()) return '';
  if (U.ios) return `<div class="kur"><b>Önce ana ekranına ekle</b><ol class="adim"><li>Tarayıcının Paylaş düğmesine bas. Görmüyorsan ••• menüsünün içindedir.</li><li>“Ana Ekrana Ekle”yi seç.</li><li>Kitabını ana ekrandaki uygulamadan aç. Tarayıcıda açtığın kitap oraya geçmez.</li></ol></div>`;
  if (U.kurSor) return `<div class="kur"><b>Uygulama olarak kur</b><p>Ana ekranına simgesi gelir, internetsiz de açılır.</p><button class="dugme sari" data-kur>Kur</button></div>`;
  if (U.android) return `<div class="kur"><b>Önce ana ekranına ekle</b><p>Tarayıcının ⋮ menüsünden “Ana ekrana ekle”yi seç, sonra oradan aç.</p></div>`;
  return `<div class="kur"><b>Telefonda kullanmak için</b><p>Bu sayfanın adresini telefonunda aç. Burada, bilgisayarda da okuyabilirsin ama kitapların ve defterin cihazlar arasında taşınmaz.</p></div>`;
}
if (U) U.haber = () => { const d = $('#durum'); if (d) d.textContent = U.durum; if (U.kurSor && document.body.dataset.e === 'kitap' && !$('[data-kur]')) kitaplik(); };
async function yedekAl() {
  const t = new Date(), ad = `kelime-defteri-${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}.json`, f = new File([JSON.stringify({ uygulama: 'kelime-kelime', surum: 1, veri: V })], ad, { type: 'application/json' });
  if ((U.ios || U.android) && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e?.name !== 'AbortError') tost('Yedek paylaşılamadı.'); } return; }
  const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = ad; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); tost('Yedek indirildi');
}
async function yedekYukle(f) { // aynı kelimede yeni olan kalır; dosyadan gelen her alan türüne göre süzülür
  if (!f) return; let d; try { d = JSON.parse(await f.text()); } catch { } if (d?.uygulama !== 'kelime-kelime' || typeof d.veri !== 'object' || !d.veri) return tost('Bu dosya bir defter yedeği değil.');
  const YAZ = ['w', 'tr', 'c', 'h', 'fp', 'ka', 'ad'], SAY = ['g', 'e', 'ku', 'sr', 'd', 'y', 's', 'n', 'tam', 'hr', 'ek', 'et', 'ocr', 'son', 'sil', 'el']; let n = 0;
  for (const [id, v] of Object.entries(d.veri)) { if (!/^(k_[a-z0-9_]{1,60}|b_[a-z0-9]{1,40})$/.test(id) || !v || typeof v !== 'object') continue; const o = {}; for (const a of YAZ) if (typeof v[a] === 'string') o[a] = v[a].slice(0, 600); for (const a of SAY) if (Number.isFinite(v[a])) o[a] = v[a]; if (Array.isArray(v.im)) o.im = v.im.filter(x => Number.isFinite(x?.n)).map(x => ({ n: x.n, t: String(x.t || '').slice(0, 80) }));
    if (id[0] === 'k' ? !o.w : !(o.ad && o.n > 0)) continue; if ((o.g || 0) <= (V[id]?.g || 0)) continue; V[id] = o; if (id[0] === 'k' && !o.sil) n++; }
  yerel.koy('veri', V); yenile(); if (document.body.dataset.e === 'defter') defterCiz(); tost(n ? `${n} kelime geri yüklendi` : 'Yedekteki her şey zaten defterinde');
}

/* ---------- defter ---------- */
let df = 'hepsi', dara = '';
const kutular = k => `<span class="kutu" role="img" aria-label="Öğrenme: 5 üzerinden ${k}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= k ? 'd' : ''}"></i>`).join('')}</span>`;
const isaretli = k => { const i = (k.c || '').toLowerCase().indexOf((k.h || k.w).toLowerCase()); return i < 0 ? esc(k.c) : esc(k.c.slice(0, i)) + `<mark>${esc(k.c.slice(i, i + (k.h || k.w).length))}</mark>` + esc(k.c.slice(i + (k.h || k.w).length)); };
function defterCiz() {
  const T = kelimeler(), og = T.filter(k => k.ku >= 4).length, bek = T.filter(k => k.sr <= Date.now()).length; $('#defter').innerHTML = `<div class="dust"><div class="ic"><h1>Not defterim</h1><div class="ozet"><span><b>${say(T.length)}</b>kelime</span><span><b>${say(og)}</b>öğrenildi</span><span><b>${say(bek)}</b>tekrar bekliyor</span></div></div></div><div class="ic" style="padding-top:16px">` + (T.length ? `<input type="search" id="dq" placeholder="Defterde ara" value="${esc(dara)}" aria-label="Defterde ara"><div class="sec" style="margin:10px 0 6px">${[['hepsi', 'Hepsi'], ['yeni', 'Öğreniyorum'], ['bildi', 'Öğrendim']].map(([v, t]) => `<button data-df="${v}" aria-pressed="${df === v}">${t}</button>`).join('')}</div><div id="dl"></div><p class="satir" style="margin-top:20px"><button class="dugme bos" data-kopya>Listeyi kopyala</button>${U ? '<button class="dugme bos" data-yedek>Yedek al</button><button class="dugme bos" data-yukle>Yedekten yükle</button>' : ''}</p>${U ? '<p class="kucuk" style="margin-top:10px">Defter yalnızca bu cihazda durur. Telefon değiştirirken ya da arada bir yedek al.</p>' : ''}` : `<p style="font-size:18px;margin-bottom:16px">Defterin boş. Kitapta bir kelimeye dokun ve “Deftere ekle”ye bas, burada birikecek.</p><button class="dugme sari" data-git="${K ? 'oku' : 'kitap'}">Okumaya dön</button>${U ? '<p style="margin-top:12px"><button class="dugme bos" data-yukle>Yedekten yükle</button></p>' : ''}`) + '</div>'; dliste();
}
function dliste() { const e = $('#dl'); if (!e) return; const q = dara.toLocaleLowerCase('tr'); const L = kelimeler().filter(k => (df === 'hepsi' || (df === 'bildi') === (k.ku >= 4)) && (!q || k.w.toLowerCase().includes(q) || (k.tr || '').toLocaleLowerCase('tr').includes(q))).sort((a, b) => b.e - a.e);
  e.innerHTML = L.length ? L.map(k => `<div class="kel" data-id="${k.id}"><div class="ust"><div><strong lang="en">${esc(k.w)}</strong>${kutular(k.ku || 0)}<p class="tr">${esc(k.tr || 'Anlam yazılmadı')}</p></div><button class="simge" data-ses="${esc(k.w)}" aria-label="${esc(k.w)} telaffuzu">${ik('ses')}</button><button class="simge" data-duz aria-label="${esc(k.w)} anlamını düzenle">${ik('kalem')}</button><button class="simge" data-dsil aria-label="${esc(k.w)} kelimesini sil">${ik('cop')}</button></div>${k.c ? `<p class="cu" lang="en">${isaretli(k)}</p>` : ''}${k.s ? `<button class="yer" data-yer>${esc(k.ka)}, sayfa ${k.s}</button>` : ''}</div>`).join('') : '<p class="kucuk" style="padding:20px 0">Burada kelime yok.</p>'; }

/* ---------- tekrar ---------- */
const GUN = 864e5, ARA = [0, 1, 3, 7, 16, 35]; let T = null, tmod = yerel.al('mod', 'kart');
const bekleyen = () => kelimeler().filter(k => k.tr && k.sr <= Date.now()).sort((a, b) => a.sr - b.sr);
function rozet() { const n = bekleyen().length, r = $('#rozet'); r.hidden = !n; r.textContent = n > 99 ? '99+' : n; }
const karistir = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
function tekrarBasla(hep) { const L = hep ? karistir(kelimeler().filter(k => k.tr)).slice(0, 15) : bekleyen().slice(0, 20); T = { L: karistir(L), i: 0, d: 0, y: 0, ac: false, hep }; tekrarCiz(); }
function tekrarCiz() {
  const e = $('#tekrar'), n = kelimeler().filter(k => k.tr).length, b = bekleyen(); const mod = `<div class="sec" style="margin:14px 0">${[['kart', 'Kart'], ['test', 'Test']].map(([v, t]) => `<button data-mod="${v}" aria-pressed="${tmod === v}">${t}</button>`).join('')}</div>`;
  if (!T) { const son = kelimeler().filter(k => k.sr > Date.now()).sort((a, c) => a.sr - c.sr)[0]; e.innerHTML = `<div class="dust"><div class="ic"><h1>Tekrar</h1><p style="margin-top:10px;font-size:18px">${!n ? 'Deftere kelime ekledikçe burada çalışacaksın.' : b.length ? `Bugün ${say(b.length)} kelime seni bekliyor.` : `Bugünlük tamam.${son ? ' Sıradaki tekrar: ' + new Date(son.sr).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + '.' : ''}`}</p></div></div><div class="ic">${n ? mod + `<p class="kucuk" style="margin-bottom:16px">${tmod === 'kart' ? 'Kelimeyi gör, anlamını içinden söyle, karta dokunup kontrol et.' : 'Kelimenin doğru Türkçesini dört seçenekten bul.'}</p><p class="satir">${b.length ? `<button class="dugme sari" data-basla>Başla (${Math.min(20, b.length)} kelime)</button>` : `<button class="dugme sari" data-basla="hep">Yine de çalış</button>`}</p>` : `<button class="dugme sari" data-git="${K ? 'oku' : 'kitap'}">Okumaya başla</button>`}</div>`; return; }
  const k = T.L[T.i]; if (!k) { const L = T; T = null; e.innerHTML = `<div class="dust"><div class="ic"><h1>Bitti</h1><div class="ozet"><span><b>${L.d}</b>bildin</span><span><b>${L.y}</b>bilemedin</span></div></div></div><div class="ic"><p style="margin-bottom:16px">${L.y ? 'Bilemediklerin yakında yeniden sorulacak.' : 'Hepsini bildin. Bu kelimeler birkaç gün sonra tekrar karşına çıkacak.'}</p><p class="satir"><button class="dugme sari" data-basla="${bekleyen().length ? '' : 'hep'}">Devam et</button><button class="dugme bos" data-git="${K ? 'oku' : 'kitap'}">Okumaya dön</button></p></div>`; rozet(); return; }
  const ust = `<div class="satir" style="flex-wrap:nowrap;margin-bottom:12px;padding-top:var(--ust)"><div class="cubuk" style="flex:1;margin:0"><i style="width:${T.i / T.L.length * 100}%"></i></div><span class="kucuk">${T.i + 1} / ${T.L.length}</span><button class="simge" data-tbit aria-label="Tekrarı bitir">${ik('x')}</button></div>`; const c = k.c && k.c.length < 260 ? `<p class="c" lang="en">${isaretli(k)}</p>` : '';
  if (tmod === 'kart') e.innerHTML = `<div class="ic">${ust}<button class="kart" data-cevir aria-label="Kartı çevir"><span class="k" lang="en">${esc(k.w)}</span>${c}${T.ac ? `<span class="a">${esc(k.tr)}</span>` : '<span style="font-size:15px">Anlamı için dokun</span>'}</button>${T.ac ? `<div class="ikili"><button class="dugme bos" data-cv="0">Bilemedim</button><button class="dugme" data-cv="1">Bildim</button></div>` : `<div class="ikili"><button class="dugme bos" data-ses="${esc(k.w)}">${ik('ses')}Dinle</button><button class="dugme" data-cevir>Göster</button></div>`}</div>`;
  else { if (!T.sik) { const kis = t => t.split('; ').slice(0, 2).join('; '); const hav = karistir([...new Set(kelimeler().filter(x => x.id !== k.id && x.tr).map(x => kis(x.tr)))]); if (hav.length < 3 && S.size) { const ad = [...S].filter(([w, v]) => v[0] && w.length > 4 && !w.includes(' ')); while (hav.length < 6) hav.push(kis(ad[Math.random() * ad.length | 0][1][0])); } T.sik = karistir([kis(k.tr), ...hav.filter(x => x !== kis(k.tr)).slice(0, 3)]); T.dg = kis(k.tr); }
    e.innerHTML = `<div class="ic">${ust}<div class="kart" style="min-height:200px"><span class="k" lang="en">${esc(k.w)}</span>${c}</div><div class="sik">${T.sik.map((s, i) => `<button data-sik="${i}" ${T.sec != null ? 'disabled' : ''} class="${T.sec == null ? '' : s === T.dg ? 'dogru' : i === T.sec ? 'yanlis' : ''}">${esc(s)}</button>`).join('')}</div>${T.sec != null ? `<p style="margin-top:14px"><button class="dugme sari" style="width:100%" data-sonra>Devam</button></p>` : ''}</div>`; }
}
function cevap(d) { const k = T.L[T.i], v = V[k.id]; if (v) { const ku = d ? Math.min(5, (v.ku || 0) + 1) : 0; kaydet(k.id, { ku, sr: d ? Date.now() + ARA[ku] * GUN - 36e5 * 4 : Date.now() + 6e5, d: (v.d || 0) + (d ? 1 : 0), y: (v.y || 0) + (d ? 0 : 1) }); } d ? T.d++ : T.y++; if (!d && !k.yine) T.L.push({ ...k, yine: 1 }); }
const ileri = () => { T.i++; T.ac = false; T.sik = null; T.sec = null; tekrarCiz(); $('#tekrar').scrollTop = 0; };

/* ---------- gezinme ve olaylar ---------- */
async function okuSekmesi() { // Oku sekmesi: açık kitap, yoksa son okunan, o da yoksa kitaplık
  if (K) { git('oku'); if ($('.sy', met)) yenidenDiz(); return; }
  const s = Object.entries(V).filter(([k, v]) => k.startsWith('b_') && !v.sil).sort((a, b) => (b[1].son || 0) - (a[1].son || 0))[0]; if (!s || document.body.dataset.e === 'kitap' || !(await oku_('kitap', s[0].slice(2)))) return git('kitap');
  kitapAc(s[0].slice(2)).catch(acHata);
}
const acHata = e => { mesaj(`<div class="bekle">${esc(e?.message || 'Kitap açılamadı.')}</div>`); K = null; };
function git(e) { kelimeKapat(); panelKapat(); if (document.body.dataset.e === 'oku' && e !== 'oku') { clearTimeout(konT); yerKaydet(); }
  document.body.dataset.e = e; $$('#sekme button').forEach(b => b.setAttribute('aria-current', b.dataset.git === e || (e === 'kitap' && b.dataset.git === 'oku'))); if (e === 'kitap') kitaplik(); if (e === 'defter') defterCiz(); if (e === 'tekrar') { T = null; sozYukle().catch(() => { }); tekrarCiz(); } if (e === 'oku' && K) isaretle(); }
document.addEventListener('click', async ev => {
  const b = ev.target.closest('button,[data-dosya]'); const g = k => b?.dataset[k];
  if (!b) { if (ev.target.id === 'perde') return panelKapat(); const m = ev.target.closest('#metin,#deneme'); if (m) { if (getSelection()?.toString().trim() || Date.now() - kaydi < 350) return; if (!kelimeYakala(ev, m)) kelimeKapat(); } return; }
  if ('git' in b.dataset) return g('git') === 'oku' ? document.body.dataset.e !== 'oku' && okuSekmesi() : git(g('git'));
  if ('dosya' in b.dataset) return $('#dosya').click();
  if ('kitap' in b.dataset) { if (!(await oku_('kitap', g('kitap')))) return $('#dosya').click(); if (K?.fp === g('kitap')) return okuSekmesi(); return kitapAc(g('kitap')).catch(acHata); }
  if ('ksil' in b.dataset) { const id = g('ksil'), ad = V['b_' + id].ad; kaydet('b_' + id, { sil: 1 }); kitaplik(); const t = setTimeout(async () => { if (!V['b_' + id]?.sil) return; try { await is('kitap', 'readwrite', s => s.delete(id)); await is('sayfa', 'readwrite', s => s.delete(IDBKeyRange.bound(id + ':', id + ':￿'))); } catch { } if (K?.fp === id) K = null; }, 6500); return tost(`${ad.slice(0, 28)} kaldırıldı`, 'Geri al', () => { clearTimeout(t); kaydet('b_' + id, { sil: 0 }); kitaplik(); }); }
  if (b.id === 'oad' && K) return gitPanel(); if (b.id === 'bayar') return ayarPanel(); if (b.id === 'bara' && K) return araPanel();
  if ('kapat' in b.dataset) return kelimeKapat(); if ('pkapat' in b.dataset) return panelKapat(); if ('ses' in b.dataset) return seslendir(g('ses')); if ('ekle' in b.dataset) return ekle(g('ekle') === 'obek'); if ('obek' in b.dataset) return ekle(true); if ('ai' in b.dataset) return cumledeAnlam();
  if ('cev' in b.dataset) return cevir(+g('cev')); if ('hepsi' in b.dataset) return tumunuHazirla(g('hepsi')).catch(acHata); if ('tekrar' in b.dataset) return goster(+g('tekrar')); if ('asil' in b.dataset) return asilAc(+g('asil')); if ('sayfa' in b.dataset) { panelKapat(); return goster(+g('sayfa'), 'p' in b.dataset ? { p: +g('p') } : {}); }
  if ('a' in b.dataset) { A[g('a')] = g('a') === 'ara' ? +g('v') : g('v'); ayarUygula(); return ayarPanel(); } if ('boy' in b.dataset) { A.boy = Math.min(30, Math.max(15, A.boy + +g('boy'))); ayarUygula(); $('#aboy').value = A.boy; return; }
  if ('im' in b.dataset) { const im = (KAYIT().im || []).filter(x => x.n !== simdi.s); if (im.length === (KAYIT().im || []).length) im.push({ n: simdi.s, t: ($(`.sy[data-n="${simdi.s}"] p`, met)?.textContent || '').slice(0, 70) }); kaydet('b_' + K.fp, { im }); return gitPanel(); }
  if (b.id === 'akap') { $('#asil').classList.remove('acik'); $('#asil .kay').innerHTML = ''; return; } if (b.id === 'abuy') { const im = $('#asil img'); if (!im) return; const n = (+im.dataset.b + 1) % 3; im.dataset.b = n; im.style.width = [100, 180, 260][n] + '%'; const k = $('#asil .kay'); k.scrollLeft = (k.scrollWidth - k.clientWidth) / 2; return; }
  if ('df' in b.dataset) { df = g('df'); $$('[data-df]').forEach(x => x.setAttribute('aria-pressed', x.dataset.df === df)); return dliste(); }
  const kel = b.closest('.kel'); if (kel) { const id = kel.dataset.id, v = V[id]; if ('dsil' in b.dataset) { kaydet(id, { sil: 1 }); yenile(); defterCiz(); return tost('Silindi', 'Geri al', () => { kaydet(id, { sil: 0 }); yenile(); defterCiz(); }); } if ('yer' in b.dataset) { if (!(await oku_('kitap', v.fp))) return tost('Bu kitabın dosyası bu cihazda yok.'); return kitapAc(v.fp, null, { s: v.s, ara: [v.c?.slice(0, 50), v.h] }); }
    if ('duz' in b.dataset) { panel(pbas(esc(v.w)) + `<form id="df" data-id="${id}" style="margin-top:12px"><label class="ayar" style="display:block"><span>Türkçe anlamı</span><input type="text" id="dt" value="${esc(v.tr)}"></label><button class="dugme sari" style="width:100%;margin-bottom:12px">Kaydet</button></form>`); return $('#dt').focus(); } }
  if ('kopya' in b.dataset) { const t = kelimeler().sort((a, c) => a.w.localeCompare(c.w)).map(k => `${k.w}\t${k.tr}\t${k.c || ''}`).join('\n'); return navigator.clipboard.writeText(t).then(() => tost('Liste kopyalandı'), () => tost('Kopyalanamadı.')); }
  if ('yedek' in b.dataset) return yedekAl(); if ('yukle' in b.dataset) return $('#yedek').click(); if ('kur' in b.dataset) { const s = U.kurSor; U.kurSor = null; s?.prompt(); await s?.userChoice; return kitaplik(); }
  if ('mod' in b.dataset) { tmod = g('mod'); yerel.koy('mod', tmod); return tekrarCiz(); } if ('basla' in b.dataset) return tekrarBasla(g('basla') === 'hep'); if ('tbit' in b.dataset) { T = null; return tekrarCiz(); } if ('cevir' in b.dataset) { T.ac = true; return tekrarCiz(); } if ('cv' in b.dataset) { cevap(g('cv') === '1'); return ileri(); } if ('sonra' in b.dataset) return ileri();
  if ('sik' in b.dataset && T.sec == null) { T.sec = +g('sik'); cevap(T.sik[T.sec] === T.dg); return tekrarCiz(); }
});
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'gf') { const n = +$('#gn').value; if (n >= 1 && n <= K.n) { panelKapat(); goster(n); } else tost(`1 ile ${K.n} arasında bir sayı yaz.`); } if (e.target.id === 'af') { $('#an').blur(); ara($('#an').value); } if (e.target.id === 'df') { kaydet(e.target.dataset.id, { tr: $('#dt').value.trim(), el: 1 }); panelKapat(); defterCiz(); tost('Kaydedildi'); } });
document.addEventListener('input', e => { if (e.target.id === 'gr') $('#gn').value = e.target.value; if (e.target.id === 'gn') $('#gr').value = e.target.value; if (e.target.id === 'aboy') { A.boy = +e.target.value; ayarUygula(); } if (e.target.id === 'dq') { dara = e.target.value; dliste(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#asil').classList.contains('acik')) return $('#akap').click(); kelimeKapat(); panelKapat(); } if (document.body.dataset.e === 'oku' && !$('.alt.acik') && !/INPUT|TEXTAREA/.test(e.target.tagName)) { if (e.key === 'ArrowRight' || e.key === 'PageDown') cevir(1); if (e.key === 'ArrowLeft' || e.key === 'PageUp') cevir(-1); } });
$('#yedek').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; yedekYukle(f); });
$('#dosya').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; dosyaAl(f); });
document.addEventListener('dragover', e => e.preventDefault()); document.addEventListener('drop', e => { e.preventDefault(); dosyaAl(e.dataTransfer.files[0]); });
document.addEventListener('visibilitychange', () => { if (document.hidden && K) { clearTimeout(konT); yerKaydet(); } if (document.hidden) gonder(); else { onden(); if (K?.tumu) { kilit = null; uyanik(true); } } });
new ResizeObserver(() => { if (pen.clientWidth && pen.clientWidth !== EN || pen.clientHeight && pen.clientHeight + 'px' !== met.style.getPropertyValue('--yuk')) yenidenDiz(); }).observe(pen); document.fonts?.addEventListener?.('loadingdone', yenidenDiz);
for (const e of [pen, $('#perde'), $('#kitap')]) e.addEventListener('click', () => { }); // iOS Safari düz metne dokunmayı ancak böyle iletir
ayarUygula(); git('kitap'); rozet(); baglan(); sozYukle().catch(() => { });
window.KK = { dosyaAl, goster, sayfa, get K() { return K; }, V, hepsi, kisalt };
}
