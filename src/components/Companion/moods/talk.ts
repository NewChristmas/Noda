import { hump, type Mood } from '../pose';

export const talk = {
  calm: { beats: [[0, {}]] },
  greeting: {
    beats: [
      [0, { upperLid: 0.2, y: 4, stretch: -0.06 }],
      [
        0.14,
        {
          eyeWidth: 23,
          eyeHeight: 43,
          browY: -8,
          y: -9,
          stretch: 0.07,
          smile: 7,
          mouthWidth: 20,
          gazeHold: 0.8,
          browLength: 13,
          browArch: 6,
        },
      ],
      [
        0.45,
        {
          eyeWidth: 22,
          eyeHeight: 38,
          lowerLid: 0.18,
          lowerLidArc: 0.1,
          browY: -5,
          smile: 7,
          mouthWidth: 19,
          blush: 0.35,
          gazeHold: 0.8,
          browLength: 13,
          browArch: 6,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 5;
      if (k < 1.5) p.roll += Math.sin(k * 8.4) * 9 * (1 - k / 1.5);
      else p.roll += 3;
    },
    still: 0.4,
  },
  listening: {
    beats: [
      [
        0,
        {
          eyeHeight: 42,
          eyeWidth: 20,
          browY: -3,
          roll: -5,
          pitch: 0.06,
          y: 3,
          gazeHold: 0.85,
          smile: 2,
          mouthWidth: 12,
          browLength: 12,
          browArch: 4.5,
        },
      ],
    ],
    live: (t, p) => {
      const k = hump(t % 3.4, 1.5, 1.85) + 0.7 * hump(t % 3.4, 1.95, 2.25);
      p.pitch += k * 0.3;
      p.upperLid += k * 0.12;
      p.browY -= hump(t % 6.8, 4, 4.8) * 3;
    },
  },
  agreeing: {
    beats: [
      [
        0,
        {
          eyeHeight: 36,
          lowerLid: 0.12,
          browY: -3,
          smile: 5,
          mouthWidth: 16,
          pitch: 0.1,
          gazeHold: 0.8,
          browLength: 12,
          browArch: 2,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 3.2,
        a = hump(k, 0.1, 0.5) + 0.6 * hump(k, 0.6, 0.95);
      p.pitch += a * 0.55;
      p.upperLid += a * 0.4;
      p.y += a * 5;
      p.stretch -= a * 0.04;
    },
  },
  disagreeing: {
    beats: [
      [
        0,
        {
          eyeHeight: 33,
          upperLid: 0.12,
          browY: 1,
          browTilt: -0.22,
          smile: -3,
          mouthWidth: 14,
          gazeHold: 0.8,
          roll: -2,
          browArch: -1,
          browWeight: 3.1,
          browPinch: 2,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 3.4,
        a = k < 1.5 ? Math.sin(k * 8.4) * (1 - k / 1.5) : 0;
      p.yaw += a * 0.42;
      p.roll += a * 3;
      p.upperLid += Math.abs(a) * 0.12;
    },
    still: 0.2,
  },
  curious: {
    beats: [
      [0, { upperLid: 0.2 }],
      [
        0.16,
        {
          eyeHeight: 44,
          eyeWidth: 22,
          browY: -4,
          rightBrowY: -5,
          roll: 9,
          y: -3,
          mouthOpen: 3,
          mouthWidth: 7,
          smile: 1,
          gazeHold: 0.7,
          browArch: 1,
          rightBrowArch: 7,
          rightBrowLength: 3,
          browPeak: 0.35,
        },
      ],
    ],
    live: (t, p) => {
      if (t % 5 > 2.6) {
        p.roll *= -0.9;
        p.rightBrowY *= -0.6;
        p.browArch += p.rightBrowArch;
        p.rightBrowArch *= -1;
        p.yaw -= 0.1;
      }
    },
  },
  winking: {
    beats: [
      [0, { eyeHeight: 38, browY: -3, smile: 6, mouthWidth: 18, mouthSkew: 4, roll: 3, gazeHold: 0.9, blinkGap: 9 }],
      [
        0.28,
        {
          eyeWidth: 24,
          eyeHeight: 34,
          lowerLid: 0.05,
          rightLowerLid: 1,
          browY: -3,
          rightBrowY: 5,
          smile: 8,
          mouthWidth: 20,
          mouthSkew: 5,
          roll: 9,
          blush: 0.4,
          gazeHold: 0.9,
          blinkGap: 9,
          browArch: 5,
          browWeight: 2.9,
          browLength: 12,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 3.2;
      if (t > 1 && k > 1.15 && k < 2.95) {
        p.rightLowerLid = 0;
        p.rightUpperLid = 0;
        p.rightBrowY = -3;
        p.roll = 4;
      }
    },
  },
  sly: {
    beats: [
      [0, { upperLid: 0.2 }],
      [
        0.2,
        {
          eyeWidth: 23,
          eyeHeight: 33,
          upperLid: 0.3,
          lowerLid: 0.2,
          lowerLidArc: 0.06,
          browY: 1,
          browTilt: -0.3,
          rightBrowY: -8,
          smile: 6,
          mouthWidth: 19,
          mouthSkew: 7,
          roll: -6,
          pitch: 0.1,
          gazeHold: 0.9,
          browArch: -1,
          rightBrowArch: 9,
          rightBrowLength: 3,
          browPeak: 0.5,
          browWeight: 3.2,
          browPinch: 2,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.2;
      if (k > 1.4 && k < 2.9) {
        p.gazeHold = 1;
        p.gazeX = k < 2.1 ? -0.9 : 0.9;
        p.gazeY = 0.05;
      }
      p.browY += hump(k, 3.1, 3.35) * -5 + hump(k, 3.45, 3.7) * -5;
    },
  },
} satisfies Record<string, Mood>;
