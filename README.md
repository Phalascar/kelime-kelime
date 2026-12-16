# Kelime kelime

Telefonda İngilizce kitap okumak için bir uygulama. Kendi PDF kitabını açarsın, bilmediğin kelimeye dokununca Türkçesi çıkar, kelimeyi deftere ekler, sonra kartlarla tekrar edersin.

## Telefona kurmak

**iPhone, iPad:** Uygulamanın adresini Safari'de aç, Paylaş düğmesine bas, "Ana Ekrana Ekle"yi seç. Kitabını ana ekrandaki uygulamadan aç; Safari'de açtığın kitap oraya geçmez.

**Android:** Adresi Chrome'da aç, "Kur" düğmesine bas ya da ⋮ menüsünden "Ana ekrana ekle"yi seç.

İlk açılışta yaklaşık 20 MB iner. Kitaplık ekranının en altında "İnternetsiz kullanıma hazır." yazınca bağlantı gerekmez.

## Neler yapar

- PDF'in yazısını telefon ekranına göre yeniden dizer, metni değiştirmez. Sayfalar yana kaydırarak ya da oklarla çevrilir. Yazı boyu, satır aralığı, renk ve harf ayarlanır, kaldığın yer saklanır.
- Dokunduğun kelimenin kökünü bulup Türkçesini gösterir. "Figure out" gibi öbekleri tanır.
- Taranmış (resim) sayfaların yazısını telefonda tanır. Harf hatası olabilir; sayfa numarasına dokununca sayfanın aslı açılır.
- Taranmış kitabın bütün sayfalarını önceden hazırlar ("Tamamını hazırla"), sonra sayfalar beklemeden açılır.
- Defterdeki kelimeler metinde sarı görünür. Kart ve dört şıklı test vardır; bildiklerin seyrek, bilemediklerin sık sorulur.
- Defterin yedeği dosya olarak alınır ve geri yüklenir.

## Kitaplar ve gizlilik

Burada hiçbir kitap yoktur, kitabı sen açarsın. Açtığın dosya ve defterin yalnızca kendi cihazında durur, bir sunucuya gönderilmez. "Cümleyi Google Çeviri'de aç" düğmesine basarsan o cümle Google'a gider.

## Geliştirme

Derleme adımı yok, klasör olduğu gibi yayınlanır. Denemek için:

```bash
python3 -m http.server 8000
```

Bir dosyayı değiştirince `sw.js` içindeki `kk-app-…` adını da değiştir, yoksa kurulu uygulamalar eski sürümde kalır. Kelime karşılıkları `gelistirme/sozluk/` içinde, satır başına `kelime=anlam`.

## Lisanslar

- Uygulama: GPL 3 veya üstü (`LICENSE`).
- `sozluk.json`: [FreeDict](https://freedict.org/) İngilizce–Türkçe 0.3 (kaynağı gtksozluk, Mehmet Ali Vardar; GPL 2 veya üstü) ile bu uygulama için yazılan karşılıkların birleşimi. GPL 3 veya üstü.
- `eng.traineddata.gz`: [Tesseract](https://github.com/tesseract-ocr/tessdata) İngilizce verisi, Apache 2.0.
- Çalışırken yüklenenler: [pdf.js](https://mozilla.github.io/pdf.js/) ve [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0), Literata ve Instrument Sans yazı tipleri (SIL OFL).
