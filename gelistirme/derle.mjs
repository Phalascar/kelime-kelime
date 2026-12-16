/* FreeDict (stardict) + kendi sözlüğümüz -> sozluk.json  {w:[kisa, ayrinti[]]} */
import fs from 'fs'; import {execFileSync} from 'child_process';
const [,, hamYol, cikti] = process.argv;
const fd = JSON.parse(fs.readFileSync(hamYol)); const ek = {}; let cift = 0;
for (const f of ['1.txt', '2.txt', '3.txt', '4.txt', '5.txt', '6.txt', '7.txt', '8.txt', '9.txt']) if (fs.existsSync('sozluk/' + f)) for (const l of fs.readFileSync('sozluk/' + f, 'utf8').split('\n')) {
  const i = l.indexOf('='); if (i < 1) continue; const k = l.slice(0, i).trim(), v = l.slice(i + 1).trim(); if (ek[k]) cift++; ek[k] = v;
}
const coz = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
const TUR = /^\((?:A\.B\.D|k\.\s?dili|argo|ing|huk|tic|den|müz|ask|tıb|fiz|kim|bot|zool|anat|gram|eski|[a-zçğıöşü]{2,5})\.?\)\.?$/i;
const temiz = h => { // her <li><div>..</div></li> bir anlam
  const out = []; let bekle = '';
  for (const m of h.matchAll(/<li><div>(.*?)<\/div><\/li>|^<div>([^<]+)<\/div>$/g)) {
    let t = coz((m[1] ?? m[2]).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/\s*[.]$/, '').trim();
    if (!t) continue; if (TUR.test(t)) { bekle = t; continue; }
    if (bekle) { t = bekle + ' ' + t; bekle = ''; }
    if (!out.includes(t)) out.push(t);
  }
  if (!out.length) { const t = coz(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(); if (t) out.push(t); }
  return out;
};
const S = {}; let n = 0;
for (const w in fd) {
  const ay = []; for (const h of fd[w]) { let u = 0; const g = []; for (const t of temiz(h)) { if (u > 260 || g.length > 8) break; const k = t.length > 120 ? t.slice(0, 117) + '…' : t; g.push(k); u += k.length; } if (g.length) ay.push(g.join('; ')); }
  if (ay.length) { S[w] = ['', ay.slice(0, 4)]; n++; }
}
for (const w in ek) S[w] = [ek[w], S[w] ? S[w][1] : []];
// satır satır: kelime \t kısa \t ayrıntı(| ile)
const sat = Object.keys(S).sort().map(w => JSON.stringify([w, S[w][0], ...S[w][1]]));
fs.writeFileSync(cikti, '[\n' + sat.join(',\n') + '\n]\n');
console.log('freedict', n, 'kendi', Object.keys(ek).length, 'cift', cift, 'toplam', sat.length, 'KB', Math.round(fs.statSync(cikti).size / 1024));
