"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import { KAVSAKLAR, tahminAl } from "@/lib/trafik";

type DurumProp = {
  kavsak: string;
  an: number;
  hedef: number;
  kavsakSec: (ad: string) => void;
};

const KOORDINATLAR: Record<string, [number, number]> = {
  Acemler: [40.2134, 29.0204],
  Heykel: [40.183, 29.066],
  "Beşevler": [40.211245, 28.977572],
  "Kent Meydanı": [40.197062, 29.06266],
  "Gökdere": [40.187184, 29.076849],
};

const HARITA_MERKEZI: [number, number] = [40.198, 29.038];

export default function HaritaIci({ durum }: { durum: DurumProp }) {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-cizgi bg-zemin">
      <div className="h-[360px] w-full">
        <MapContainer
          center={HARITA_MERKEZI}
          zoom={12}
          scrollWheelZoom={false}
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {KAVSAKLAR.map((ad) => {
            const konum = KOORDINATLAR[ad];
            if (!konum) return null;

            const tahmin = tahminAl(ad, durum.an);
            const secili = durum.kavsak === ad;
            const renk = tahmin?.duzey?.renk ?? "#64748b";
            const duzeyAdi = tahmin?.duzey?.ad ?? "bilinmiyor";

            return (
              <CircleMarker
                key={ad}
                center={konum}
                radius={secili ? 13 : 9}
                pathOptions={{
                  color: secili ? "#111827" : renk,
                  weight: secili ? 3 : 2,
                  fillColor: renk,
                  fillOpacity: 0.85,
                }}
                eventHandlers={{
                  click: () => durum.kavsakSec(ad),
                }}
              >
                <Tooltip direction="top" offset={[0, -8]} permanent={secili}>
                  <span className="text-xs font-medium">
                    {ad}: {duzeyAdi}
                  </span>
                </Tooltip>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
