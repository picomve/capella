import {
  KAVSAKLAR,
  veri,
  tahminAl,
  saatYaz,
  type Durum,
} from "@/lib/trafik";

function yesilSure(hacim: number, kapasite: number) {
  const doluluk = Math.max(0, Math.min(1, hacim / kapasite));
  const sure = 20 + doluluk * 40;

  return Math.max(20, Math.min(60, Math.round(sure / 5) * 5));
}

export default function IsikSuresi(durum: Durum) {
  const kavsak = veri.kavsaklar[durum.kavsak];

  if (!kavsak) {
    return <p className="text-soluk">Kavşak verisi bulunamadı.</p>;
  }

  const mevcutTrafik = kavsak.gercek[durum.an] ?? 0;
  const gelecekTrafik =
    kavsak.tahmin[durum.hedef] ?? mevcutTrafik;

  const mevcutSure = yesilSure(mevcutTrafik, kavsak.kapasite);
  const gelecekSure = yesilSure(gelecekTrafik, kavsak.kapasite);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-yazi">
          Yeşil Işık Süresi Önerisi
        </h2>
        <p className="mt-1 text-sm text-soluk">
          Trafik yoğunluğuna göre hesaplanan tahmini yeşil ışık süreleri.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-cizgi bg-zemin p-4">
          <p className="text-sm text-soluk">Mevcut trafik</p>
          <p className="mt-2 text-3xl font-bold text-yazi">
            {mevcutSure} saniye
          </p>
          <p className="mt-1 text-xs text-soluk">
            Şu anki araç sayısına göre
          </p>
        </div>

        <div className="rounded-xl border border-vurgu bg-zemin p-4">
          <p className="text-sm text-soluk">1 saat sonrası önerisi</p>
          <p className="mt-2 text-3xl font-bold text-vurgu">
            {gelecekSure} saniye
          </p>
          <p className="mt-1 text-xs text-soluk">
            {saatYaz(durum.hedef)} saatindeki tahmine göre
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-cizgi p-4">
        <h3 className="mb-3 font-semibold text-yazi">
          Tüm kavşaklar için öneriler
        </h3>

        <div className="space-y-3">
          {KAVSAKLAR.map((ad) => {
            const k = veri.kavsaklar[ad];
            const tahmin = tahminAl(ad, durum.an).sonra;
            const sure = yesilSure(tahmin, k.kapasite);

            return (
              <button
                key={ad}
                type="button"
                onClick={() => durum.kavsakSec(ad)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition ${
                  durum.kavsak === ad
                    ? "border-vurgu bg-vurgu/10"
                    : "border-cizgi hover:bg-vurgu/5"
                }`}
              >
                <span className="min-w-0 text-sm font-medium text-yazi">
                  {ad}
                </span>
                <span className="shrink-0 text-sm font-semibold text-vurgu">
                  {sure} saniye
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-cizgi p-4 text-sm text-soluk">
        <h3 className="mb-2 font-semibold text-yazi">
          Hesaplama yöntemi
        </h3>
        <p>
          Araç sayısının kavşağın kapasitesine oranı hesaplanır.
          Bu oran 0 ile 1 arasında sınırlandırılır.
        </p>
        <p className="mt-2">
          Yeşil ışık süresi = 20 + (doluluk oranı × 40)
        </p>
        <p className="mt-2">
          Sonuç en yakın 5 saniyeye yuvarlanır. Önerilen süre
          en az 20, en fazla 60 saniyedir.
        </p>
        <p className="mt-2">
          Bu değerler proje kapsamında belirlenen varsayımlardır;
          gerçek trafik mühendisliği standardı değildir.
        </p>
      </div>
    </section>
  );
}