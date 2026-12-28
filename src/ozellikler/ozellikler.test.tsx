import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ACILIS_ANI, GUNLUK_ADIM, GUN_SAYISI, KAVSAKLAR, SON_ADIM, veri } from "@/lib/trafik";
import Harita from "./harita";
import IsikSuresi from "./isik-suresi";
import OlagandisiGun from "./olagandisi-gun";
import YagmurEtkisi from "./yagmur-etkisi";

// Harita yalnızca tarayıcıda çalışır; testte dynamic() ile yüklenen parçalar boş kutu sayılır
vi.mock("next/dynamic", () => ({ default: () => () => <div /> }));

// Dönemin başı, maç günü ve dönemin sonu: takım özellikleri hiçbirinde çökmemeli
const ANLAR = [0, ACILIS_ANI, (GUN_SAYISI - 1) * GUNLUK_ADIM + SON_ADIM];

describe.each([["olağandışı gün", OlagandisiGun], ["harita", Harita], ["ışık süresi", IsikSuresi], ["yağmur etkisi", YagmurEtkisi]])("%s", (_, Ozellik) => {
  it("her kavşakta ve uç anlarda çizilir", () => {
    for (const kavsak of KAVSAKLAR) {
      for (const an of ANLAR) {
        const html = renderToString(<Ozellik kavsak={kavsak} an={an} hedef={an + veri.ufuk_adim} kavsakSec={() => {}} />);
        expect(html).not.toContain("NaN");
        expect(html.length).toBeGreaterThan(0);
      }
    }
  });
});
