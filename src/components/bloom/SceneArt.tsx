import type { CSSProperties } from "react";
import dayDeskAsset from "@/assets/concept_desk_day_v5.jpg.asset.json";
import nightDeskAsset from "@/assets/concept_desk_night_v5.jpg.asset.json";
import type { BloomLanguage } from "@/lib/bloom-settings";
import { getSceneItemCopy, type SceneItemId } from "./scene-items";

interface SceneArtProps {
  theme: "day" | "night";
  language: BloomLanguage;
  lampOn: boolean;
  onPreviewItem: (item: SceneItemId | null) => void;
  onActivateItem: (item: SceneItemId) => void;
  onToggleLamp: () => void;
}

interface Hotspot {
  id: SceneItemId;
  className: string;
  style: CSSProperties;
}

const hotspots: Hotspot[] = [
  {
    id: "lamp",
    className: "hotspot-lamp",
    style: { left: "6.2%", top: "0.5%", width: "28%", height: "36.5%" },
  },
  {
    id: "diary",
    className: "hotspot-diary",
    style: { left: "34.8%", top: "22.8%", width: "24.2%", height: "54.8%" },
  },
  {
    id: "pen",
    className: "hotspot-pen",
    style: { left: "59.8%", top: "31.8%", width: "6.4%", height: "36.5%" },
  },
  {
    id: "notes",
    className: "hotspot-notes",
    style: { left: "66.8%", top: "28%", width: "12.2%", height: "20.5%" },
  },
  {
    id: "binder",
    className: "hotspot-binder",
    style: { left: "86.5%", top: "45.2%", width: "11%", height: "19%" },
  },
  {
    id: "star-1",
    className: "hotspot-star",
    style: { left: "29.1%", top: "18.5%", width: "5.4%", height: "9%" },
  },
  {
    id: "star-2",
    className: "hotspot-star",
    style: { left: "84.6%", top: "35.2%", width: "5.4%", height: "9%" },
  },
  {
    id: "star-3",
    className: "hotspot-star",
    style: { left: "26.1%", top: "60.5%", width: "5.6%", height: "9.5%" },
  },
  {
    id: "star-4",
    className: "hotspot-star",
    style: { left: "66.7%", top: "65.4%", width: "5.6%", height: "9.5%" },
  },
  {
    id: "star-5",
    className: "hotspot-star",
    style: { left: "76.2%", top: "70%", width: "5.6%", height: "9.5%" },
  },
];

export function SceneArt({
  theme,
  language,
  lampOn,
  onPreviewItem,
  onActivateItem,
  onToggleLamp,
}: SceneArtProps) {
  const sceneLabel =
    language === "en" ? "A cosy desk with a diary" : "Уютный стол с дневником";

  return (
    <div className="desk-art photo-scene" role="group" aria-label={sceneLabel} data-lamp={lampOn ? "on" : "off"}>
      <img
        className={`desk-photo night-photo ${theme === "night" ? "is-visible" : ""}`}
        data-testid="night-layer"
        src={nightDeskAsset.url}
        alt=""
        width={1536}
        height={864}
        draggable={false}
        fetchPriority="high"
      />
      <img
        className={`desk-photo day-photo ${theme === "day" ? "is-visible" : ""}`}
        data-testid="day-layer"
        src={dayDeskAsset.url}
        alt=""
        width={1536}
        height={864}
        draggable={false}
        fetchPriority="high"
      />

      <div className={`lamp-light ${lampOn ? "" : "is-off"}`} aria-hidden="true" />
      <div className={`lamp-off-shade ${lampOn ? "" : "is-visible"}`} aria-hidden="true" />

      <div className={`live-steam ${theme === "day" ? "day-steam" : ""}`} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className={`scene-dust ${theme === "day" ? "is-visible" : ""}`} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      {hotspots.map(({ id, className, style }) => {
        const copy = getSceneItemCopy(id, language);
        const starNumber = id.startsWith("star-") ? ` ${id.slice(-1)}` : "";
        const lampLabel = lampOn
          ? language === "en"
            ? "Turn off the lamp"
            : "Выключить лампу"
          : language === "en"
            ? "Turn on the lamp"
            : "Включить лампу";

        return (
          <button
            key={id}
            type="button"
            className={`scene-hotspot ${className}`}
            style={style}
            aria-label={id === "lamp" ? lampLabel : `${copy.title}${starNumber}`}
            aria-pressed={id === "lamp" ? lampOn : undefined}
            data-testid={`scene-${id}`}
            onPointerEnter={() => onPreviewItem(id)}
            onPointerLeave={() => onPreviewItem(null)}
            onFocus={() => onPreviewItem(id)}
            onBlur={() => onPreviewItem(null)}
            onClick={() => {
              if (id === "lamp") onToggleLamp();
              onActivateItem(id);
            }}
          />
        );
      })}
    </div>
  );
}
