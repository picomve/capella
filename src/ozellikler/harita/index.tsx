"use client";

import dynamic from "next/dynamic";

type HaritaProp = {
  kavsak: string;
  an: number;
  hedef: number;
  kavsakSec: (ad: string) => void;
};

const HaritaIci = dynamic(() => import("./HaritaIci"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] w-full items-center justify-center rounded-lg border border-cizgi bg-zemin text-sm text-soluk">
      Harita yükleniyor...
    </div>
  ),
});

export default function Harita(durum: HaritaProp) {
  return <HaritaIci durum={durum} />;
}
