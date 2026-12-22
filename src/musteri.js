import confetti from "canvas-confetti";
import { urunleriGetir, urunYoluOlustur, siparisGonder, siparisGetir } from "./api.js";
import { kurlariGetir } from "./doviz.js";
import {
  durumYaz,
  hataMesaji,
  hataListesiCiz,
  urunKartlariCiz,
  sepetCiz,
  siparisOzetiCiz,
} from "./ekran.js";

const SEPET_ANAHTARI = "odev2-sepet";
const SON_SIPARIS_ANAHTARI = "odev2-sonSiparis";

// ---------- Sayfadaki öğeler ----------
const urunListesi = document.querySelector("#urunListesi");
const menuDurumu = document.querySelector("#menuDurumu");
const istekYolu = document.querySelector("#istekYolu");
const kurBilgisi = document.querySelector("#kurBilgisi");

const kategoriButonlari = document.querySelectorAll(".kategori-butonu");
const siralamaButonlari = document.querySelectorAll(".siralama-butonu");
const aramaFormu = document.querySelector("#aramaFormu");
const aramaKutusu = document.querySelector("#aramaKutusu");
const araButonu = document.querySelector("#araButonu");
const vejetaryenKutusu = document.querySelector("#vejetaryenKutusu");
const stoktaKutusu = document.querySelector("#stoktaKutusu");

const sepetListesi = document.querySelector("#sepetListesi");
const sepetToplami = document.querySelector("#sepetToplami");
const siparisFormu = document.querySelector("#siparisFormu");
const masaNo = document.querySelector("#masaNo");
const siparisButonu = document.querySelector("#siparisButonu");
const siparisDurumu = document.querySelector("#siparisDurumu");
const siparisHatalari = document.querySelector("#siparisHatalari");
const siparisOnayi = document.querySelector("#siparisOnayi");

const takipFormu = document.querySelector("#takipFormu");
const takipNo = document.querySelector("#takipNo");
const takipButonu = document.querySelector("#takipButonu");
const takipDurumu = document.querySelector("#takipDurumu");
const takipSonucu = document.querySelector("#takipSonucu");

// ---------- Durum ----------
let tumUrunler = [];   // sayfa açılışında filtresiz istenen liste (sepet bunu kullanır)
let kurlar = null;     // döviz alınamazsa null kalır
const filtreler = { kategori: "", ara: "", vejetaryen: false, stokta: false, sirala: "" };
let sepet = JSON.parse(localStorage.getItem(SEPET_ANAHTARI)) || [];

// ---------- Menü ----------

// İstek sürerken filtre butonları pasif olsun
function filtreleriKilitle(kilitli) {
  for (const buton of [...kategoriButonlari, ...siralamaButonlari, araButonu]) {
    buton.disabled = kilitli;
  }
  vejetaryenKutusu.disabled = kilitli;
  stoktaKutusu.disabled = kilitli;
}

// Seçili filtre butonları "secili" sınıfını alsın
function seciliButonlariGoster() {
  for (const buton of kategoriButonlari) {
    buton.classList.toggle("secili", buton.dataset.kategori === filtreler.kategori);
  }
  for (const buton of siralamaButonlari) {
    buton.classList.toggle("secili", buton.dataset.sirala === filtreler.sirala);
  }
}

function menuyuCiz(urunler) {
  if (urunler.length === 0) {
    urunListesi.replaceChildren();
    durumYaz(menuDurumu, "Aradığınız özelliklerde ürün bulunamadı.");
    return;
  }
  durumYaz(menuDurumu, "");
  urunKartlariCiz(urunListesi, urunler, kurlar, sepeteEkle);
}

function kurBilgisiniYaz() {
  if (kurlar) {
    kurBilgisi.textContent = `Döviz kurları ${kurlar.tarih} tarihli (Frankfurter).`;
    kurBilgisi.classList.remove("uyari");
  } else {
    kurBilgisi.textContent = "Döviz kurları şu an alınamıyor.";
    kurBilgisi.classList.add("uyari");
  }
}

// Filtre değişince API'ye yeni istek gönderir
async function menuyuYukle() {
  istekYolu.textContent = "İstek: " + urunYoluOlustur(filtreler);
  seciliButonlariGoster();
  urunListesi.replaceChildren();
  durumYaz(menuDurumu, "Yükleniyor...");
  filtreleriKilitle(true);

  try {
    const urunler = await urunleriGetir(filtreler);
    menuyuCiz(urunler);
  } catch (hata) {
    durumYaz(menuDurumu, hataMesaji(hata), true);
  } finally {
    filtreleriKilitle(false);
  }
}

// ---------- Sepet ----------

function sepetiKaydet() {
  localStorage.setItem(SEPET_ANAHTARI, JSON.stringify(sepet));
}

function sepetiGoster() {
  const toplam = sepetCiz(sepetListesi, sepet, tumUrunler, { artir, azalt, cikar });
  sepetToplami.textContent = `Toplam (bilgi amaçlı): ${toplam} TL`;
}

function sepeteEkle(urunId) {
  const kalem = sepet.find((k) => k.urunId === urunId);
  if (kalem) {
    artir(urunId);
    return;
  }
  sepet = [...sepet, { urunId, adet: 1 }];
  sepetiKaydet();
  sepetiGoster();
}

function artir(urunId) {
  sepet = sepet.map((k) => (k.urunId === urunId ? { ...k, adet: Math.min(k.adet + 1, 10) } : k));
  sepetiKaydet();
  sepetiGoster();
}

function azalt(urunId) {
  sepet = sepet
    .map((k) => (k.urunId === urunId ? { ...k, adet: k.adet - 1 } : k))
    .filter((k) => k.adet > 0);
  sepetiKaydet();
  sepetiGoster();
}

function cikar(urunId) {
  sepet = sepet.filter((k) => k.urunId !== urunId);
  sepetiKaydet();
  sepetiGoster();
}

// ---------- Sipariş ----------

async function siparisiGonder(olay) {
  olay.preventDefault();
  siparisHatalari.replaceChildren();
  siparisOnayi.replaceChildren();
  durumYaz(siparisDurumu, "Yükleniyor...");
  siparisButonu.disabled = true;

  // Yalnızca masa no ve kalemler gönderilir; toplam GÖNDERİLMEZ.
  const siparis = {
    masaNo: Number(masaNo.value),
    kalemler: sepet.map((k) => ({ urunId: Number(k.urunId), adet: Number(k.adet) })),
  };

  try {
    const yeniSiparis = await siparisGonder(siparis);
    durumYaz(siparisDurumu, "Siparişiniz alındı!");
    siparisOzetiCiz(siparisOnayi, yeniSiparis);

    sepet = [];
    sepetiKaydet();
    sepetiGoster();

    localStorage.setItem(SON_SIPARIS_ANAHTARI, String(yeniSiparis.id));
    takipNo.value = yeniSiparis.id;
    confetti();
  } catch (hata) {
    durumYaz(siparisDurumu, "Sipariş gönderilemedi:", true);
    hataListesiCiz(siparisHatalari, hata);   // sepet korunur
  } finally {
    siparisButonu.disabled = false;
  }
}

// ---------- Sipariş takibi ----------

async function siparisiSorgula(olay) {
  olay.preventDefault();
  takipSonucu.replaceChildren();
  durumYaz(takipDurumu, "Yükleniyor...");
  takipButonu.disabled = true;

  try {
    const siparis = await siparisGetir(Number(takipNo.value));
    durumYaz(takipDurumu, "");
    siparisOzetiCiz(takipSonucu, siparis);
  } catch (hata) {
    durumYaz(takipDurumu, hataMesaji(hata), true);   // 404: "Sipariş bulunamadı."
  } finally {
    takipButonu.disabled = false;
  }
}

// ---------- Olaylar ----------

function olaylariBagla() {
  for (const buton of kategoriButonlari) {
    buton.addEventListener("click", () => {
      filtreler.kategori = buton.dataset.kategori;
      menuyuYukle();
    });
  }

  for (const buton of siralamaButonlari) {
    buton.addEventListener("click", () => {
      // Seçili sıralamaya tekrar basılırsa sıralama kapanır
      filtreler.sirala = filtreler.sirala === buton.dataset.sirala ? "" : buton.dataset.sirala;
      menuyuYukle();
    });
  }

  aramaFormu.addEventListener("submit", (olay) => {
    olay.preventDefault();
    filtreler.ara = aramaKutusu.value.trim();
    menuyuYukle();
  });

  vejetaryenKutusu.addEventListener("change", () => {
    filtreler.vejetaryen = vejetaryenKutusu.checked;
    menuyuYukle();
  });

  stoktaKutusu.addEventListener("change", () => {
    filtreler.stokta = stoktaKutusu.checked;
    menuyuYukle();
  });

  siparisFormu.addEventListener("submit", siparisiGonder);
  takipFormu.addEventListener("submit", siparisiSorgula);
}

// ---------- Dışarıya açılan fonksiyonlar ----------

// Sayfa açılınca: ürünler ve döviz kurları AYNI ANDA istenir
export async function musteriBaslat() {
  olaylariBagla();
  takipNo.value = localStorage.getItem(SON_SIPARIS_ANAHTARI) || "";
  istekYolu.textContent = "İstek: " + urunYoluOlustur(filtreler);
  seciliButonlariGoster();
  durumYaz(menuDurumu, "Yükleniyor...");
  filtreleriKilitle(true);
  sepetiGoster();

  try {
    const [urunler, gelenKurlar] = await Promise.all([urunleriGetir(), kurlariGetir()]);
    tumUrunler = urunler;
    kurlar = gelenKurlar;   // döviz alınamadıysa null
    kurBilgisiniYaz();
    menuyuCiz(urunler);
    sepetiGoster();
  } catch (hata) {
    durumYaz(menuDurumu, hataMesaji(hata), true);
  } finally {
    filtreleriKilitle(false);
  }
}

// Müşteri sekmesine geçilince menü ve sepet güncel olsun
export async function menuyuGuncelle() {
  try {
    tumUrunler = await urunleriGetir();
    sepetiGoster();
  } catch {
    // Hata menüyü yüklerken gösterilir
  }
  menuyuYukle();
}
