import type { CSSProperties } from "react";
import dayDeskAsset from "@/assets/concept_desk_day_v5.jpg.asset.json";
import nightDeskAsset from "@/assets/concept_desk_night_v5.jpg.asset.json";
import { sceneItemCopy, type SceneItemId } from "./scene-items";

interface SceneArtProps {
  theme: "day" | "night";
  onPreviewItem: (item: SceneItemId | null) => void;
  onActivateItem: (item: SceneItemId) => void;
}

interface Hotspot {
  id: SceneItemId;
  className: string;
  style: CSSProperties;
}

const hotspots: Hotspot[] = [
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

export function SceneArt({ theme, onPreviewItem, onActivateItem }: SceneArtProps) {
  return (
    <div
      className="desk-art photo-scene"
      role="group"
      aria-label={
        theme === "night" ? "Уютный ночной стол с дневником" : "Уютный дневной стол с дневником"
      }
    >
      <img
        className={`desk-photo night-photo ${theme === "night" ? "is-visible" : ""}`}
        data-testid="night-layer"
        src={nightDeskAsset.url}
        alt=""
        draggable={false}
        fetchPriority="high"
      />
      <img
        className={`desk-photo day-photo ${theme === "day" ? "is-visible" : ""}`}
        data-testid="day-layer"
        src={dayDeskAsset.url}
        alt=""
        draggable={false}
        fetchPriority="high"
      />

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
        const copy = sceneItemCopy[id];
        const starNumber = id.startsWith("star-") ? ` ${id.slice(-1)}` : "";
        return (
          <button
            key={id}
            type="button"
            className={`scene-hotspot ${className}`}
            style={style}
            aria-label={`${copy.title}${starNumber}`}
            data-testid={`scene-${id}`}
            onPointerEnter={() => onPreviewItem(id)}
            onPointerLeave={() => onPreviewItem(null)}
            onFocus={() => onPreviewItem(id)}
            onBlur={() => onPreviewItem(null)}
            onClick={() => onActivateItem(id)}
          />
        );
      })}
    </div>
  );
}
