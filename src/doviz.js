// Frankfurter API (v1): Türk lirası tabanlı güncel avro ve dolar kurları
const DOVIZ_ADRESI = "https://api.frankfurter.dev/v1/latest";

// Hata olursa kendi hatasını kendisi yakalar ve null döndürür.
// Böylece döviz alınamasa bile menü gösterilmeye devam eder.
export async function kurlariGetir() {
  const parametreler = new URLSearchParams({ base: "TRY", symbols: "EUR,USD" });
  try {
    const cevap = await fetch(DOVIZ_ADRESI + "?" + parametreler.toString());
    if (!cevap.ok) {
      return null;
    }
    const veri = await cevap.json();
    return { tarih: veri.date, avro: veri.rates.EUR, dolar: veri.rates.USD };
  } catch {
    return null;
  }
}
