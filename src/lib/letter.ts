import type { BloomLanguage } from "./bloom-settings";

interface LetterCopy {
  label: string;
  /** The ruled row on which the letter begins, so that it stands in the middle of the page. */
  firstRow: number;
  hello: string;
  paragraphs: string[];
  name: string;
  guide: string;
  /** Diary and pen, notes, calendar, stars, menu: in this order. */
  things: { title: string; hint: string }[];
  start: string;
  back: string;
}

/** The welcome letter. The English one says the same in its own words. */
export const letterCopy: Record<BloomLanguage, LetterCopy> = {
  ru: {
    label: "Приветственное письмо",
    firstRow: 1,
    hello: "Привет!",
    paragraphs: [
      "Это твоё безопасное место. Здесь не нужно быть продуктивной версией себя, писать красиво или делать вид, что всё в порядке.",
      "Можно рассказать, как прошёл день. Можно просто отметить настроение и уйти пить чай. А можно пропустить пару дней, никто не обидится.",
      "Всё, что ты напишешь, хранится только в твоём браузере.",
      "Устраивайся поудобнее. Я рада, что ты здесь.",
    ],
    name: "Kanykei",
    guide: "Что где лежит",
    things: [
      { title: "Дневник и ручка", hint: "записать мысли" },
      { title: "Заметки", hint: "отметить, как прошёл день" },
      { title: "Календарь", hint: "посмотреть настроение за месяц" },
      { title: "Звёзды", hint: "перетащить на страницу" },
      { title: "Меню", hint: "день и ночь, язык, звуки" },
    ],
    start: "Начать",
    back: "Вернуться к столу",
  },
  en: {
    label: "Welcome letter",
    firstRow: 3,
    hello: "Hi there!",
    paragraphs: [
      "This is your safe space. You don't have to be productive here, or write beautifully, or pretend you're fine.",
      "Tell the page about your day. Or just pick a mood and go make some tea. Skip a few days if you need to, nobody's keeping score.",
      "Whatever you write stays in your browser and nowhere else.",
      "So get comfy. I'm really glad you're here.",
    ],
    name: "Kanykei",
    guide: "What's on the desk",
    things: [
      { title: "Diary and pen", hint: "get it all out on paper" },
      { title: "Notes", hint: "check in with yourself" },
      { title: "Calendar", hint: "see your month in moods" },
      { title: "Stars", hint: "drag one and stick it on a page" },
      { title: "Menu", hint: "day or night, language, sounds" },
    ],
    start: "Let's start",
    back: "Back to the desk",
  },
};
