import { Menu } from "lucide-react";
import { useState, type ReactNode } from "react";
import binderDay from "@/assets/binder_day.webp";
import binderNight from "@/assets/binder_night.webp";
import diaryDay from "@/assets/diary_day.webp";
import diaryNight from "@/assets/diary_night.webp";
import notesDay from "@/assets/notes_day.webp";
import notesNight from "@/assets/notes_night.webp";
import penDay from "@/assets/pen_day.webp";
import penNight from "@/assets/pen_night.webp";
import spreadDay from "@/assets/spread_day.webp";
import spreadNight from "@/assets/spread_night.webp";
import type { StarId } from "@/lib/bloom-diary";
import type { BloomLanguage, BloomTheme } from "@/lib/bloom-settings";
import { playPageTurn } from "@/lib/bloom-sound";
import { letterCopy } from "@/lib/letter";
import {
  PAGE_HEIGHT,
  PAGE_WIDTH,
  ROW_HEIGHT,
  bookFocus,
  bookStars,
  pageMatrix,
  type Side,
} from "./geometry";
import { PhoneBar } from "./PhoneBar";
import { StageView } from "./StageView";
import { StarSticker } from "./StarSticker";

interface LetterViewProps {
  theme: BloomTheme;
  language: BloomLanguage;
  closing: boolean;
  /** The guest is here for the first time; later the letter is opened from the menu. */
  first: boolean;
  /** Stars that lie on the desk now. */
  stars: StarId[];
  onClose: () => void;
}

export const letterScenes = { day: spreadDay, night: spreadNight };
const things = {
  day: { diary: diaryDay, pen: penDay, notes: notesDay, binder: binderDay },
  night: { diary: diaryNight, pen: penNight, notes: notesNight, binder: binderNight },
};
const pageSize = { width: PAGE_WIDTH, height: PAGE_HEIGHT };

/** The first spread of the diary: a letter on the left, what lies where on the right. */
export function LetterView({ theme, language, closing, first, stars, onClose }: LetterViewProps) {
  const text = letterCopy[language];

  const [side, setSide] = useState<Side>("left");
  const look = (to: Side) => () => {
    playPageTurn();
    setSide(to);
  };
  const steps = {
    back: side === "right" ? look("left") : null,
    forward: side === "left" ? look("right") : null,
  };

  const thing = (name: keyof (typeof things)["day"]) => (
    <img className={`letter-${name}`} src={things[theme][name]} alt="" draggable={false} />
  );
  const icons: ReactNode[] = [
    <>
      {thing("diary")}
      {thing("pen")}
    </>,
    thing("notes"),
    thing("binder"),
    <StarSticker star={1} />,
    <Menu size={34} strokeWidth={1.8} />,
  ];

  return (
    <StageView
      theme={theme}
      scenes={letterScenes}
      focus={bookFocus}
      label={text.label}
      testId="letter"
      closing={closing}
      onClose={onClose}
      side={side}
      steps={steps}
      bar={<PhoneBar language={language} steps={steps} />}
    >
      <div className="diary-book letter-book" />
      <div className="sticker-layer" aria-hidden="true">
        {stars.map((star) => (
          <span
            key={star}
            className="sticker is-loose"
            style={{ left: bookStars[star][0], top: bookStars[star][1] }}
          >
            <StarSticker star={star} />
          </span>
        ))}
      </div>

      <article
        className="diary-page letter-page"
        style={{
          ...pageSize,
          paddingTop: text.firstRow * ROW_HEIGHT,
          transform: pageMatrix.left,
        }}
        data-testid="letter-text"
      >
        <p className="letter-hello">{text.hello}</p>
        {text.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="letter-name">{text.name}</p>
      </article>

      <div
        className="diary-page letter-guide"
        style={{ ...pageSize, transform: pageMatrix.right }}
        data-testid="letter-guide"
      >
        <h2>{text.guide}</h2>
        <ul>
          {text.things.map(({ title, hint }, index) => (
            <li key={title}>
              <span className="letter-icon" aria-hidden="true">
                {icons[index]}
              </span>
              <span>
                <strong>{title}</strong>
                <span className="letter-hint">{hint}</span>
              </span>
            </li>
          ))}
        </ul>
        <button type="button" className="checkin-affirm letter-start" onClick={onClose}>
          {first ? text.start : text.back}
        </button>
      </div>
    </StageView>
  );
}
