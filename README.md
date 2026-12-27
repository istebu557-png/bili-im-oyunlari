# 🎮 Bilişim Dersi Oyunları

Okulda, bilişim dersi için oynanmak üzere hazırlanmış **20 tarayıcı oyunu** içeren statik bir site. Kurulum gerektirmez; tüm oyunlar tarayıcıda çalışır ve site Netlify'da yayınlanmaya hazırdır.

## Oyunlar

| No | Oyun | Açıklama |
|----|------|----------|
| 1 | [Sayı Tahmin](oyun-01-sayi-tahmin/) | Bilgisayarın tuttuğu sayıyı ipuçlarıyla tahmin et |
| 2 | [Bilgi Yarışması](oyun-02-bilgi-yarismasi/) | Bilişim ve genel kültür sorularıyla bilgini ölç |
| 3 | [Hafıza Kartları](oyun-03-hafiza-kartlari/) | Eş kartları bularak hafızanı güçlendir |
| 4 | [Yılan](oyun-04-yilan/) | Klasik yılan oyunu; yemleri ye, kuyruğuna çarpma |
| 5 | [XOX](oyun-05-xox/) | Üçlü sıralayarak kazan |
| 6 | [Adam Asmaca](oyun-06-adam-asmaca/) | Harf harf tahminle gizli kelimeyi çöz |
| 7 | [Simon](oyun-07-simon/) | Renk ve ses dizisini ezberle, tekrarla |
| 8 | [Onbeş Puzzle](oyun-08-onbes-puzzle/) | Karıştırmalı kutuları doğru sıraya dizer |
| 9 | [Yazma Hızı](oyun-09-yazma-hizi/) | Hızlı ve hatasız yazma hızını ölç |
| 10 | [İkilik Çevirici](oyun-10-ikilik-cevirici/) | Ondalık sayıları ikilik tabana çevir, öğren |
| 11 | [Mantık Kapıları](oyun-11-mantik-kapilari/) | VE / VEYA / DEĞİL kapılarını deneyerek öğren |
| 12 | [Breakout](oyun-12-breakout/) | Topla tuğlaları kır |
| 13 | [Pong](oyun-13-pong/) | Raketle topu savuştur |
| 14 | [Labirent](oyun-14-labirent/) | Ok tuşlarıyla labirentin çıkışını bul |
| 15 | [2048 Kolay](oyun-15-2048-kolay/) | Aynı sayıları birleştir, 2048'e ulaş |
| 16 | [Zihin Yarışı](oyun-16-zihin-yarisi/) | Hızlı sorularla zihnini yarışa sok |
| 17 | [Tepki Süresi](oyun-17-tepki-suresi/) | İşarete ne kadar hızlı tepki verirsin? |
| 18 | [Sıralama Görselleştirme](oyun-18-siralama-gorsellestirme/) | Sıralama algoritmalarının çalışmasını izle |
| 19 | [Beş Harfli Kelime](oyun-19-bes-harfli-kelime/) | Beş harfli kelimeyi ipuçlarıyla tahmin et |
| 20 | [Flappy Kuş](oyun-20-flappy-kus/) | Boşluk tuşuyla kuşu uçur, borulardan geç |

## Netlify'a Yükleme

### Yol A — Netlify Drop (en hızlısı)

1. [app.netlify.com/drop](https://app.netlify.com/drop) adresine git.
2. `bilişim-oyunlari` klasörünü sayfanın üzerine **sürükle-bırak**.
3. Site birkaç saniyede yayına girer; verilen adresi sınıfla paylaş.

### Yol B — GitHub'a bağlama

1. Bu klasörü GitHub deposuna yükle.
2. Netlify'da **Add new site → Import an existing project → GitHub** ile depoyu bağla.
3. Build command alanını boş bırak; **Publish directory** olarak depo kökünü (`.`) seç. Depodaki `netlify.toml` bunu zaten ayarlar.
4. **Deploy site**'e bas; sonraki her push'ta site otomatik güncellenir.

## Yerel Test

`index.html` dosyasını tarayıcıda açman yeterli — oyunların tamamı gömülü HTML/JS ile çalışır, internet bağlantısı gerekmez.

---

Bilişim dersi için hazırlandı.