import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { veri } from "@/lib/trafik";
import OlagandisiGun from "./index";

const ciz = (kavsak: string, an: number) => renderToString(
  <OlagandisiGun kavsak={kavsak} an={an} hedef={an + veri.ufuk_adim} kavsakSec={() => {}} />,
);

describe("olağandışı gün tespiti", () => {
  it("maç gününü takvimden gösterir", () => {
    const html = ciz("Acemler", 6 * 96 + 68);
    expect(html).toContain("Maç günü");
    expect(html).toContain("maç olacağı önceden kaydedilmiş");
    expect(html).toContain("özel gün takviminden alınıyor");
  });

  it("Acemler'de 7 Mayıs kazasını yalnızca iki ölçümden sonra gösterir", () => {
    expect(ciz("Acemler", 3 * 96 + 74)).toContain("Normal");
    expect(ciz("Acemler", 3 * 96 + 75)).toContain("Normal");
    const html = ciz("Acemler", 3 * 96 + 76);
    expect(html).toContain("Olası kaza");
    expect(html).toContain("19:00’te 912 araç bekleniyordu, 249 araç geçti");
  });

  it("Mayıs test döneminin karnesini gösterir", () => {
    const metin = ciz("Acemler", 0).replace(/<!-- -->/g, "").replace(/<[^>]*>/g, "");
    expect(metin).toContain("6 kazanın 6’sı yakalandı, 1 yanlış alarm");
    expect(metin).toContain("18–31 Mayıs denemesinde 2 kazanın 2’si yakalandı, 1 yanlış alarm çıktı");
  });
});
