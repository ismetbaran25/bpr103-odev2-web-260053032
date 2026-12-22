// API'nin adresi (Render)
export const API_ADRESI = "https://bpr103-odev2-api-260053032.onrender.com";

// API'deki denetim.js ile birebir aynı kategori listesi
export const KATEGORILER = ["kahve", "soguk-icecek", "atistirmalik", "tatli"];

// Ekranda gösterilecek Türkçe adlar
export const KATEGORI_ADLARI = {
  kahve: "Kahve",
  "soguk-icecek": "Soğuk içecek",
  atistirmalik: "Atıştırmalık",
  tatli: "Tatlı",
};

export const DURUM_ADLARI = {
  hazirlaniyor: "Hazırlanıyor",
  hazir: "Hazır",
  "teslim-edildi": "Teslim edildi",
};

// Her durumdan sonra gelen durum (teslim edilmişin sonrası yok)
export const SONRAKI_DURUM = {
  hazirlaniyor: "hazir",
  hazir: "teslim-edildi",
};
