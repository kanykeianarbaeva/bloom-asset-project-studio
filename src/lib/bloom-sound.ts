import birds from "@/assets/sounds/birds.mp3";
import crickets from "@/assets/sounds/crickets.mp3";
import page1 from "@/assets/sounds/page-1.mp3";
import page2 from "@/assets/sounds/page-2.mp3";
import page3 from "@/assets/sounds/page-3.mp3";
import page4 from "@/assets/sounds/page-4.mp3";
import page5 from "@/assets/sounds/page-5.mp3";
import pen from "@/assets/sounds/pen.mp3";
import type { BloomTheme } from "./bloom-settings";

/** Everything about loudness in one place: 0 is silence, 1 is the file as it is. */
const VOLUME = { day: 0.34, night: 0.2, page: 0.13, pen: 0.125 };

/** The looped files repeat a second of themselves on both ends, so the loop has no seam. */
const AMBIENCE: Record<BloomTheme, { url: string; seconds: number }> = {
  day: { url: birds, seconds: 48 },
  night: { url: crickets, seconds: 36 },
};
const LOOP_START = 0.5;

const PAGES = [page1, page2, page3, page4, page5];
const PEN = { url: pen, seconds: 16.813 };
/** The hand goes on gliding a little after the last letter. */
const PEN_REST = 0.24;

let context: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = false;
let theme: BloomTheme = "night";
let ambience: { theme: BloomTheme; source: AudioBufferSourceNode; gain: GainNode } | null = null;
let penGain: GainNode | null = null;
let penLoading = false;
let sleepTimer = 0;
const files = new Map<string, Promise<AudioBuffer>>();

function load(url: string): Promise<AudioBuffer> {
  const known = files.get(url);
  if (known) return known;
  const file = fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`Sound ${url}: ${response.status}`);
      return response.arrayBuffer();
    })
    .then((data) => context!.decodeAudioData(data));
  files.set(url, file);
  // A failed file may be asked for again.
  file.catch(() => files.delete(url));
  return file;
}

function wake() {
  if (enabled && !document.hidden) void context?.resume().catch(() => undefined);
}

function prepare(): boolean {
  if (context) return true;
  if (typeof AudioContext === "undefined") return false;
  context = new AudioContext();
  master = context.createGain();
  master.connect(context.destination);
  // Browsers keep a page silent until it is touched, even when the sound was left on.
  for (const type of ["pointerup", "keydown", "touchend"]) {
    window.addEventListener(type, () => context?.state === "suspended" && wake(), {
      passive: true,
    });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) void context?.suspend();
    else wake();
  });
  return true;
}

function dropAmbience(seconds: number) {
  if (!ambience || !context) return;
  const { source, gain } = ambience;
  gain.gain.setTargetAtTime(0, context.currentTime, seconds / 4);
  source.stop(context.currentTime + seconds);
  ambience = null;
}

async function updateAmbience() {
  if (!enabled || !context || !master || ambience?.theme === theme) return;
  const wanted = theme;
  const { url, seconds } = AMBIENCE[wanted];
  const buffer = await load(url).catch(() => null);
  // The theme or the switch may have changed while the file was on its way.
  if (!buffer || !enabled || theme !== wanted || ambience?.theme === wanted) return;
  dropAmbience(1.8);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = LOOP_START;
  source.loopEnd = LOOP_START + seconds;
  const gain = context.createGain();
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(VOLUME[wanted], context.currentTime, 0.7);
  source.connect(gain).connect(master);
  source.start(0, LOOP_START);
  ambience = { theme: wanted, source, gain };
}

async function play(url: string, volume: number, rate: number) {
  if (!enabled || !context || !master || context.state !== "running") return;
  const asked = performance.now();
  const buffer = await load(url).catch(() => null);
  // A page that has long been turned does not rustle.
  if (!buffer || !enabled || performance.now() - asked > 250) return;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const gain = context.createGain();
  gain.gain.value = volume;
  source.connect(gain).connect(master);
  source.start();
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Nothing is downloaded until the sound is turned on for the first time. */
export function setBloomSound(on: boolean) {
  if (on === enabled) return;
  if (on && !prepare()) return;
  enabled = on;
  if (!context || !master) return;
  window.clearTimeout(sleepTimer);
  master.gain.cancelScheduledValues(context.currentTime);
  if (on) {
    master.gain.setTargetAtTime(1, context.currentTime, 0.05);
    wake();
    void updateAmbience();
    for (const url of [...PAGES, PEN.url]) void load(url).catch(() => undefined);
  } else {
    master.gain.setTargetAtTime(0, context.currentTime, 0.08);
    sleepTimer = window.setTimeout(() => {
      dropAmbience(0);
      void context?.suspend();
    }, 400);
  }
}

/** Birds by day, crickets by night. */
export function setBloomAmbience(next: BloomTheme) {
  theme = next;
  void updateAmbience();
}

let lastPage = 0;

/** Real sheets differ: the same recording never plays twice in a row. */
export function playPageTurn() {
  lastPage = (lastPage + 1 + Math.floor(Math.random() * (PAGES.length - 1))) % PAGES.length;
  void play(PAGES[lastPage]!, VOLUME.page, between(0.95, 1.03));
}

/** One quiet rustle that swells while letters appear, not a separate scratch for each of them. */
export function playPenStroke() {
  if (!enabled || !context || context.state !== "running") return;
  if (!penGain) {
    void startPen();
    return;
  }
  const now = context.currentTime;
  penGain.gain.cancelScheduledValues(now);
  penGain.gain.setTargetAtTime(VOLUME.pen, now, 0.05);
  penGain.gain.setTargetAtTime(0, now + PEN_REST, 0.1);
}

/** The pen always moves in silence; playPenStroke only makes it heard. */
async function startPen() {
  if (penLoading) return;
  penLoading = true;
  const buffer = await load(PEN.url).catch(() => null);
  penLoading = false;
  if (!buffer || !context || !master || penGain) return;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = LOOP_START;
  source.loopEnd = LOOP_START + PEN.seconds;
  penGain = context.createGain();
  penGain.gain.value = 0;
  source.connect(penGain).connect(master);
  source.start(0, between(LOOP_START, PEN.seconds));
  playPenStroke();
}
