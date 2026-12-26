import { GUNLUK_ADIM, KAVSAKLAR, gunKodu, saatYaz, veri, type Kavsak } from "@/lib/trafik";

/** Ölçümün grubu: gün türü (hafta içi / hafta sonu) ve saat (0-23) */
function grup(i: number) {
  const haftaSonu = [0, 6].includes(new Date(`${gunKodu(i)}T00:00Z`).getUTCDay());
  return `${haftaSonu ? "sonu" : "ici"}-${saatYaz(i).slice(0, 2)}`;
}

/**
 * Yağmurun trafiği kaç kat artırdığı eksi 1 (0,08 = %8 daha yoğun).
 * Maç ve kaza günleri hesaba katılmaz. Karşılaştıracak ölçüm yoksa null.
 */
function yagmurEtkisi(k: Kavsak): number | null {
  const kuru = new Map<string, { toplam: number; adet: number }>();
  const yagmurlu: { grup: string; arac: number }[] = [];

  k.gercek.forEach((arac, i) => {
    if (k.ozel_gun[gunKodu(i)]) return;
    const g = grup(i);
    if (k.yagmur[i] === 1) {
      yagmurlu.push({ grup: g, arac });
      return;
    }
    const toplanan = kuru.get(g) ?? { toplam: 0, adet: 0 };
    kuru.set(g, { toplam: toplanan.toplam + arac, adet: toplanan.adet + 1 });
  });

  let olan = 0, beklenen = 0;
  for (const y of yagmurlu) {
    const k0 = kuru.get(y.grup);
    if (!k0) continue; // bu grupta hiç kuru ölçüm yok
    olan += y.arac;
    beklenen += k0.toplam / k0.adet;
  }
  return beklenen > 0 ? olan / beklenen - 1 : null;
}

// Modül yüklenirken bir kez hesaplanır, her çizimde tekrarlanmaz.
export const ETKILER = KAVSAKLAR.map((ad) => {
  const etki = yagmurEtkisi(veri.kavsaklar[ad]);
  return { ad, yuzde: etki === null ? null : Math.round(etki * 100) };
});

// Saatin okunuşuna göre ek: "14:00'te", "17:00'de", "09:30'da"
const SAAT_EKI = [
  "da", "de", "de", "te", "te", "te", "da", "de", "de", "da", "da", "de",
  "de", "te", "te", "te", "da", "de", "de", "da", "de", "de", "de", "te",
];
const DAKIKA_EKI: Record<string, string> = { "15": "te", "30": "da", "45": "te" };

/** "17:00" -> "17:00'de" */
export function saatte(saat: string) {
  const [s, d] = saat.split(":");
  return `${saat}'${DAKIKA_EKI[d] ?? SAAT_EKI[Number(s)]}`;
}
