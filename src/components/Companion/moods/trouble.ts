import { hump, type Mood } from '../pose';

export const trouble = {
  sad: {
    beats: [
      [0, { stretch: 0.09, y: -3, upperLid: 0.15 }],
      [0.5, { stretch: 0.09, upperLid: 0.3, browTilt: 0.8, browArch: 2, browPeak: -0.6, browLength: 12 }],
      [
        0.95,
        {
          eyeWidth: 20,
          eyeHeight: 34,
          upperLid: 0.3,
          lidTilt: 0.45,
          browTilt: 0.8,
          browY: 0,
          smile: -7,
          mouthWidth: 17,
          pitch: 0.28,
          y: 8,
          stretch: -0.11,
          roll: 5,
          gazeX: -0.2,
          gazeY: 0.8,
          gazeHold: 1,
          breath: 0.7,
          blinkGap: 1.8,
          browArch: 2,
          browPeak: -0.6,
          browLength: 12,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 6;
      if (t > 2) {
        p.stretch += hump(k, 3, 4.1) * 0.11;
        p.smile -= hump(k, 4, 4.7) * 2;
      }
      if (k > 4.7 && k < 5.7) {
        p.gazeX = 0.1;
        p.gazeY = -0.3;
        p.upperLid = 0.2;
      }
    },
  },
  guilty: {
    beats: [
      [0, { upperLid: 0.55 }],
      [
        0.25,
        {
          eyeWidth: 21,
          eyeHeight: 36,
          upperLid: 0.16,
          lidTilt: 0.4,
          browTilt: 0.7,
          browY: -1,
          smile: -3,
          mouthWidth: 11,
          pitch: 0.44,
          y: 8,
          stretch: -0.1,
          roll: -5,
          gazeY: -0.55,
          gazeHold: 1,
          breath: 0.8,
          browArch: 0.5,
          browLength: 10,
          browPeak: -0.4,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.4;
      if (k > 2 && k < 3.6) {
        p.gazeX = 0.8;
        p.gazeY = 0.7;
        p.upperLid = 0.38;
        p.roll = 3;
      }
      p.mouthSkew += hump(k, 1, 1.6) * 3;
    },
  },
  worried: {
    beats: [
      [0, { eyeHeight: 42, y: -3 }],
      [
        0.15,
        {
          eyeWidth: 21,
          eyeHeight: 43,
          upperLid: 0,
          lidTilt: 0.2,
          browTilt: 0.85,
          browY: -6,
          smile: -4,
          mouthWidth: 15,
          stretch: 0.03,
          y: -2,
          pitch: -0.03,
          gazeHold: 1,
          blinkGap: 0.4,
          breath: 2,
          browArch: 4,
          browPeak: -0.5,
          browPinch: 2,
        },
      ],
    ],
    live: (t, p) => {
      const g = [
        [0.8, 0.1],
        [-0.7, -0.1],
        [0, 0],
        [0.5, 0.5],
        [-0.8, 0.3],
      ][Math.floor(t / 0.62) % 5];
      p.gazeX = g[0];
      p.gazeY = g[1];
      p.roll += Math.sin(t * 31) * 0.5;
      p.smile += Math.sin(t * 9) * 1.2;
      p.mouthSkew += Math.sin(t * 5) * 1.5;
    },
  },
  scared: {
    beats: [
      [0, { eyeWidth: 31, eyeHeight: 46, browY: -10, browTilt: 0.5, y: -15, stretch: 0.14, blinkGap: 9 }],
      [
        0.3,
        {
          eyeWidth: 27,
          eyeHeight: 45,
          lidTilt: 0.1,
          browY: -7,
          browTilt: 0.95,
          smile: -5,
          mouthOpen: 3,
          mouthWidth: 16,
          y: 9,
          stretch: -0.15,
          pitch: 0.08,
          gazeHold: 1,
          breath: 2.6,
          blinkGap: 5,
          browArch: 6,
          browPeak: -0.4,
          browLength: 13,
          browWeight: 2.3,
        },
      ],
    ],
    live: (t, p) => {
      if (t > 0.3) {
        p.roll += Math.sin(t * 44) * 1.3;
        p.stretch += Math.sin(t * 37) * 0.012;
      }
      const k = t % 3;
      if (k > 1.6 && k < 2) p.gazeX = -0.8;
      else if (k >= 2 && k < 2.4) p.gazeX = 0.8;
    },
  },
  offended: {
    beats: [
      [0, { upperLid: 0.4 }],
      [
        0.2,
        {
          eyeWidth: 24,
          eyeHeight: 27,
          upperLid: 1,
          browY: 3,
          browTilt: -0.3,
          smile: -5,
          mouthWidth: 13,
          yaw: 0.17,
          pitch: -0.2,
          roll: 5,
          gazeX: 0.45,
          gazeHold: 1,
          stretch: 0.03,
          blinkGap: 99,
          browArch: -2.5,
          browWeight: 3.5,
          browLength: 12,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.6;
      if (k > 2.7 && k < 3.6) {
        p.upperLid = 0.3;
        p.eyeHeight = 34;
        p.eyeWidth = 20;
        p.gazeX = -0.7;
        p.gazeY = 0.1;
        p.rightBrowY = -6;
      }
      p.stretch += hump(k, 3.8, 4.5) * 0.07;
    },
  },
  angry: {
    beats: [
      [0, { upperLid: 0.4, stretch: -0.1, y: 5 }],
      [
        0.15,
        {
          eyeWidth: 23,
          eyeHeight: 32,
          upperLid: 0.2,
          lidTilt: -0.62,
          lowerLid: 0.1,
          browY: 3,
          browTilt: -0.75,
          browArch: -3.5,
          smile: -6,
          mouthWidth: 16,
          pitch: 0.14,
          stretch: -0.04,
          y: 3,
          blush: 0.5,
          gazeX: 0,
          gazeY: 0,
          gazeHold: 0.7,
          blinkGap: 2.4,
          browWeight: 4.9,
          browLength: 14,
          browPinch: 4,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 2.8;
      p.stretch += hump(k, 0.4, 1.5) * 0.12 - hump(k, 1.5, 2) * 0.07;
      p.roll += k < 0.35 ? Math.sin(k * 54) * 2.5 : 0;
    },
  },
  bored: {
    beats: [
      [
        0,
        {
          eyeHeight: 34,
          upperLid: 0.42,
          browY: 1,
          browTilt: 0.05,
          browArch: -0.5,
          smile: -1,
          mouthWidth: 15,
          mouthSkew: 3,
          roll: 8,
          y: 6,
          stretch: -0.06,
          pitch: 0.08,
          gazeX: -0.5,
          gazeY: 0.2,
          gazeHold: 1,
          breath: 0.6,
          blinkGap: 1.9,
          browLength: 13,
          browWeight: 2.5,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 5.4;
      if (k > 1.6 && k < 3) {
        const a = ((k - 1.6) / 1.4) * Math.PI;
        p.gazeX = -Math.cos(a) * 0.9;
        p.gazeY = -Math.sin(a) * 1.1;
        p.upperLid = 0.24;
        p.browY = -3;
      } else if (k >= 3) p.gazeX = 0.6;
      p.stretch += hump(k, 3.4, 4.6) * 0.1;
    },
  },
  asleep: {
    beats: [
      [0, { upperLid: 0.7, pitch: 0.2 }],
      [
        0.7,
        {
          eyeWidth: 25,
          eyeHeight: 24,
          upperLid: 1,
          smile: 3,
          mouthWidth: 9,
          pitch: 0.3,
          y: 9,
          stretch: -0.08,
          roll: 7,
          gazeHold: 1,
          blush: 0.35,
          breath: 0.45,
          blinkGap: 99,
          browArch: 2.5,
          browWeight: 2,
          browLength: 10,
        },
      ],
    ],
    live: (t, p) => {
      p.stretch += Math.sin(t * 1.25) * 0.06;
      p.mouthOpen += Math.max(0, Math.sin(t * 1.25)) * 3;
      if (t % 9 > 6) p.gazeX = Math.sin(t * 6) * 0.25;
    },
  },
} satisfies Record<string, Mood>;
