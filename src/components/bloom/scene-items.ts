export type SceneItemId =
  "diary" | "pen" | "notes" | "binder" | "star-1" | "star-2" | "star-3" | "star-4" | "star-5";

export const sceneItemCopy: Record<SceneItemId, { title: string; description: string }> = {
  diary: { title: "Дневник", description: "свободные записи сегодняшнего дня" },
  pen: { title: "Перьевая ручка", description: "новая запись в дневнике" },
  notes: { title: "Стопка заметок", description: "чек-ин сегодняшнего дня" },
  binder: { title: "Биндер", description: "календарь настроения" },
  "star-1": { title: "Звезда-стикер", description: "маленькое украшение для страниц" },
  "star-2": { title: "Звезда-стикер", description: "маленькое украшение для страниц" },
  "star-3": { title: "Звезда-стикер", description: "маленькое украшение для страниц" },
  "star-4": { title: "Звезда-стикер", description: "маленькое украшение для страниц" },
  "star-5": { title: "Звезда-стикер", description: "маленькое украшение для страниц" },
};
