import type { RefObject } from 'react';
import { drawExtras } from './extras';
import {
  bodyTransform,
  browGoal,
  drawFace,
  isOpen,
  sides,
  simplify,
  type Brow,
  type CompanionFace,
  type Point,
} from './face';
import { spotOf, toward } from './gaze';
import { poseAt, stillPose, type CompanionMood } from './moods';
import { clamp, poseKeys, rest, type PoseKey } from './pose';
import { highlight, outline, radiiOf, type CompanionShape, type Ratio } from './shapes';
import { lean, tempers, type CompanionTemper } from './temper';

export interface EngineOptions {
  mood: CompanionMood;
  shape: CompanionShape;
  ratio: Ratio;
  color: string;
  face: CompanionFace;
  temper: CompanionTemper;
  intensity: number;
  browScale: number;
  lookAt: 'pointer' | 'around' | 'ahead' | RefObject<Element | null>;
  isPlayful: boolean;
  /** Seconds without the pointer near before it gets tired; twice as long and it sleeps. */
  sleepAfter?: number;
  /** 0 for the full face, up to 1 for the simplest one. */
  small: number;
}

// Groups of springs: the eyes lead, the head follows, the body comes last and swings. [stiffness, damping].
const EYES = [520, 2 * Math.sqrt(520) * 0.85];
const HEAD = [150, 2 * Math.sqrt(150) * 0.85];
const FACE = [300, 2 * Math.sqrt(300) * 0.85];
const BODY = [240, 15];
const springOf = (key: PoseKey) => {
  if (/^(eye|upperLid|lowerLid|lidTilt|right(Upper|Lower)Lid)/.test(key)) return EYES;
  if (key === 'yaw' || key === 'pitch' || key === 'roll' || key === 'glasses') return HEAD;
  return key === 'y' || key === 'stretch' ? BODY : FACE;
};
// Brows have springs of their own and the rest are switches: these go to the brows and the drawing as they are.
const direct = (key: PoseKey) =>
  /^(brow|rightBrow)/.test(key) || key === 'sweat' || key === 'tears' || key === 'symbols' || key === 'burst';
const notDrawn: PoseKey[] = ['gazeX', 'gazeY', 'gazeHold', 'breath', 'blinkGap'];
const directKeys = poseKeys.filter(direct);
const springKeys = poseKeys
  .filter((key) => !direct(key) && !notDrawn.includes(key))
  .map((key) => ({ key, spring: springOf(key) }));

// Inner end, top, tail, weight: the inner end leads and the tail drags behind. [stiffness, damping ratio, toss of a jump].
const BROW = [
  [430, 0.62, 0.25],
  [270, 0.44, 0.55],
  [190, 0.36, 1],
  [240, 0.6, 0],
];

const STEP = 0.009;
const random = (min: number, max: number) => min + Math.random() * (max - min);

export interface Engine {
  update: (options: EngineOptions) => void;
  play: (mood: CompanionMood, seconds?: number) => void;
  poke: () => void;
  destroy: () => void;
}

/** Brings the drawing made by React to life: moves its parts by setting attributes, without rendering. */
export function createEngine(svg: SVGSVGElement, first: EngineOptions): Engine {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const parts = <T extends SVGElement>(name: string) => [...svg.querySelectorAll<T>(`[data-part="${name}"]`)];
  let options = first;
  let nodes = collect();
  let extrasMarkup = '';

  // The performance.
  let clock = 0;
  let mood = first.mood;
  let started = 0;
  let until = 0;
  let quietSince = 0;
  let backTimer: ReturnType<typeof setTimeout> | undefined;

  // Body and face.
  let pose = simplify(lean(stillPose(mood, first.intensity), tempers[first.temper]), 0);
  const speed = { ...rest };
  for (const key of poseKeys) speed[key] = 0;
  let radii = [...radiiOf(first.shape)];
  const radiiSpeed = radii.map(() => 0);

  // Brows: a goal and a position for each point.
  const brows = { [-1]: browGoal(pose, -1), 1: browGoal(pose, 1) };
  const browSpeed = { [-1]: brows[-1].map(() => [0, 0]), 1: brows[1].map(() => [0, 0]) };
  let lastUp = 0;
  let lastRoll = 0;

  // Gaze: `look` is where it wants to look, the eyes run there and the head follows.
  let look: Point = [0, 0];
  const eyes: Point = [0, 0];
  const eyesSpeed: Point = [0, 0];
  const head: Point = [0, 0];
  let nextLook = 1;
  let pointer: Point = [0, 0];
  let pointerNear = false;
  let pointerAt = -9;
  let blinkAt = 1.5;
  let blinkLength = 0.2;
  let blinkedTwice = false;

  // Touch.
  let petting = 0;
  let lastPointer: Point | null = null;
  let pokes: number[] = [];

  function collect() {
    return {
      body: parts('body')[0],
      outlines: parts('outline'),
      faces: parts('face'),
      eyes: parts('eye'),
      brows: parts('brow'),
      loose: parts('loose-brow'),
      cheeks: parts('cheek'),
      mouth: parts('mouth')[0],
      shine: parts('shine')[0] as SVGElement | undefined,
      shades: parts('shade').map((node) => ({ node, x: Number(node.dataset.x), y: Number(node.dataset.y) })),
      extras: parts('extras')[0],
    };
  }

  const temperNow = () => tempers[options.temper];

  function blink(length = 0.2) {
    if (clock > blinkAt + blinkLength || blinkAt > clock) {
      blinkAt = clock;
      blinkLength = length;
    }
  }

  function show(next: CompanionMood, seconds = 0) {
    if (next !== mood || !seconds) blink();
    mood = next;
    started = clock;
    until = seconds ? clock + seconds : 0;
    clearTimeout(backTimer);
    if (reduced.matches) {
      // Nothing counts the time in a still picture.
      if (seconds) backTimer = setTimeout(() => show(options.mood), seconds * 1000);
      paint();
    }
  }

  /** A short answer in the way of its temper, then back to the mood. */
  function play(next: CompanionMood, seconds = 2) {
    quietSince = clock;
    show(temperNow().instead[next] ?? next, seconds);
    wake();
  }

  function poke() {
    const wasAsleep = mood === 'asleep';
    quietSince = clock;
    pokes = [...pokes.filter((at) => clock - at < 3.5), clock];
    speed.stretch -= 2.6;
    speed.y += 70;
    for (const s of sides) for (let i = 0; i < 3; i++) browSpeed[s][i][1] -= 170 + 60 * i;
    // Poked again and again it stops being fun.
    if (pokes.length > 7) play('sad', 4);
    else if (pokes.length > 4) play('doubtful', 3);
    else if (wasAsleep || (pokes.length === 1 && Math.random() < 0.4)) play('surprised', 1.9);
    else play(pokes.length > 2 ? 'laughing' : 'happy', 2.4);
  }

  function nextMood() {
    if (until && clock > until) show(options.mood);
    const { sleepAfter } = options;
    if (sleepAfter && options.mood === 'calm' && !until) {
      const quiet = clock - quietSince;
      if (mood === 'calm' && quiet > sleepAfter) show('tired');
      else if (mood === 'tired' && quiet > sleepAfter * 2) show('asleep');
    }
    const tender = temperNow().instead.tender ?? 'tender';
    if (petting > 260 && mood !== tender && mood !== 'surprised') play('tender', 2.6);
    else if (petting > 120 && mood === tender && until) until = clock + 1.6;
  }

  /** An element it has to watch, if there is one on the page. */
  const target = () => (typeof options.lookAt === 'object' ? options.lookAt.current : null);

  function chooseLook(watched: Element | null, lookGap: number) {
    if (watched) look = toward(svg, ...spotOf(watched)).look;
    else if (options.lookAt === 'pointer' && clock - pointerAt < 2.2) {
      // Looked at from close by, a shy one turns its eyes away.
      look = options.temper === 'shy' && pointerNear ? [pointer[0] > 0 ? -0.8 : 0.8, 0.55] : pointer;
    } else if (options.lookAt === 'ahead') look = [0, 0];
    else if (clock > nextLook) {
      nextLook = clock + random(0.9, 3) * lookGap;
      const next: Point = Math.random() < 0.55 ? [0, 0] : [random(-0.75, 0.75), random(-0.45, 0.35)];
      // People blink when their eyes go far.
      if (Math.hypot(next[0] - look[0], next[1] - look[1]) > 0.5 && Math.random() < 0.5) blink();
      look = next;
    }
  }

  function step(dt: number) {
    clock += dt;
    nextMood();
    petting = Math.max(0, petting - dt * 90);
    const temper = temperNow();
    const goal = poseAt(mood, clock - started, options.intensity * temper.reach);
    if (mood !== 'asleep') lean(goal, temper);

    const turnedAway = mood === 'lookingAway' || mood === 'peeking';
    const watched = turnedAway ? null : target();
    const hold = watched ? Math.min(goal.gazeHold, 0.15) : goal.gazeHold;
    chooseLook(watched, temper.lookGap);
    // A mood that holds the gaze still lets it stray a little.
    const stray = hold > 0.6 && hold < 1 ? 0.25 : 0;
    const wanted: Point = [
      look[0] * (1 - hold + stray) + goal.gazeX * hold,
      look[1] * (1 - hold + stray) + goal.gazeY * hold,
    ];
    for (const i of [0, 1] as const) {
      eyesSpeed[i] += ((wanted[i] - eyes[i]) * 900 - eyesSpeed[i] * 52) * dt;
      eyes[i] += eyesSpeed[i] * dt;
      head[i] += (wanted[i] - head[i]) * Math.min(1, dt * 5.5);
    }
    goal.yaw += head[0] * 0.23;
    goal.pitch += head[1] * 0.24;
    goal.roll += head[0] * 2.5;
    goal.stretch += Math.sin(clock * 2.1 * goal.breath) * 0.016;

    for (const key of directKeys) pose[key] = goal[key];
    for (const { key, spring } of springKeys) {
      const pull = (goal[key] - pose[key]) * spring[0] * temper.speed;
      speed[key] += (pull - speed[key] * spring[1] * Math.sqrt(temper.speed) * temper.damping) * dt;
      pose[key] += speed[key] * dt;
    }

    const blinkGap = goal.blinkGap * temper.blinkGap;
    if (clock > blinkAt + blinkLength && goal.blinkGap < 50) {
      const pause = blinkedTwice ? 0.12 : random(2, 5.2) * blinkGap;
      blinkedTwice = !blinkedTwice && Math.random() < 0.18;
      blinkAt = clock + pause;
      blinkLength = blinkGap > 1.4 ? 0.34 : 0.2;
    }
    moveBrows(dt);
    const shape = radiiOf(options.shape);
    for (let i = 0; i < shape.length; i++) {
      radiiSpeed[i] += ((shape[i] - radii[i]) * 190 - radiiSpeed[i] * 17) * dt;
      radii[i] += radiiSpeed[i] * dt;
    }
  }

  function moveBrows(dt: number) {
    // A jump throws the brows up, a landing drops them.
    const up = speed.y - lastUp;
    const turn = speed.roll - lastRoll;
    lastUp = speed.y;
    lastRoll = speed.roll;
    for (const s of sides) {
      const goal = browGoal(pose, s);
      BROW.forEach(([stiffness, damping, toss], i) => {
        for (const axis of [0, 1]) {
          let v = browSpeed[s][i][axis];
          v += ((goal[i][axis] - brows[s][i][axis]) * stiffness - v * 2 * Math.sqrt(stiffness) * damping) * dt;
          if (axis === 1) v -= (up * 0.5 + turn * s * 0.35) * toss;
          browSpeed[s][i][axis] = clamp(v, -900, 900);
          brows[s][i][axis] += browSpeed[s][i][axis] * dt;
        }
      });
      brows[s][3] = [Math.max(1.2, brows[s][3][0]), Math.max(1.2, brows[s][3][1])];
    }
  }

  function standStill() {
    const temper = temperNow();
    pose = stillPose(mood, options.intensity * temper.reach);
    if (mood !== 'asleep') lean(pose, temper);
    radii = [...radiiOf(options.shape)];
    for (const key of poseKeys) speed[key] = 0;
    eyes[0] = eyes[1] = head[0] = head[1] = 0;
    blinkAt = -9;
  }

  /** 0 open, 1 closed: quick down, slower up. */
  function blinkNow() {
    const k = (clock - blinkAt) / blinkLength;
    if (k < 0 || k > 1) return 0;
    if (k < 0.3) return k / 0.3;
    return k < 0.45 ? 1 : 1 - (k - 0.45) / 0.55;
  }

  function paint() {
    const still = reduced.matches;
    if (still) standStill();
    const { small, color, face } = options;
    const p = simplify(pose, small);
    const drawing = drawFace(p, {
      shape: options.shape,
      face,
      browScale: options.browScale,
      blink: blinkNow(),
      lead: [
        clamp((eyes[0] - head[0]) * 15 + eyes[0] * 5, -16, 16),
        clamp((eyes[1] - head[1]) * 12 + eyes[1] * 4, -12, 12),
      ],
      brows: still || small ? undefined : (brows as Record<-1 | 1, Brow>),
    });
    nodes.body.setAttribute('transform', bodyTransform(p));
    const d = outline(radii, options.ratio);
    for (const node of nodes.outlines) node.setAttribute('d', d);
    for (const node of nodes.faces) node.setAttribute('transform', drawing.transform);

    // The light stays where it is while the body turns.
    const turn = (-(p.roll + p.yaw * 26) * Math.PI) / 180;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    for (const { node, x, y } of nodes.shades) {
      node.setAttribute('dx', (x * cos - y * sin).toFixed(1));
      node.setAttribute('dy', (x * sin + y * cos).toFixed(1));
    }
    if (nodes.shine) {
      const [x, y] = highlight(radii, options.ratio);
      nodes.shine.setAttribute(
        'transform',
        `translate(${(x * cos - y * sin).toFixed(1)} ${(x * sin + y * cos).toFixed(1)}) rotate(${(-28 + turn * 57.3).toFixed(1)})`,
      );
    }

    [drawing.left, drawing.right].forEach((side, i) => {
      nodes.eyes[i].setAttribute('d', side.eye);
      nodes.eyes[i].setAttribute('transform', side.eyeTransform);
      nodes.brows[i]?.setAttribute('d', side.brow);
      nodes.loose[i]?.setAttribute('d', p.browsFree ? side.brow : '');
      nodes.cheeks[i]?.setAttribute('cx', side.cheek[0].toFixed(1));
      nodes.cheeks[i]?.setAttribute('cy', side.cheek[1].toFixed(1));
      nodes.cheeks[i]?.setAttribute('opacity', clamp(p.blush * 0.6, 0, 0.9).toFixed(2));
    });
    nodes.mouth?.setAttribute('d', drawing.mouth);
    nodes.mouth?.setAttribute('fill-opacity', isOpen(p) ? '1' : '0');

    const eyesAt: Point = [(drawing.left.at[0] + drawing.right.at[0]) / 2, drawing.right.at[1]];
    const markup = drawExtras(p, still ? 1.8 : clock, eyesAt, color);
    if (markup !== extrasMarkup) {
      nodes.extras.innerHTML = markup;
      extrasMarkup = markup;
    }
  }

  // ---- Frames: only while it is on the screen.
  let frame = 0;
  let last = 0;
  let onScreen = true;
  const active = () => onScreen && !document.hidden && !reduced.matches;
  function tick(now: number) {
    frame = 0;
    const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 0.016;
    last = now;
    const steps = Math.ceil(dt / STEP);
    for (let i = 0; i < steps; i++) step(dt / steps);
    paint();
    if (active()) frame = requestAnimationFrame(tick);
    else last = 0;
  }
  function wake() {
    if (active() && !frame) frame = requestAnimationFrame(tick);
  }
  const onVisibility = () => wake();
  const onMotion = () => {
    if (reduced.matches) paint();
    wake();
  };

  const onPointer = (event: PointerEvent) => {
    if (reduced.matches || !onScreen) return;
    const { look: direction, distance } = toward(svg, event.clientX, event.clientY);
    pointer = direction;
    pointerNear = distance < 1;
    if (distance < 3 || event.pointerType === 'mouse') pointerAt = clock;
    if (distance < 2) {
      quietSince = clock;
      if (!until && mood !== options.mood && (mood === 'tired' || mood === 'asleep')) show('surprised', 1.9);
    }
    if (options.isPlayful && lastPointer && distance < 0.85) {
      const moved = Math.hypot(event.clientX - lastPointer[0], event.clientY - lastPointer[1]);
      petting = Math.min(420, petting + Math.min(moved, 40) * 0.55);
    }
    lastPointer = [event.clientX, event.clientY];
  };

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    wake();
  });
  observer.observe(svg);
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  reduced.addEventListener('change', onMotion);
  paint();
  wake();

  return {
    update(next) {
      const before = options;
      options = next;
      nodes = collect();
      if (next.mood !== before.mood) {
        quietSince = clock;
        show(next.mood);
      }
      if (next.shape !== before.shape) speed.stretch -= 1.6;
      paint();
      wake();
    },
    play,
    poke,
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(backTimer);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener('change', onMotion);
    },
  };
}
