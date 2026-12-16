/* İngilizce kelime biçiminden sözlük köküne iner: went -> go, stories -> story */
const DUZENSIZ = Object.fromEntries(`am is are was were been being=be|has had having=have|does did done doing=do|goes went gone=go|said says=say|made=make|took taken=take|came=come|saw seen=see|knew known=know|got gotten=get|gave given=give|found=find|thought=think|told=tell|became=become|left=leave|felt=feel|brought=bring|began begun=begin|kept=keep|held=hold|wrote written=write|stood=stand|heard=hear|meant=mean|met=meet|ran=run|paid=pay|sat=sit|spoke spoken=speak|lay lain=lie|laid=lay|led=lead|grew grown=grow|lost=lose|fell fallen=fall|sent=send|built=build|understood=understand|drew drawn=draw|broke broken=break|spent=spend|rose risen=rise|drove driven=drive|bought=buy|wore worn=wear|chose chosen=choose|ate eaten=eat|flew flown=fly|threw thrown=throw|caught=catch|taught=teach|sold=sell|fought=fight|sang sung=sing|swam swum=swim|drank drunk=drink|rang rung=ring|stole stolen=steal|shook shaken=shake|hid hidden=hide|rode ridden=ride|slept=sleep|won=win|hung=hang|struck stricken=strike|swore sworn=swear|tore torn=tear|woke woken=wake|bit bitten=bite|blew blown=blow|froze frozen=freeze|forgot forgotten=forget|forgave forgiven=forgive|dealt=deal|dug=dig|fed=feed|fled=flee|lent=lend|lit=light|shot=shoot|shone=shine|shrank shrunk=shrink|sank sunk=sink|slid=slide|sought=seek|spun=spin|sprang sprung=spring|stuck=stick|stung=sting|stank stunk=stink|swept=sweep|swung=swing|wept=weep|wound=wind|wove woven=weave|bound=bind|bred=breed|bent=bend|bled=bleed|burnt=burn|clung=cling|crept=creep|dreamt=dream|dwelt=dwell|ground=grind|knelt=kneel|leapt=leap|learnt=learn|spat=spit|sped=speed|spilt=spill|split=split|strode stridden=stride|strove striven=strive|strung=string|arose arisen=arise|awoke awoken=awake|bore borne=bear|beheld=behold|befell befallen=befall|foresaw foreseen=foresee|foretold=foretell|withdrew withdrawn=withdraw|withheld=withhold|withstood=withstand|overcame=overcome|overheard=overhear|overtook overtaken=overtake|undertook undertaken=undertake|undid undone=undo|mistook mistaken=mistake|misled=mislead|misunderstood=misunderstand|rewrote rewritten=rewrite|rebuilt=rebuild|retold=retell|remade=remake|proved proven=prove|shown=show|sewn=sew|sown=sow|sawn=saw|men=man|women=woman|children=child|people=people|feet=foot|teeth=tooth|mice=mouse|geese=goose|lives=life|wives=wife|knives=knife|wolves=wolf|shelves=shelf|halves=half|thieves=thief|selves=self|leaves=leaf|loaves=loaf|better best=good|worse worst=bad|further furthest farther farthest=far|less least=little|elder eldest=old|criteria=criterion|phenomena=phenomenon|crises=crisis|theses=thesis|analyses=analysis|hypotheses=hypothesis|antitheses=antithesis|syntheses=synthesis|climaxes=climax|bases=basis|media=medium|dying=die|lying=lie|tying=tie|vying=vie|an=a|me=I|him=he|us=we|them=they|these=this|those=that|whom=who`.split('|').flatMap(s => { const [a, b] = s.split('='); return a.split(' ').map(x => [x, b]); }));
const KISALT = { "n't": 'not', "'ll": 'will', "'ve": 'have', "'re": 'be', "'d": 'would', "'m": 'be', "'s": '' };
/* verilen biçim için denenecek kökler, en olasıdan başlayarak */
function kokler(ham) {
  let w = ham.toLowerCase().replace(/[’‘`]/g, "'").replace(/^'+|'+$/g, '');
  const out = [w];
  const ekle = x => { if (x && x.length > 1 && !out.includes(x)) out.push(x); };
  if (w === "won't") return [w, 'will']; if (w === "can't") return [w, 'can']; if (w === "shan't") return [w, 'shall'];
  const k = w.match(/^(.+?)(n't|'ll|'ve|'re|'d|'m|'s)$/);
  if (k) { w = k[1]; ekle(w); }
  if (/in'$/.test(ham)) ekle(w.replace(/in'?$/, 'ing'));
  const D = x => { if (Object.hasOwn(DUZENSIZ, x)) ekle(DUZENSIZ[x]); };
  D(w);
  const sade = (x) => {
    let m;
    if (x.endsWith("'s")) ekle(x.slice(0, -2));
    if (x.endsWith('ies') && x.length > 4) ekle(x.slice(0, -3) + 'y');
    if (x.endsWith('ves')) { ekle(x.slice(0, -3) + 'f'); ekle(x.slice(0, -3) + 'fe'); }
    if (/(s|x|z|ch|sh|o)es$/.test(x)) ekle(x.slice(0, -2));
    if (x.endsWith('s') && !/(ss|us|is)$/.test(x)) ekle(x.slice(0, -1));
    if (x.endsWith('ied')) { ekle(x.slice(0, -3) + 'y'); ekle(x.slice(0, -1)); }
    if (/[a-z]{3}men$/.test(x)) ekle(x.slice(0, -2) + 'an');
    for (const e of ['ed', 'ing', 'er', 'est']) if (x.endsWith(e) && x.length > e.length + 1) {
      const g = x.slice(0, -e.length);
      if (/([b-df-hj-np-tv-z])\1$/.test(g) && !/(ll|ss|zz|ff)$/.test(g)) ekle(g.slice(0, -1));
      const e1 = /(at|iz|is|bl|v|c|g|u|s|r|l|n|t|k|m|d|p|b)$/.test(g);
      if (/[^aeiou][aeiou][^aeiouwxy]$/.test(g) && e1) { ekle(g + 'e'); ekle(g); } else { ekle(g); ekle(g + 'e'); }
      if (/ll$/.test(g)) ekle(g.slice(0, -1));
    }
    if (x.endsWith('ier')) ekle(x.slice(0, -3) + 'y'); if (x.endsWith('iest')) ekle(x.slice(0, -4) + 'y');
  };
  sade(w); for (const x of out.slice()) D(x);
  return out;
}
/* kökte yoksa türetme eklerini soyar: helplessly -> helpless, unfilmable -> film */
const ONEK = { un: 'olumsuzluk: -siz / değil', re: 'yeniden', non: 'olumsuzluk: … olmayan', over: 'aşırı', under: 'yetersiz / altında', mis: 'yanlış', dis: 'olumsuzluk / tersi', anti: 'karşıtı', pre: 'önceden', post: 'sonrası', super: 'süper / üst', sub: 'alt', inter: 'arası', co: 'birlikte', ex: 'eski', semi: 'yarı', multi: 'çok', self: 'kendi', mega: 'çok büyük', mini: 'küçük', micro: 'çok küçük', ultra: 'aşırı', pseudo: 'sahte', in: 'olumsuzluk', im: 'olumsuzluk', ir: 'olumsuzluk' };
const SONEK = [['ically', 'ic', 'bir biçimde'], ['ally', 'al', 'bir biçimde'], ['ably', 'able', 'bir biçimde'], ['ibly', 'ible', 'bir biçimde'], ['ily', 'y', 'bir biçimde'], ['ly', '', 'bir biçimde (zarf)'], ['ly', 'e', 'bir biçimde (zarf)'], ['iness', 'y', '-lik (isim)'], ['ness', '', '-lik (isim)'], ['lessness', 'less', '-sizlik'], ['less', '', '-siz'], ['fulness', 'ful', '-lik'], ['ful', '', '-li / dolu'], ['ability', 'able', '-ebilirlik'], ['ibility', 'ible', '-ebilirlik'], ['able', '', '-ebilir'], ['able', 'e', '-ebilir'], ['ment', '', '-me (isim)'], ['ation', 'e', '-me (isim)'], ['ation', '', '-me (isim)'], ['ization', 'ize', '-leştirme'], ['ity', '', '-lik (isim)'], ['ity', 'e', '-lik (isim)'], ['ship', '', '-lik (isim)'], ['hood', '', '-lik (isim)'], ['like', '', 'gibi'], ['ish', '', '-imsi'], ['wise', '', 'bakımından'], ['ize', '', '-leştirmek'], ['ized', 'ize', '-leştirilmiş'], ['ist', '', '-ci / -ist'], ['ism', '', '-cilik / -izm'], ['er', '', '-en kişi veya şey'], ['er', 'e', '-en kişi veya şey'], ['or', '', '-en kişi veya şey'], ['or', 'e', '-en kişi veya şey'], ['y', '', '-li / gibi'], ['y', 'e', '-li / gibi'], ['al', '', 'ile ilgili'], ['ic', '', 'ile ilgili'], ['proof', '', '-e dayanıklı'], ['dom', '', '-lik']];
function bul(ham, var_mi) {
  const ks = kokler(ham);
  for (const k of ks) if (var_mi(k)) return { kok: k, not: '' };
  if (ks[0].length > 1 && var_mi(ks[0][0].toUpperCase() + ks[0].slice(1))) return { kok: ks[0][0].toUpperCase() + ks[0].slice(1), not: '' };
  const turev = (k, d) => {
    for (const [s, y, n] of SONEK) if (k.endsWith(s) && k.length - s.length >= 3) {
      const g = k.slice(0, -s.length) + y, ad = [g];
      if (!y && /([b-df-hj-np-tv-z])\1$/.test(g)) ad.push(g.slice(0, -1));
      for (const a of ad) { if (var_mi(a)) return { kok: a, not: '-' + s + ': ' + n }; }
      if (d) { const r = turev(g, d - 1); if (r) return { kok: r.kok, not: r.not + ' · -' + s + ': ' + n }; }
    }
    return null;
  };
  for (const k of ks) { const r = turev(k, 1); if (r) return r; }
  for (const k of ks) for (const p of Object.keys(ONEK)) if (k.startsWith(p) && k.length - p.length >= 4) {
    const g = k.slice(p.length).replace(/^-/, '');
    for (const a of kokler(g)) if (var_mi(a)) return { kok: a, not: p + '-: ' + ONEK[p] };
    const r = turev(g, 1); if (r) return { kok: r.kok, not: p + '-: ' + ONEK[p] + ' · ' + r.not };
  }
  if (ks[0].includes('-')) { const p = ks[0].split('-').filter(Boolean); const q = p.map(x => bul(x, var_mi)); if (p.length > 1 && q.every(Boolean)) return { parca: q.map((r, i) => ({ ham: p[i], kok: r.kok })), kok: ks[0], not: '' }; }
  return null;
}
if (typeof module !== 'undefined') module.exports = { kokler, bul, DUZENSIZ };
