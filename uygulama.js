/* Telefona kurulan sürüm: internetsiz çalışma ve kurulum yardımı */
window.KKO = (() => {
  const yol = a => new URL(a, document.baseURI).href;
  const YAZI = document.querySelector('link[href*="fonts.googleapis"]')?.href;
  const GEREK = [
    yol('sozluk.json'), yol('eng.traineddata.gz'),
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
    'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
    'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
    'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0/tesseract-core-simd-lstm.wasm.js'
  ];
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(navigator.userAgent);
  const kurulu = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const O = { pdfIsci: yol('pdf-isci.js'), ocrIsci: yol('ocr-isci.js'), dil: yol('.').replace(/\/$/, ''), ios, android, kurulu, durum: '', kurSor: null, haber: () => { } };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); O.kurSor = e; O.haber(); });
  addEventListener('appinstalled', () => { O.kurSor = null; O.haber(); });

  async function hazirla() { // internetsiz kullanım için her şeyi telefona indirir
    const sw = navigator.serviceWorker; if (!sw || !isSecureContext) return;
    await sw.register('sw.js'); await sw.ready;
    if (!sw.controller) await new Promise(r => sw.addEventListener('controllerchange', r, { once: true }));
    const c = sw.controller; if (c.state !== 'activated') await new Promise(r => c.addEventListener('statechange', () => c.state === 'activated' && r())); // eski sürümün dosyaları o sırada siliniyor
    const eksik = []; for (const u of GEREK) if (!await caches.match(u)) eksik.push(u);
    let i = 0; const yaz = t => { O.durum = t; O.haber(); };
    for (const u of eksik) { yaz(`İnternetsiz kullanım için hazırlanıyor, ${++i} / ${eksik.length}`); const r = await fetch(u, { mode: 'cors', credentials: 'omit' }); if (!r.ok) throw Error(u); await r.arrayBuffer(); }
    if (YAZI) try { // yazı tipleri olmasa da uygulama çalışır
      const css = await (await fetch(YAZI, { mode: 'cors', credentials: 'omit' })).text();
      for (const m of css.matchAll(/\/\* latin(?:-ext)? \*\/[^}]*?url\((https:[^)]+)\)/g)) if (!await caches.match(m[1])) await (await fetch(m[1], { mode: 'cors', credentials: 'omit' })).arrayBuffer();
    } catch { }
    for (const u of GEREK) if (!await caches.match(u)) throw Error(u);
    yaz('İnternetsiz kullanıma hazır.');
  }
  let sira = Promise.resolve();
  O.hazirla = () => sira = sira.then(hazirla).catch(() => { O.durum = navigator.onLine ? '' : O.durum; O.haber(); });
  addEventListener('load', O.hazirla); navigator.serviceWorker?.addEventListener('controllerchange', O.hazirla); // yeni sürüm gelince eksikleri tamamlar
  return O;
})();
