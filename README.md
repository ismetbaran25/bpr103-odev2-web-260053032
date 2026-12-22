# BPR 103 Ödev 2 – Kafe Sipariş Sistemi

- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: İsmet Baran Kargaoğlu
- Öğrenci No: 260053032
- Program: Bilgisayar Programcılığı
- GitHub Kullanıcı Adı: ismetbaran25
- GitHub Repo Linki: https://github.com/ismetbaran25/bpr103-odev2-api-260053032, https://github.com/ismetbaran25/bpr103-odev2-web-260053032
- Yayın Adresi (Ön Yüz): https://ismetbaran25.github.io/bpr103-odev2-web-260053032/
- API Adresi: https://bpr103-odev2-api-260053032.onrender.com

## Steel Series Kafe Uygulaması

Steel Series kafesinin müşterilerinin menüyü inceleyip sipariş verdiği, çalışanların da ürünleri ve siparişleri yönettiği ön yüz. Bütün veriler kendi API'mden (Render) gelir.

### Müşteri sekmesi

![Müşteri sekmesi](ekran-goruntuleri/musteri.png)

### Yönetim sekmesi

![Yönetim sekmesi](ekran-goruntuleri/yonetim.png)

## Özellikler

**Müşteri sekmesi**
- Menü ve döviz kurları sayfa açılınca `Promise.all` ile aynı anda istenir.
- Fiyatlar TL, avro ve dolar olarak gösterilir (`85 TL · ≈ 1,55 € · ≈ 1,65 $`); kurun tarihi listenin üstünde yazar.
- Döviz alınamazsa menü yine görünür, fiyatlar yalnızca TL yazılır ve "Döviz kurları şu an alınamıyor." uyarısı çıkar.
- Kategori butonları, arama formu, "Yalnızca vejetaryen", "Yalnızca stokta olanlar" ve fiyata göre artan/azalan sıralama. Her seçim API'ye sorgu parametresiyle yeni bir istek gönderir; gönderilen istek yolu listenin üstünde görünür.
- Stokta olmayan ürünler soluk görünür, "Tükendi" etiketi taşır ve sepete eklenemez.
- `localStorage`'da saklanan sepet: adet artırma, azaltma, çıkarma; bilgi amaçlı toplam.
- Sipariş gönderme: başarılı olursa sunucunun hesapladığı toplamla onay gösterilir, sepet boşalır ve konfeti patlar; başarısız olursa sunucunun bütün hata mesajları liste halinde gösterilir ve sepet korunur.
- Sipariş takibi: son siparişin numarası kendiliğinden yazılır, durum Türkçe ve kendi rengiyle gösterilir.

**Yönetim sekmesi**
- İstatistik kartları: ürün sayısı, ortalama fiyat, stokta olmayan ürün sayısı ve kategorilere göre ürün sayıları.
- Ürün listesi; her satırda "Düzenle" ve "Sil" (onay alınarak).
- Ürün ekleme ve düzenleme formu ("Ekle" / "Güncelle" / "Vazgeç"); sunucunun denetim hataları formun üstünde liste halinde gösterilir.
- Sipariş paneli: en yeni en üstte, durum filtresi (Tümü / Hazırlanıyor / Hazır / Teslim edildi), durumu ilerletme, iptal ve "Yenile".

**Genel**
- Seçili sekme `localStorage`'da saklanır (`odev2-sekme`); sayfa yenilenince son sekme açılır. Diğer anahtarlar: `odev2-sepet`, `odev2-sonSiparis`.
- API'den veri gösteren her alanda yükleniyor, hata, boş sonuç ve başarılı durumları vardır.
- Önce mobil tasarım; 768px ve 1100px kırılma noktaları, Flexbox ve Grid.
- API'den ve kullanıcıdan gelen metinler sayfaya yalnızca `textContent` ile konur.

## Kullanılan teknolojiler

- HTML, CSS, JavaScript (ES modülleri)
- [Vite](https://vite.dev/) (Vanilla JavaScript şablonu)
- npm paketi: **[canvas-confetti](https://www.npmjs.com/package/canvas-confetti)**: Sipariş başarıyla gönderildiğinde ekranda konfeti patlatır.

| Dosya | Görevi |
|---|---|
| `src/config.js` | API adresi, kategori ve durum adları |
| `src/api.js` | Kendi API'me giden bütün istekler (tek `istekGonder` fonksiyonu) |
| `src/doviz.js` | Döviz kuru isteği |
| `src/ekran.js` | Sayfaya çizen fonksiyonlar |
| `src/musteri.js` | Müşteri sekmesinin olayları |
| `src/yonetim.js` | Yönetim sekmesinin olayları |
| `src/main.js` | Giriş: sekmeler ve başlatma |

## Kullanılan dış API

- **Frankfurter API** (anahtar istemeyen, herkese açık döviz kuru API'si)
- Belgeler: https://frankfurter.dev/
- Kullanılan uç nokta (v1): `https://api.frankfurter.dev/v1/latest?base=TRY&symbols=EUR,USD`
- Cevaptaki `rates.EUR` ve `rates.USD` değerleri fiyatlarla çarpılır; `date` alanı kurun tarihi olarak gösterilir.

## Kendi bilgisayarında çalıştırma

```
git clone https://github.com/ismetbaran25/bpr103-odev2-web-260053032.git
cd bpr103-odev2-web-260053032
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır. Yayın için `npm run build` komutu `docs` klasörünü üretir; GitHub Pages `main` dalının `/docs` klasöründen yayınlar.

## Bilinen sınırlar

API, Render'ın ücretsiz planında çalışıyor. Sunucu 15 dakika istek almazsa uyur ve ilk istek bir dakikaya kadar sürebilir; bu sırada ekranda "Yükleniyor..." görünür. Veriler sunucudaki JSON dosyalarında tutulduğu için sunucu yeniden başladığında ya da uyuyup uyandığında eklenen ürünler, yapılan değişiklikler ve siparişler kaybolur; veriler depodaki ilk haline döner. Gerçek bir uygulamada bu sorun veritabanı kullanılarak çözülür.
Teslim edilen rapor `rapor/` klasöründedir.
