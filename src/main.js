import "./style.css";
import { musteriBaslat, menuyuGuncelle } from "./musteri.js";
import { yonetimBaslat, yonetimYenile } from "./yonetim.js";

// Kimlik satırı: alt bilgide de aynısı yazıyor
console.log("BPR103 Ödev 2 | İsmet Baran Kargaoğlu | 260053032");

// ---------- Sekmeler ----------
const SEKME_ANAHTARI = "odev2-sekme";
const sekmeButonlari = document.querySelectorAll(".sekme-butonu");

function sekmeyiAc(sekmeAdi) {
  for (const buton of sekmeButonlari) {
    buton.classList.toggle("secili", buton.dataset.sekme === sekmeAdi);
  }
  document.querySelector("#musteri").classList.toggle("gizli", sekmeAdi !== "musteri");
  document.querySelector("#yonetim").classList.toggle("gizli", sekmeAdi !== "yonetim");
  localStorage.setItem(SEKME_ANAHTARI, sekmeAdi);
}

for (const buton of sekmeButonlari) {
  buton.addEventListener("click", () => {
    sekmeyiAc(buton.dataset.sekme);
    // Sekmeye geçilince o sekmenin verisi güncel olsun
    if (buton.dataset.sekme === "musteri") {
      menuyuGuncelle();
    } else {
      yonetimYenile();
    }
  });
}

// Sayfa açılınca son seçilen sekme açık gelsin
const kayitliSekme = localStorage.getItem(SEKME_ANAHTARI);
sekmeyiAc(kayitliSekme === "yonetim" ? "yonetim" : "musteri");

musteriBaslat();
yonetimBaslat();
