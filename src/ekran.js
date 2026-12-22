import { KATEGORILER, KATEGORI_ADLARI, DURUM_ADLARI, SONRAKI_DURUM } from "./config.js";

// ---------- Yardımcılar ----------

// Yeni bir öğe oluşturur. Metin her zaman textContent ile konur (innerHTML yok).
function ogeOlustur(etiket, sinif, metin) {
  const oge = document.createElement(etiket);
  if (sinif) {
    oge.className = sinif;
  }
  if (metin !== undefined) {
    oge.textContent = metin;
  }
  return oge;
}

function butonOlustur(metin, tiklaninca) {
  const buton = ogeOlustur("button", "", metin);
  buton.type = "button";
  buton.addEventListener("click", tiklaninca);
  return buton;
}

// Durum yazısı: "Yükleniyor...", hata ya da boş sonuç mesajı
export function durumYaz(oge, metin, hataMi = false) {
  oge.textContent = metin;
  oge.classList.toggle("hata", hataMi);
}

// durumKodu olan hata sunucudan gelir; olmayan hata ağ hatasıdır.
export function hataMesaji(hata) {
  if (hata.durumKodu) {
    return hata.message;
  }
  return "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
}

// Sunucunun bütün hata mesajlarını liste halinde gösterir
export function hataListesiCiz(liste, hata) {
  liste.replaceChildren();
  liste.append(ogeOlustur("li", "", hataMesaji(hata)));
  for (const ayrinti of hata.ayrintilar || []) {
    liste.append(ogeOlustur("li", "", ayrinti));
  }
}

// 85 → "85 TL · ≈ 1,54 € · ≈ 1,67 $"
export function fiyatMetni(fiyat, kurlar) {
  if (!kurlar) {
    return `${fiyat} TL`;
  }
  const avro = (fiyat * kurlar.avro).toFixed(2).replace(".", ",");
  const dolar = (fiyat * kurlar.dolar).toFixed(2).replace(".", ",");
  return `${fiyat} TL · ≈ ${avro} € · ≈ ${dolar} $`;
}

function durumEtiketi(durum) {
  return ogeOlustur("span", `durum-etiketi durum-${durum}`, DURUM_ADLARI[durum] || durum);
}

function saatMetni(isoTarih) {
  return new Date(isoTarih).toLocaleString("tr-TR");
}

// ---------- Müşteri: menü ----------

export function urunKartlariCiz(kap, urunler, kurlar, sepeteEkle) {
  kap.replaceChildren();
  for (const urun of urunler) {
    const kart = ogeOlustur("article", "urun-karti");
    if (!urun.stokta) {
      kart.classList.add("tukendi");
    }

    const etiketler = ogeOlustur("div", "etiketler");
    etiketler.append(ogeOlustur("span", "etiket", KATEGORI_ADLARI[urun.kategori] || urun.kategori));
    if (urun.vejetaryen) {
      etiketler.append(ogeOlustur("span", "etiket vejetaryen", "Vejetaryen"));
    }
    if (!urun.stokta) {
      etiketler.append(ogeOlustur("span", "etiket tukendi-etiketi", "Tükendi"));
    }

    const buton = butonOlustur("Sepete ekle", () => sepeteEkle(urun.id));
    buton.disabled = !urun.stokta;

    kart.append(
      ogeOlustur("h3", "", urun.ad),
      etiketler,
      ogeOlustur("p", "", urun.aciklama),
      ogeOlustur("p", "fiyat", fiyatMetni(urun.fiyat, kurlar)),
      buton
    );
    kap.append(kart);
  }
}

// ---------- Müşteri: sepet ----------

// Sepeti çizer ve bilgi amaçlı toplamı döndürür
export function sepetCiz(liste, sepet, tumUrunler, islemler) {
  liste.replaceChildren();
  let toplam = 0;

  for (const kalem of sepet) {
    const urun = tumUrunler.find((u) => u.id === kalem.urunId);
    const ad = urun ? urun.ad : `Ürün #${kalem.urunId}`;
    const fiyat = urun ? urun.fiyat : 0;
    toplam += fiyat * kalem.adet;

    const satir = ogeOlustur("li", "sepet-satiri");
    satir.append(
      ogeOlustur("span", "", `${ad} × ${kalem.adet}`),
      ogeOlustur("span", "", `${fiyat * kalem.adet} TL`),
      butonOlustur("−", () => islemler.azalt(kalem.urunId)),
      butonOlustur("+", () => islemler.artir(kalem.urunId)),
      butonOlustur("Çıkar", () => islemler.cikar(kalem.urunId))
    );
    liste.append(satir);
  }

  if (sepet.length === 0) {
    liste.append(ogeOlustur("li", "kucuk-yazi", "Sepetiniz boş."));
  }
  return toplam;
}

// Siparişin özeti: onay ekranında ve takipte kullanılır
export function siparisOzetiCiz(kap, siparis) {
  kap.replaceChildren();
  const kutu = ogeOlustur("div", "siparis-ozeti");

  const durumSatiri = ogeOlustur("p", "", "Durum: ");
  durumSatiri.append(durumEtiketi(siparis.durum));

  const kalemListesi = ogeOlustur("ul", "kalem-listesi");
  for (const kalem of siparis.kalemler) {
    kalemListesi.append(
      ogeOlustur("li", "", `${kalem.ad} × ${kalem.adet} = ${kalem.araToplam} TL`)
    );
  }

  kutu.append(
    ogeOlustur("h3", "", `Sipariş no: ${siparis.id}`),
    ogeOlustur("p", "", `Masa: ${siparis.masaNo}`),
    kalemListesi,
    ogeOlustur("p", "fiyat", `Toplam: ${siparis.toplam} TL`),
    durumSatiri,
    ogeOlustur("p", "kucuk-yazi", saatMetni(siparis.olusturmaTarihi))
  );
  kap.append(kutu);
}

// ---------- Yönetim ----------

export function istatistikCiz(kap, istatistik) {
  kap.replaceChildren();

  function kartEkle(baslik, deger) {
    const kart = ogeOlustur("div", "istatistik-karti");
    kart.append(ogeOlustur("strong", "", String(deger)), ogeOlustur("span", "", baslik));
    kap.append(kart);
  }

  kartEkle("Ürün sayısı", istatistik.urunSayisi);
  kartEkle("Ortalama fiyat (TL)", istatistik.ortalamaFiyat);
  kartEkle("Stokta olmayan", istatistik.stoktaOlmayan);
  for (const kategori of KATEGORILER) {
    kartEkle(KATEGORI_ADLARI[kategori], istatistik.kategoriler[kategori] ?? 0);
  }
}

export function yonetimListesiCiz(kap, urunler, islemler) {
  kap.replaceChildren();
  for (const urun of urunler) {
    const satir = ogeOlustur("div", "yonetim-satiri");
    satir.append(
      ogeOlustur("span", "", urun.ad),
      ogeOlustur("span", "etiket", KATEGORI_ADLARI[urun.kategori] || urun.kategori),
      ogeOlustur("span", "", `${urun.fiyat} TL`),
      ogeOlustur("span", urun.stokta ? "etiket vejetaryen" : "etiket tukendi-etiketi",
        urun.stokta ? "Stokta" : "Tükendi"),
      butonOlustur("Düzenle", () => islemler.duzenle(urun)),
      butonOlustur("Sil", () => islemler.sil(urun))
    );
    kap.append(satir);
  }
}

export function siparisPaneliCiz(kap, siparisler, islemler) {
  kap.replaceChildren();
  for (const siparis of siparisler) {
    const kart = ogeOlustur("div", "kutu");
    siparisOzetiCiz(kart, siparis);

    const butonlar = ogeOlustur("div", "buton-grubu");
    const sonraki = SONRAKI_DURUM[siparis.durum];
    if (sonraki) {
      butonlar.append(
        butonOlustur(DURUM_ADLARI[sonraki], (olay) => islemler.ilerlet(siparis, olay.target))
      );
    }
    if (siparis.durum === "hazirlaniyor") {
      butonlar.append(
        butonOlustur("İptal et", (olay) => islemler.iptal(siparis, olay.target))
      );
    }
    kart.append(butonlar);
    kap.append(kart);
  }
}
