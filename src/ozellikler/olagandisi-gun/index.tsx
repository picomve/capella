import { gunBasi, gunKodu, gunYaz, saatYaz, sayiYaz, veri, type Durum } from "@/lib/trafik";

// Eşik 4–17 Mayıs döneminde seçildi: −0,25 kapasiteyle 4 kazanın tamamı
// yakalanıyor ve yanlış alarm oluşmuyor. 18–31 Mayıs denemesinde 2/2 kaza,
// 1 yanlış alarm var.
const KAZA_ESIGI = -0.25;
const DONEM_BASI = 0; // veri 4 Mayıs'ta başlıyor
const DONEM_SONU = 28 * 96;
const DENEME_BASI = 14 * 96;

type Tespit = { an: number; beklenen: number; gecen: number };

function kazaTespiti(kavsak: string, seciliAn: number): Tespit | null {
  const k = veri.kavsaklar[kavsak];
  const ilkAn = gunBasi(seciliAn);
  // Her iki ölçüm de seçili anı aşmadan gerçekleşmiş olmalı.
  for (let an = seciliAn; an > ilkAn; an--) {
    const oncekiTahmin = k.tahmin[an - 1];
    const tahmin = k.tahmin[an];
    if (oncekiTahmin === null || tahmin === null || oncekiTahmin === undefined || tahmin === undefined) continue;
    const oncekiFark = (k.gercek[an - 1] - oncekiTahmin) / k.kapasite;
    const fark = (k.gercek[an] - tahmin) / k.kapasite;
    if (oncekiFark < KAZA_ESIGI && fark < KAZA_ESIGI) {
      return { an, beklenen: tahmin, gecen: k.gercek[an] };
    }
  }
  return null;
}

function gunlukAlarmVar(kavsak: string, gunBasiAn: number): boolean {
  const k = veri.kavsaklar[kavsak];
  for (let an = gunBasiAn + 1; an < gunBasiAn + 96; an++) {
    const oncekiTahmin = k.tahmin[an - 1];
    const tahmin = k.tahmin[an];
    if (oncekiTahmin == null || tahmin == null) continue;
    if ((k.gercek[an - 1] - oncekiTahmin) / k.kapasite < KAZA_ESIGI
      && (k.gercek[an] - tahmin) / k.kapasite < KAZA_ESIGI) return true;
  }
  return false;
}

function karnedekiSonuclar() {
  let yakalandi = 0;
  let yanlisAlarm = 0;
  let testKaza = 0;
  for (const [kavsak, k] of Object.entries(veri.kavsaklar)) {
    for (let gunAn = DONEM_BASI; gunAn < DONEM_SONU; gunAn += 96) {
      const gun = new Date(Date.parse(`${veri.baslangic}Z`) + gunAn * 15 * 60_000).toISOString().slice(0, 10);
      const kaza = k.ozel_gun[gun] === "kaza";
      const alarm = gunlukAlarmVar(kavsak, gunAn);
      if (kaza) { testKaza++; if (alarm) yakalandi++; }
      else if (alarm) yanlisAlarm++;
    }
  }
  return { yakalandi, yanlisAlarm, testKaza };
}

function denemeSonucu() {
  let yakalandi = 0;
  let yanlisAlarm = 0;
  let kaza = 0;
  for (const [ad, k] of Object.entries(veri.kavsaklar)) {
    for (let gunAn = DENEME_BASI; gunAn < DONEM_SONU; gunAn += 96) {
      const gun = new Date(Date.parse(`${veri.baslangic}Z`) + gunAn * 15 * 60_000).toISOString().slice(0, 10);
      const etiket = k.ozel_gun[gun] === "kaza";
      const alarm = gunlukAlarmVar(ad, gunAn);
      if (etiket) { kaza++; if (alarm) yakalandi++; }
      else if (alarm) yanlisAlarm++;
    }
  }
  return { yakalandi, yanlisAlarm, kaza };
}

export default function OlagandisiGun(durum: Durum) {
  const k = veri.kavsaklar[durum.kavsak];
  const gun = gunKodu(durum.an);
  const macaVar = k.ozel_gun[gun] === "maç";
  const tespit = macaVar ? null : kazaTespiti(durum.kavsak, durum.an);
  const sonuc = karnedekiSonuclar();
  const deneme = denemeSonucu();

  const etiket = macaVar ? "Maç günü" : tespit ? "Olası kaza" : "Normal";
  const simge = macaVar ? "⚽" : tespit ? "⚠" : "✓";
  const neden = macaVar
    ? `${gunYaz(durum.an)} günü maç olacağı önceden kaydedilmiş. Bilgi bu kavşağın özel gün takviminden alınıyor.`
    : tespit
      ? `${saatYaz(tespit.an)}’te ${sayiYaz(tespit.beklenen)} araç bekleniyordu, ${sayiYaz(tespit.gecen)} araç geçti. İki ölçüm üst üste kapasitenin %25’inden fazla düşük kaldı.`
      : `Seçili ana, ${saatYaz(durum.an)}, kadar iki düşük ölçüm art arda görülmedi.`;

  return (
    <section aria-label="Olağandışı gün tespiti" className="rounded-xl border border-cizgi bg-zemin p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-full text-xl ${macaVar ? "bg-vurgu/15 text-vurgu" : tespit ? "bg-red-500/15 text-red-700 dark:text-red-300" : "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"}`}>
          {simge}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-soluk">Günün durumu</p>
          <h3 className="text-xl font-extrabold text-yazi">{etiket}</h3>
          <p className="mt-1 text-sm leading-relaxed text-yazi">{neden}</p>
        </div>
      </div>

      <div className="mt-5 border-t border-cizgi pt-4">
        <h4 className="font-bold text-yazi">Kuralın karnesi</h4>
        <p className="mt-1 text-sm text-soluk">
          4–31 Mayıs test verisi: <strong className="text-yazi">{sonuc.testKaza} kazanın {sonuc.yakalandi}’sı yakalandı</strong>, {sonuc.yanlisAlarm} yanlış alarm.
        </p>
        <p className="mt-1 text-xs leading-relaxed text-soluk">
          Eşik 4–17 Mayıs verisiyle seçildi. 18–31 Mayıs denemesinde {deneme.kaza} kazanın {deneme.yakalandi}’si yakalandı, {deneme.yanlisAlarm} yanlış alarm çıktı.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-soluk">
          Kaza sinyali: ölçülen sayı, bir saat önceki tahminden iki ölçüm art arda kavşak kapasitesinin %25’inden fazla düşükse oluşur. Yalnızca {saatYaz(durum.an)} ve öncesindeki ölçümler hesaba katılır.
        </p>
      </div>
    </section>
  );
}
