import type { Heart, Mood } from "./bloom-diary";

/** soft: support on a hard day; calm: quiet encouragement; bright: something cheerful. */
export type AffirmationGroup = "soft" | "calm" | "bright";

/** The two languages say the same thing the way a friend would, not word for word. */
export interface Affirmation {
  id: string;
  group: AffirmationGroup;
  ru: string;
  en: string;
}

export const affirmations: Affirmation[] = [
  {
    id: "soft_01",
    group: "soft",
    ru: "Слушай, ну не всё сразу. Начни с чего-то одного.",
    en: "Hey, one thing at a time. The rest can wait.",
  },
  {
    id: "soft_02",
    group: "soft",
    ru: "Можно сегодня ничего не успеть. Правда, можно.",
    en: "It's fine if nothing gets done today. Really.",
  },
  {
    id: "soft_03",
    group: "soft",
    ru: "Иди полежи. Мир пару часов справится сам.",
    en: "Go lie down. The world will manage for a bit.",
  },
  {
    id: "soft_04",
    group: "soft",
    ru: "Бывает паршиво. Не надо делать вид, что всё ок.",
    en: "Some days just suck. You don't have to fake a smile.",
  },
  {
    id: "soft_05",
    group: "soft",
    ru: "Хочется плакать — плачь. Здесь можно.",
    en: "Need a good cry? Go ahead, it's safe here.",
  },
  {
    id: "soft_06",
    group: "soft",
    ru: "Злишься? Имеешь право. Выскажись прямо тут.",
    en: "Mad? Fair enough. Let it all out on the page.",
  },
  {
    id: "soft_07",
    group: "soft",
    ru: "Не ругай себя, ладно? День и так непростой.",
    en: "Go easy on yourself, okay? Today's been a lot.",
  },
  {
    id: "soft_08",
    group: "soft",
    ru: "Напиши кому-нибудь своему. Вдвоём легче.",
    en: "Text someone you trust. It helps to have company.",
  },
  {
    id: "soft_09",
    group: "soft",
    ru: "Чай, плед и никаких подвигов на сегодня.",
    en: "Tea, blanket, zero heroics today.",
  },
  {
    id: "soft_10",
    group: "soft",
    ru: "Выдыхай потихоньку. Спешить некуда.",
    en: "Breathe out, nice and slow. No rush.",
  },
  {
    id: "calm_01",
    group: "calm",
    ru: "Нормальный такой день. Пусть таким и будет.",
    en: "A pretty okay day. Let's keep it that way.",
  },
  {
    id: "calm_02",
    group: "calm",
    ru: "Ты неплохо справляешься, кстати.",
    en: "You're doing pretty well, by the way.",
  },
  {
    id: "calm_03",
    group: "calm",
    ru: "Заметь что-нибудь приятное. Хотя бы вкусный чай.",
    en: "Spot one nice thing today. Good tea counts.",
  },
  {
    id: "calm_04",
    group: "calm",
    ru: "Не торопись, никто с секундомером не стоит.",
    en: "Take your time. Nobody's holding a stopwatch.",
  },
  {
    id: "calm_05",
    group: "calm",
    ru: "Спокойно — тоже хорошо. Не обязательно искрить.",
    en: "Calm is good too. No need to sparkle nonstop.",
  },
  {
    id: "calm_06",
    group: "calm",
    ru: "Помнишь, что сегодня уже получилось? Вот, засчитано.",
    en: "Whatever you got done today? Yep, it counts.",
  },
  {
    id: "calm_07",
    group: "calm",
    ru: "Сделай сегодня что-нибудь просто для себя.",
    en: "Do one little thing today just because you want to.",
  },
  {
    id: "calm_08",
    group: "calm",
    ru: "Плечи опусти. Вот, уже лучше.",
    en: "Drop your shoulders. There, that's better.",
  },
  {
    id: "calm_09",
    group: "calm",
    ru: "Сегодня можно никому ничего не доказывать.",
    en: "You've got nothing to prove today.",
  },
  {
    id: "calm_10",
    group: "calm",
    ru: "О завтра подумаешь завтра.",
    en: "That's a tomorrow problem.",
  },
  {
    id: "bright_01",
    group: "bright",
    ru: "Ого, вот это настроение! Где такое выдают?",
    en: "Whoa, look at you! Where can I get some of that?",
  },
  {
    id: "bright_02",
    group: "bright",
    ru: "Так, срочно включай любимую песню!",
    en: "Okay, put your favorite song on. Now!",
  },
  {
    id: "bright_03",
    group: "bright",
    ru: "Запиши этот день, потом перечитаешь и улыбнёшься.",
    en: "Write this one down. Future you will love it.",
  },
  {
    id: "bright_04",
    group: "bright",
    ru: "Давай, похвастайся! Я никому не скажу.",
    en: "Go on, brag a little. I won't tell!",
  },
  {
    id: "bright_05",
    group: "bright",
    ru: "С таким настроением хоть в магазин, хоть в космос!",
    en: "In this mood? Groceries, outer space, anything!",
  },
  {
    id: "bright_06",
    group: "bright",
    ru: "Осторожно, твоё настроение заразно!",
    en: "Careful, that mood of yours is contagious!",
  },
  {
    id: "bright_07",
    group: "bright",
    ru: "Вот бы этот день на повтор, да?",
    en: "Wish you could hit replay on today, huh?",
  },
  {
    id: "bright_08",
    group: "bright",
    ru: "Обними кого-нибудь, пока настроение такое!",
    en: "Go hug someone while you're at it!",
  },
  {
    id: "bright_09",
    group: "bright",
    ru: "Хороший день, чтобы начать то самое. Ну, ты знаешь.",
    en: "Good day to start that thing. You know the one.",
  },
  {
    id: "bright_10",
    group: "bright",
    ru: "Да ты сегодня просто солнце!",
    en: "You're pure sunshine today!",
  },
];

/** A hard mood or a broken heart always gets support, whatever the other answer is. */
export function affirmationGroup(mood: Mood | null, heart: Heart | null): AffirmationGroup {
  if (mood === 4 || mood === 5 || heart === 3) return "soft";
  if (mood === 1 || (mood === null && heart === 1)) return "bright";
  return "calm";
}

/** A phrase of the group, never the one that is on the page already. */
export function pickAffirmation(
  group: AffirmationGroup,
  current: string | null,
  random: () => number = Math.random,
): Affirmation {
  const choice = affirmations.filter((item) => item.group === group && item.id !== current);
  return choice[Math.floor(random() * choice.length)]!;
}

export function findAffirmation(id: string | null): Affirmation | undefined {
  return affirmations.find((item) => item.id === id);
}
