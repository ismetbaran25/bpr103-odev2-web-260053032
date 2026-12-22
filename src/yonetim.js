import {
  istatistikleriGetir,
  urunleriGetir,
  urunEkle,
  urunGuncelle,
  urunSil,
  siparisleriGetir,
  siparisDurumunuDegistir,
  siparisiIptalEt,
} from "./api.js";
import { SONRAKI_DURUM } from "./config.js";
import {
  durumYaz,
  hataMesaji,
  hataListesiCiz,
  istatistikCiz,
  yonetimListesiCiz,
  siparisPaneliCiz,
} from "./ekran.js";

// ---------- Sayfadaki öğeler ----------
const istatistikDurumu = document.querySelector("#istatistikDurumu");
const istatistikKartlari = document.querySelector("#istatistikKartlari");

const formBasligi = document.querySelector("#formBasligi");
const formMesaji = document.querySelector("#formMesaji");
const formHatalari = document.querySelector("#formHatalari");
const urunFormu = document.querySelector("#urunFormu");
const urunAd = document.querySelector("#urunAd");
const urunKategori = document.querySelector("#urunKategori");
const urunFiyat = document.querySelector("#urunFiyat");
const urunAciklama = document.querySelector("#urunAciklama");
const urunVejetaryen = document.querySelector("#urunVejetaryen");
const urunStokta = document.querySelector("#urunStokta");
const kaydetButonu = document.querySelector("#kaydetButonu");
const vazgecButonu = document.querySelector("#vazgecButonu");

const yonetimDurumu = document.querySelector("#yonetimDurumu");
const yonetimListesi = document.querySelector("#yonetimListesi");

const durumButonlari = document.querySelectorAll(".durum-butonu");
const yenileButonu = document.querySelector("#yenileButonu");
const siparisPaneliDurumu = document.querySelector("#siparisPaneliDurumu");
const siparisPaneli = document.querySelector("#siparisPaneli");

// ---------- Durum ----------
let duzenlenenId = null;     // null ise form "Ekle" modunda
let seciliDurum = "";        // sipariş paneli filtresi ("" = Tümü)

// ---------- İstatistikler ----------

async function istatistikleriYukle() {
  durumYaz(istatistikDurumu, "Yükleniyor...");
  try {
    const istatistik = await istatistikleriGetir();
    durumYaz(istatistikDurumu, "");
    istatistikCiz(istatistikKartlari, istatistik);
  } catch (hata) {
    istatistikKartlari.replaceChildren();
    durumYaz(istatistikDurumu, hataMesaji(hata), true);
  }
}

// ---------- Ürün listesi ----------

async function urunListesiniYukle() {
  yonetimListesi.replaceChildren();
  durumYaz(yonetimDurumu, "Yükleniyor...");
  try {
    const urunler = await urunleriGetir();
    if (urunler.length === 0) {
      durumYaz(yonetimDurumu, "Henüz ürün yok.");
      return;
    }
    durumYaz(yonetimDurumu, "");
    yonetimListesiCiz(yonetimListesi, urunler, { duzenle, sil });
  } catch (hata) {
    durumYaz(yonetimDurumu, hataMesaji(hata), true);
  }
}

// ---------- Ürün formu ----------

function formuSifirla() {
  duzenlenenId = null;
  urunFormu.reset();             // alanları boşaltır, "Stokta" yeniden işaretli olur
  formBasligi.textContent = "Ürün ekle";
  kaydetButonu.textContent = "Ekle";
  formHatalari.replaceChildren();
}

function duzenle(urun) {
  duzenlenenId = urun.id;
  urunAd.value = urun.ad;
  urunKategori.value = urun.kategori;
  urunFiyat.value = urun.fiyat;
  urunAciklama.value = urun.aciklama;
  urunVejetaryen.checked = urun.vejetaryen;
  urunStokta.checked = urun.stokta;

  formBasligi.textContent = `Ürünü düzenle (#${urun.id})`;
  kaydetButonu.textContent = "Güncelle";
  formMesaji.textContent = "";
  formHatalari.replaceChildren();
  urunFormu.scrollIntoView({ behavior: "smooth" });
}

async function sil(urun) {
  if (!confirm(`"${urun.ad}" silinsin mi?`)) {
    return;
  }
  formMesaji.textContent = "";
  formHatalari.replaceChildren();
  try {
    await urunSil(urun.id);
    formMesaji.textContent = `"${urun.ad}" silindi.`;
    if (duzenlenenId === urun.id) {
      formuSifirla();
    }
    istatistikleriYukle();
    urunListesiniYukle();
  } catch (hata) {
    hataListesiCiz(formHatalari, hata);
  }
}

async function formuKaydet(olay) {
  olay.preventDefault();
  formMesaji.textContent = "";
  formHatalari.replaceChildren();

  // Fiyat sayı olarak, onay kutuları checked ile gönderilir
  const urun = {
    ad: urunAd.value,
    kategori: urunKategori.value,
    fiyat: Number(urunFiyat.value),
    aciklama: urunAciklama.value,
    vejetaryen: urunVejetaryen.checked,
    stokta: urunStokta.checked,
  };

  kaydetButonu.disabled = true;
  const eskiYazi = kaydetButonu.textContent;
  kaydetButonu.textContent = "Yükleniyor...";

  try {
    if (duzenlenenId === null) {
      const eklenen = await urunEkle(urun);
      formMesaji.textContent = `"${eklenen.ad}" eklendi.`;
    } else {
      const guncel = await urunGuncelle(duzenlenenId, urun);
      formMesaji.textContent = `"${guncel.ad}" güncellendi.`;
    }
    formuSifirla();
    istatistikleriYukle();
    urunListesiniYukle();
  } catch (hata) {
    kaydetButonu.textContent = eskiYazi;
    hataListesiCiz(formHatalari, hata);
  } finally {
    kaydetButonu.disabled = false;
  }
}

// ---------- Sipariş paneli ----------

async function siparisleriYukle() {
  for (const buton of durumButonlari) {
    buton.classList.toggle("secili", buton.dataset.durum === seciliDurum);
  }
  siparisPaneli.replaceChildren();
  durumYaz(siparisPaneliDurumu, "Yükleniyor...");
  yenileButonu.disabled = true;

  try {
    const siparisler = await siparisleriGetir(seciliDurum);
    if (siparisler.length === 0) {
      durumYaz(siparisPaneliDurumu, "Henüz sipariş yok.");
      return;
    }
    durumYaz(siparisPaneliDurumu, "");
    siparisPaneliCiz(siparisPaneli, siparisler, { ilerlet, iptal });
  } catch (hata) {
    durumYaz(siparisPaneliDurumu, hataMesaji(hata), true);
  } finally {
    yenileButonu.disabled = false;
  }
}

async function ilerlet(siparis, buton) {
  buton.disabled = true;
  try {
    await siparisDurumunuDegistir(siparis.id, SONRAKI_DURUM[siparis.durum]);
    siparisleriYukle();
  } catch (hata) {
    buton.disabled = false;
    durumYaz(siparisPaneliDurumu, hataMesaji(hata), true);
  }
}

async function iptal(siparis, buton) {
  if (!confirm(`${siparis.id} numaralı sipariş iptal edilsin mi?`)) {
    return;
  }
  buton.disabled = true;
  try {
    await siparisiIptalEt(siparis.id);
    siparisleriYukle();
  } catch (hata) {
    buton.disabled = false;
    durumYaz(siparisPaneliDurumu, hataMesaji(hata), true);
  }
}

// ---------- Dışarıya açılan fonksiyonlar ----------

export function yonetimBaslat() {
  urunFormu.addEventListener("submit", formuKaydet);
  vazgecButonu.addEventListener("click", () => {
    formuSifirla();
    formMesaji.textContent = "";
  });

  for (const buton of durumButonlari) {
    buton.addEventListener("click", () => {
      seciliDurum = buton.dataset.durum;
      siparisleriYukle();
    });
  }
  yenileButonu.addEventListener("click", siparisleriYukle);

  yonetimYenile();
}

// Yönetim sekmesine her geçişte veriler yenilenir
export function yonetimYenile() {
  istatistikleriYukle();
  urunListesiniYukle();
  siparisleriYukle();
}
