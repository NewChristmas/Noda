import type { CompanionMood } from './moods';
import type { Pose } from './pose';

export type CompanionTemper = 'even' | 'lively' | 'shy' | 'grumpy';

interface Temper {
  /** Multipliers: reach of the moods, speed and damping of the springs, pause between blinks and between looks. */
  reach: number;
  speed: number;
  damping: number;
  blinkGap: number;
  lookGap: number;
  /** Added to every mood. */
  lean: Partial<Pose>;
  /** How it answers in its own way: a grumpy one is never openly happy. */
  instead: Partial<Record<CompanionMood, CompanionMood>>;
}

export const tempers: Record<CompanionTemper, Temper> = {
  even: { reach: 1, speed: 1, damping: 1, blinkGap: 1, lookGap: 1, lean: {}, instead: {} },
  lively: {
    reach: 1.2,
    speed: 1.55,
    damping: 0.78,
    blinkGap: 0.85,
    lookGap: 0.55,
    lean: { browY: -2, browArch: 1.5, eyeHeight: 1.5, stretch: 0.02 },
    instead: { agreeing: 'happy', tender: 'excited', relieved: 'happy', curious: 'excited' },
  },
  shy: {
    reach: 0.78,
    speed: 0.8,
    damping: 1.1,
    blinkGap: 0.7,
    lookGap: 1.2,
    lean: { pitch: 0.07, roll: 3, browTilt: 0.28, browY: -1.5, blush: 0.3, eyeWidth: 1 },
    instead: { happy: 'shy', excited: 'tender', greeting: 'shy', laughing: 'happy', impressed: 'shy' },
  },
  grumpy: {
    reach: 0.85,
    speed: 0.62,
    damping: 1.15,
    blinkGap: 1.35,
    lookGap: 1.5,
    lean: { upperLid: 0.17, browY: 2, browArch: -2.5, browTilt: -0.22, browWeight: 0.7 },
    instead: {
      happy: 'impressed',
      excited: 'impressed',
      laughing: 'suggestive',
      greeting: 'skeptical',
      tender: 'sideEye',
      hopeful: 'bored',
      curious: 'doubtful',
    },
  },
};

/** Adds the temper to a pose. Closed eyes stay as they are. */
export function lean(pose: Pose, { lean }: Temper) {
  for (const [key, by] of Object.entries(lean) as [keyof Pose, number][]) {
    if (key !== 'upperLid' || pose.upperLid < 0.8) pose[key] += by;
  }
  return pose;
}
