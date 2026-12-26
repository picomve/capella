// GÖREV 4: Yağmur etkisi
import { metrikler, saatYaz, tarihYaz, veri, type Durum } from "@/lib/trafik";
import { ETKILER, saatte } from "./hesap";

const EN_BUYUK = Math.max(1, ...ETKILER.map((e) => e.yuzde ?? 0));
const [ILK_GUN, SON_GUN] = metrikler.donemler.test;

function etkiCumlesi(yuzde: number | null) {
  if (yuzde === null) return "Bu kavşak için karşılaştıracak ölçüm yok.";
  if (yuzde === 0) return "Yağmurlu saatlerde trafik belirgin biçimde değişmiyor.";
  return `Yağmurlu saatlerde trafik %${Math.abs(yuzde)} daha ${yuzde > 0 ? "yoğun" : "seyrek"}.`;
}

export default function YagmurEtkisi({ kavsak, an }: Durum) {
  const yagmurVar = veri.kavsaklar[kavsak].yagmur[an] === 1;
  const secili = ETKILER.find((e) => e.ad === kavsak);

  return (
    <>
      <p className="text-xl font-bold">{`${saatte(saatYaz(an))} yağmur ${yagmurVar ? "var" : "yok"}.`}</p>
      <p className="mt-1">{etkiCumlesi(secili?.yuzde ?? null)}</p>

      <dl className="mt-5 grid gap-3">
        {ETKILER.map((e) => (
          <div key={e.ad} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
            <dt className={e.ad === kavsak ? "font-bold" : ""}>{e.ad === kavsak ? `${e.ad} (seçili)` : e.ad}</dt>
            <dd className="font-bold tabular-nums">
              {e.yuzde === null ? "veri yok" : `${e.yuzde < 0 ? "−" : "+"}%${Math.abs(e.yuzde)}`}
            </dd>
            <div aria-hidden className={`col-span-2 h-3 rounded-r ${e.ad === kavsak ? "bg-vurgu" : "bg-soluk"}`}
              style={{ width: `${(Math.max(0, e.yuzde ?? 0) / EN_BUYUK) * 100}%` }} />
          </div>
        ))}
      </dl>

      <p className="mt-4 text-[15px] text-soluk">
        {`${Number(ILK_GUN.slice(8))} – ${tarihYaz(SON_GUN)} verisinde, maç ve kaza günleri çıkarıldıktan sonra yağmurlu ölçümler aynı gün türü ve saatteki kuru ölçümlerin ortalamasıyla karşılaştırıldı.`}
      </p>
    </>
  );
}
