import { API_ADRESI } from "./config.js";

// Kendi API'mize giden BÜTÜN istekler bu fonksiyondan geçer.
async function istekGonder(yol, yontem = "GET", govde) {
  const secenekler = { method: yontem };
  if (govde !== undefined) {
    secenekler.headers = { "Content-Type": "application/json" };
    secenekler.body = JSON.stringify(govde);
  }

  // Sunucu kapalıysa ya da internet yoksa fetch burada hata fırlatır.
  // Bu hatanın durumKodu olmaz; çağıran fonksiyonun catch'ine düşer.
  const cevap = await fetch(API_ADRESI + yol, secenekler);

  // 204 cevabının gövdesi yoktur; json() çağırırsak hata verir.
  if (cevap.status === 204) {
    return null;
  }

  const veri = await cevap.json();

  // 400, 404, 500 gibi cevaplarda sunucunun mesajlarını taşıyan bir hata fırlat
  if (!cevap.ok) {
    const hata = new Error(veri.hata);
    hata.durumKodu = cevap.status;
    hata.ayrintilar = veri.ayrintilar || [];
    throw hata;
  }

  return veri;
}

// ---------- Ürünler ----------

// Filtrelerden istek yolunu oluşturur. Seçilmemiş filtre adrese eklenmez.
export function urunYoluOlustur(filtreler) {
  const parametreler = new URLSearchParams();
  if (filtreler.kategori) {
    parametreler.append("kategori", filtreler.kategori);
  }
  if (filtreler.ara) {
    parametreler.append("ara", filtreler.ara);
  }
  if (filtreler.vejetaryen) {
    parametreler.append("vejetaryen", "true");
  }
  if (filtreler.stokta) {
    parametreler.append("stokta", "true");
  }
  if (filtreler.sirala) {
    parametreler.append("sirala", filtreler.sirala);
  }

  const sorgu = parametreler.toString();
  return sorgu ? "/api/urunler?" + sorgu : "/api/urunler";
}

export function urunleriGetir(filtreler = {}) {
  return istekGonder(urunYoluOlustur(filtreler));
}

export function istatistikleriGetir() {
  return istekGonder("/api/urunler/istatistik");
}

export function urunEkle(urun) {
  return istekGonder("/api/urunler", "POST", urun);
}

export function urunGuncelle(id, urun) {
  return istekGonder(`/api/urunler/${id}`, "PUT", urun);
}

export function urunSil(id) {
  return istekGonder(`/api/urunler/${id}`, "DELETE");
}

// ---------- Siparişler ----------

export function siparisleriGetir(durum) {
  const parametreler = new URLSearchParams();
  if (durum) {
    parametreler.append("durum", durum);
  }
  const sorgu = parametreler.toString();
  return istekGonder(sorgu ? "/api/siparisler?" + sorgu : "/api/siparisler");
}

export function siparisGetir(id) {
  return istekGonder(`/api/siparisler/${id}`);
}

export function siparisGonder(siparis) {
  return istekGonder("/api/siparisler", "POST", siparis);
}

export function siparisDurumunuDegistir(id, durum) {
  return istekGonder(`/api/siparisler/${id}`, "PUT", { durum });
}

export function siparisiIptalEt(id) {
  return istekGonder(`/api/siparisler/${id}`, "DELETE");
}
