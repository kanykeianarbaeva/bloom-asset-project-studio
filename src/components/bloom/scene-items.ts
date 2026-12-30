import type { BloomLanguage } from "@/lib/bloom-settings";

export type SceneItemId =
  | "lamp"
  | "diary"
  | "pen"
  | "notes"
  | "binder"
  | "star-1"
  | "star-2"
  | "star-3"
  | "star-4"
  | "star-5";

export type LiftedSceneItemId = Exclude<SceneItemId, "lamp">;

interface SceneItemCopy {
  title: string;
  description: string;
}

const itemCopy = {
  lamp: { title: "Лампа", description: "нажми, чтобы изменить свет" },
  diary: { title: "Дневник", description: "свободные записи сегодняшнего дня" },
  pen: { title: "Перьевая ручка", description: "новая запись в дневнике" },
  notes: { title: "Стопка заметок", description: "чек-ин сегодняшнего дня" },
  binder: { title: "Зажим", description: "календарь настроения" },
  star: { title: "Звезда-стикер", description: "перетащи её в дневник или на заметки" },
};

const itemCopyEn = {
  lamp: { title: "Lamp", description: "click to change the light" },
  diary: { title: "Diary", description: "write about your day" },
  pen: { title: "Fountain pen", description: "start a new entry" },
  notes: { title: "Notes", description: "today’s check-in" },
  binder: { title: "Clipboard", description: "your mood calendar" },
  star: { title: "Star sticker", description: "drag it onto the diary or the notes" },
};

export function getSceneItemCopy(item: SceneItemId, language: BloomLanguage): SceneItemCopy {
  const key =
    item === "star-1" ||
    item === "star-2" ||
    item === "star-3" ||
    item === "star-4" ||
    item === "star-5"
      ? "star"
      : item;
  return language === "en" ? itemCopyEn[key] : itemCopy[key];
}
