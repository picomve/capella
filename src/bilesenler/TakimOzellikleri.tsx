import { Component, type ReactNode } from "react";
import type { Durum } from "@/lib/trafik";
import Harita from "@/ozellikler/harita";
import IsikSuresi from "@/ozellikler/isik-suresi";
import OlagandisiGun from "@/ozellikler/olagandisi-gun";
import YagmurEtkisi from "@/ozellikler/yagmur-etkisi";

/** Bir özellik hata verirse sayfanın geri kalanı çalışmaya devam eder */
class HataSiniri extends Component<{ children: ReactNode }, { hatali: boolean }> {
  state = { hatali: false };
  static getDerivedStateFromError() {
    return { hatali: true };
  }
  render() {
    return this.state.hatali ? <p className="text-soluk">Bu bölüm açılamadı.</p> : this.props.children;
  }
}

const OZELLIKLER = [
  { ad: "Olağandışı gün tespiti", Icerik: OlagandisiGun },
  { ad: "Kavşak haritası", Icerik: Harita },
  { ad: "Yeşil ışık önerisi", Icerik: IsikSuresi },
  { ad: "Yağmur etkisi", Icerik: YagmurEtkisi },
];

export default function TakimOzellikleri(durum: Durum) {
  return (
    <section aria-label="Ek özellikler" className="bant grid gap-8 bg-yuzey py-10 lg:grid-cols-2 lg:gap-10">
      {OZELLIKLER.map(({ ad, Icerik }) => (
        <article key={ad} className="min-w-0">
          <h2 className="mb-3 text-2xl font-extrabold">{ad}</h2>
          <HataSiniri><Icerik {...durum} /></HataSiniri>
        </article>
      ))}
    </section>
  );
}
