import type { StarId } from "@/lib/bloom-diary";
import { PAGE_ROWS } from "@/lib/diary-layout";

/** The open diary is drawn in a picture of this size; everything on top uses its pixels. */
export const STAGE_WIDTH = 1536;
export const STAGE_HEIGHT = 1024;

export const ROW_HEIGHT = 33;
export const PAGE_WIDTH = 408;
export const PAGE_HEIGHT = ROW_HEIGHT * PAGE_ROWS;

export type Side = "left" | "right";
export type Point = [number, number];

/** Where the ruled area of each page lies: top left, top right, bottom right, bottom left. */
const quads: Record<Side, [Point, Point, Point, Point]> = {
  left: [
    [304, 234],
    [704, 217],
    [715, 712],
    [280, 732],
  ],
  right: [
    [770, 217],
    [1176, 205],
    [1219, 689],
    [793, 698],
  ],
};

/** Outlines of the paper, for the turning leaf. */
const outlines: Record<Side, Point[]> = {
  left: [
    [272, 200],
    [430, 181],
    [560, 170],
    [640, 168],
    [700, 175],
    [735, 189],
    [753, 818],
    [700, 806],
    [560, 808],
    [400, 820],
    [238, 830],
  ],
  right: [
    [735, 189],
    [790, 172],
    [880, 163],
    [1205, 167],
    [1284, 796],
    [1150, 797],
    [900, 798],
    [800, 806],
    [753, 818],
  ],
};

/** CSS matrix that lays a flat sheet of w x v onto the drawn one. */
function quadMatrix([p0, p1, p2, p3]: [Point, Point, Point, Point], w: number, v: number): string {
  const dx1 = p1[0] - p2[0];
  const dx2 = p3[0] - p2[0];
  const sx = p0[0] - p1[0] + p2[0] - p3[0];
  const dy1 = p1[1] - p2[1];
  const dy2 = p3[1] - p2[1];
  const sy = p0[1] - p1[1] + p2[1] - p3[1];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  const values = [
    (p1[0] - p0[0] + g * p1[0]) / w,
    (p1[1] - p0[1] + g * p1[1]) / w,
    0,
    g / w,
    (p3[0] - p0[0] + h * p3[0]) / v,
    (p3[1] - p0[1] + h * p3[1]) / v,
    0,
    h / v,
    0,
    0,
    1,
    0,
    p0[0],
    p0[1],
    0,
    1,
  ];
  return `matrix3d(${values.map((value) => Number(value.toFixed(9))).join(",")})`;
}

export const pageMatrix: Record<Side, string> = {
  left: quadMatrix(quads.left, PAGE_WIDTH, PAGE_HEIGHT),
  right: quadMatrix(quads.right, PAGE_WIDTH, PAGE_HEIGHT),
};

/** The line around which a leaf turns. */
export const SPINE_X = 744;
export const SPINE_Y = 500;

export interface Paper {
  left: number;
  top: number;
  width: number;
  height: number;
  clipPath: string;
  /** The spine in the coordinates of this piece of paper. */
  transformOrigin: string;
}

function cutPaper(points: Point[]): Paper {
  const left = Math.min(...points.map(([x]) => x));
  const top = Math.min(...points.map(([, y]) => y));
  const width = Math.max(...points.map(([x]) => x)) - left;
  const height = Math.max(...points.map(([, y]) => y)) - top;
  const corners = points.map(([x, y]) => `${x - left}px ${y - top}px`);
  return {
    left,
    top,
    width,
    height,
    clipPath: `polygon(${corners.join(",")})`,
    transformOrigin: `${SPINE_X - left}px ${SPINE_Y - top}px`,
  };
}

export const papers: Record<Side, Paper> = {
  left: cutPaper(outlines.left),
  right: cutPaper(outlines.right),
};

/** The page under a point of the picture, or null for the desk around the diary. */
export function pageAt([x, y]: Point): Side | null {
  const inside = (points: Point[]) =>
    points.reduce((odd, [x1, y1], index) => {
      const [x2, y2] = points[(index + 1) % points.length]!;
      const crosses = y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1;
      return crosses ? !odd : odd;
    }, false);
  return inside(outlines.left) ? "left" : inside(outlines.right) ? "right" : null;
}

/** Keeps a whole star on the paper, clear of the edges and of the curled corners. */
export function clampToPage(side: Side, [x, y]: Point): Point {
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  const row = clamp(y, 214, 768);
  const down = (row - 190) / 620;
  const spine = 735 + 18 * down;
  const [min, max] =
    side === "left" ? [272 - 36 * down + 40, spine - 38] : [spine + 38, 1206 + 78 * down - 40];
  const column = clamp(x, min, max);
  const atCorner = side === "left" ? column < 350 : column > 1165;
  return [column, atCorner ? Math.min(row, 690) : row];
}

/** Where the stars wait on the desk around the open diary and around the calendar. */
export const bookStars: Record<StarId, Point> = {
  1: [1334, 250],
  2: [1402, 812],
  3: [116, 446],
  4: [1390, 612],
  5: [96, 650],
};
export const clipboardStars: Record<StarId, Point> = {
  1: [1328, 190],
  2: [1392, 846],
  3: [179, 505],
  4: [1296, 680],
  5: [241, 800],
};

export interface StagePlace {
  transform: string;
  /** The picture does not reach the edges of the window. */
  hasGaps: boolean;
}

/** What must stay in sight: a box of this size around this height of the picture. */
export interface StageFocus {
  width: number;
  height: number;
  centerY: number;
}

export const bookFocus: StageFocus = { width: 1230, height: 752, centerY: 514 };
export const clipboardFocus: StageFocus = { width: 880, height: 852, centerY: 478 };

/** The calendar sheet on the clipboard. */
export const SHEET_WIDTH = 600;
export const SHEET_HEIGHT = 612;
export const sheetMatrix = quadMatrix(
  [
    [492, 222],
    [1055, 222],
    [1087, 816],
    [458, 816],
  ],
  SHEET_WIDTH,
  SHEET_HEIGHT,
);

/** Fits the picture into the window: covers it when it can, but never cuts what matters. */
export function placeStage(width: number, height: number, focus: StageFocus): StagePlace {
  const cover = Math.max(width / STAGE_WIDTH, height / STAGE_HEIGHT);
  const scale = Math.min(cover, height / focus.height, width / focus.width);
  const place = (view: number, size: number, center: number) => {
    const wanted = view / 2 - center * scale;
    const room = view - size * scale;
    return room < 0 ? Math.min(0, Math.max(room, wanted)) : wanted;
  };
  const x = place(width, STAGE_WIDTH, STAGE_WIDTH / 2);
  const y = place(height, STAGE_HEIGHT, focus.centerY);
  return {
    transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${scale.toFixed(5)})`,
    hasGaps: scale < cover - 0.001,
  };
}

/** What fills the width of a phone. The picture slides from one page to the other. */
export interface PhoneFocus {
  width: number;
  centerX: number;
  top: number;
  bottom: number;
}
const phonePage = { width: 470, top: 165, bottom: 830 };
export const phonePages: Record<Side, PhoneFocus> = {
  left: { ...phonePage, centerX: 497 },
  right: { ...phonePage, centerX: 988 },
};
export const phoneClipboard: PhoneFocus = { width: 740, centerX: 773, top: 46, bottom: 900 };

const PHONE_HEADER = 84;
const PHONE_BAR = 62;

/** A point of the screen, in pixels of the picture. */
export type FromScreen = (x: number, y: number) => Point;

export function placePhone(
  width: number,
  height: number,
  focus: PhoneFocus,
): StagePlace & { fromScreen: FromScreen } {
  const tall = focus.bottom - focus.top;
  const scale = Math.min(width / focus.width, (height - PHONE_HEADER) / tall);
  const free = height - PHONE_HEADER - PHONE_BAR - tall * scale;
  const wanted = PHONE_HEADER + Math.max(0, free / 2) - focus.top * scale;
  const room = height - STAGE_HEIGHT * scale;
  const y = room < 0 ? Math.min(0, Math.max(room, wanted)) : wanted;
  const x = width / 2 - focus.centerX * scale;
  return {
    transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${scale.toFixed(5)})`,
    hasGaps: room > 0,
    fromScreen: (px, py) => [(px - x) / scale, (py - y) / scale],
  };
}

/** On a phone the free stars wait in a row at the top, between the logo and the cross. */
export function phoneStar(
  fromScreen: FromScreen,
  width: number,
  index: number,
  count: number,
): Point {
  const from = 104;
  const step = Math.min(38, (width - 154 - from) / Math.max(1, count - 1));
  return fromScreen(from + step * index, 59);
}
