import { hump, type Mood } from '../pose';

export const memes = {
  skeptical: {
    beats: [
      [
        0,
        {
          eyeHeight: 30,
          upperLid: 0.26,
          lowerLid: 0.1,
          browY: 1,
          browArch: -1,
          browWeight: 3.4,
          gazeHold: 0.95,
          blinkGap: 4,
          smile: -1,
          mouthWidth: 13,
        },
      ],
      [
        0.45,
        {
          eyeHeight: 31,
          upperLid: 0.24,
          rightUpperLid: -0.24,
          lowerLid: 0.1,
          browY: 1,
          rightBrowY: -15,
          rightBrowArch: 12,
          rightBrowLength: 4,
          rightBrowTilt: -0.15,
          browArch: -1.5,
          browWeight: 3.6,
          browPeak: 0.5,
          roll: -7,
          pitch: 0.06,
          gazeHold: 0.95,
          blinkGap: 5,
          smile: -1,
          mouthWidth: 14,
          mouthSkew: 4,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.4;
      if (k > 3.4 && k < 3.95) {
        p.rightBrowY = 0;
        p.rightBrowArch = 0;
        p.rightUpperLid = 0;
      }
    },
    still: 1,
  },
  suggestive: {
    beats: [
      [
        0,
        {
          eyeWidth: 24,
          eyeHeight: 29,
          upperLid: 0.16,
          lowerLid: 0.26,
          lowerLidArc: 0.12,
          browY: 0,
          browArch: 5,
          browLength: 14,
          browWeight: 3.5,
          roll: -6,
          pitch: 0.08,
          gazeHold: 0.95,
          blinkGap: 3,
          smile: 8,
          mouthWidth: 20,
          mouthSkew: 4,
          blush: 0.35,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 2.6;
      if (k < 1.5) {
        const a = Math.max(0, Math.sin(k * 12.6)),
          b = Math.max(0, Math.sin(k * 12.6 - 0.8));
        p.browY -= a * 12;
        p.rightBrowY -= (b - a) * 12;
        p.browArch += a * 5;
        p.rightBrowArch += (b - a) * 5;
      }
    },
    still: 0.13,
  },
  sideEye: {
    beats: [
      [
        0,
        {
          eyeHeight: 30,
          upperLid: 0.3,
          lowerLid: 0.1,
          browY: 2,
          browArch: -1.5,
          browWeight: 3.3,
          browLength: 13,
          yaw: 0.26,
          gazeX: -1,
          gazeY: 0.05,
          gazeHold: 1,
          blinkGap: 6,
          smile: -2,
          mouthWidth: 12,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.8;
      if (k < 0.8) {
        p.gazeX = 0.3;
        p.yaw = 0.06;
        p.upperLid = 0.05;
        p.browArch = 3;
        p.browY = -2;
      }
      p.rightBrowY = -hump(k, 2.6, 4) * 8;
      p.rightBrowArch = hump(k, 2.6, 4) * 6;
    },
    still: 3.3,
  },
  cool: {
    beats: [
      [0, { eyeHeight: 31, upperLid: 0.26, browY: 1, browArch: -1, browWeight: 3.3, gazeHold: 1, blinkGap: 6 }],
      [
        0.55,
        {
          eyeHeight: 25,
          upperLid: 0.26,
          browY: -5,
          browArch: 1,
          browWeight: 3.3,
          glasses: 1,
          gazeHold: 1,
          blinkGap: 9,
          smile: 1,
          mouthWidth: 14,
        },
      ],
      [
        1.5,
        {
          eyeHeight: 24,
          upperLid: 0.3,
          browY: -12,
          browArch: 5,
          browLength: 13,
          browWeight: 3.3,
          glasses: 1,
          gazeHold: 1,
          gazeY: -0.3,
          roll: -6,
          pitch: -0.16,
          stretch: 0.05,
          blinkGap: 9,
          smile: 5,
          mouthSkew: 5,
          mouthWidth: 17,
        },
      ],
    ],
    live: (t, p) => {
      if (t > 1.5) p.pitch += hump(t % 3.4, 0.4, 1.5) * 0.3;
    },
    still: 1.6,
  },
  speechless: {
    beats: [[0, { eyeHeight: 36, browY: 0, browArch: 1, gazeHold: 0.95, blinkGap: 99, smile: 0, mouthWidth: 9 }]],
    live: (t, p) => {
      const k = t % 3.9;
      p.upperLid += (hump(k, 0.5, 0.68) + hump(k, 0.82, 1) + hump(k, 1.9, 2.3)) * 1;
      if (k > 1.05) {
        p.browY = -5;
        p.browArch = 5;
        p.eyeHeight = 40;
      }
      if (k > 2.3) {
        p.browY = -9;
        p.browArch = 9;
        p.browLength = 12;
        p.eyeHeight = 44;
        p.eyeWidth = 22;
        p.pitch = -0.16;
        p.stretch = 0.05;
        p.mouthOpen = 3;
      }
    },
    still: 3,
  },
  allFine: {
    beats: [
      [
        0,
        {
          eyeWidth: 24,
          eyeHeight: 31,
          lowerLid: 0.3,
          lowerLidArc: 0.16,
          browY: -4,
          browArch: 5,
          browTilt: 0.12,
          browLength: 12,
          gazeHold: 0.9,
          smile: 7,
          mouthWidth: 22,
          blinkGap: 5,
        },
      ],
    ],
    live: (t, p) => {
      p.sweat = (t * 0.3) % 1;
      const k = t % 2.4;
      if (k > 1.4 && k < 1.9) {
        p.rightLowerLid = 0.14 + 0.1 * Math.sin(t * 55);
        p.rightBrowY = -4 + 3 * Math.sin(t * 55);
      }
      p.stretch += Math.sin(t * 23) * 0.005;
    },
    still: 1.7,
  },
  hidingPain: {
    beats: [
      [
        0,
        {
          eyeWidth: 25,
          eyeHeight: 30,
          lowerLid: 0.3,
          lowerLidArc: 0.3,
          browY: -3,
          browTilt: 0.95,
          browArch: 3,
          browPeak: -0.5,
          browLength: 13,
          smile: 9,
          mouthWidth: 24,
          mouthOpen: 2,
          blush: 0.35,
          gazeHold: 0.9,
          blinkGap: 2,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.6;
      if (k > 2.3 && k < 3.4) {
        p.eyeWidth = 20;
        p.eyeHeight = 34;
        p.lowerLid = 0;
        p.lowerLidArc = 0;
        p.upperLid = 0.24;
        p.lidTilt = 0.35;
        p.gazeHold = 1;
        p.gazeX = -0.4;
        p.gazeY = 0.6;
        p.pitch = 0.2;
        p.smile = -3;
        p.mouthOpen = 0;
        p.stretch = -0.06;
        p.blush = 0;
      }
    },
    still: 1,
  },
  impressed: {
    beats: [
      [
        0,
        {
          eyeHeight: 33,
          upperLid: 0.32,
          browY: -7,
          browArch: 8,
          browLength: 14,
          browWeight: 2.9,
          pitch: -0.12,
          smile: -7,
          mouthWidth: 20,
          gazeHold: 0.9,
          blinkGap: 2.4,
          roll: 3,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 3.6,
        a = hump(k, 0.6, 1.5) + 0.6 * hump(k, 1.6, 2.3);
      p.pitch += a * 0.42;
      p.y += a * 4;
      p.upperLid += a * 0.1;
    },
    still: 0.3,
  },
  mindBlown: {
    beats: [
      [
        0,
        {
          eyeWidth: 25,
          eyeHeight: 40,
          browY: -3,
          browArch: 5,
          blinkGap: 99,
          gazeHold: 1,
          browsFree: 1,
          mouthOpen: 2,
          mouthWidth: 8,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.4;
      if (k < 0.9) {
        p.stretch = k * 0.1;
        p.roll += Math.sin(t * 50) * k * 2.4;
        p.eyeWidth += k * 5;
        p.eyeHeight += k * 5;
        p.browTilt = 0.3 * k;
      } else if (k < 1.9) {
        const q = k - 0.9;
        p.burst = Math.min(0.999, q / 0.95 + 0.01);
        p.eyeWidth = 34;
        p.eyeHeight = 47;
        p.y = -14 * (1 - q);
        p.stretch = 0.2 * (1 - q);
        p.browY = k < 1.45 ? -66 : -10;
        p.browArch = 10;
        p.browLength = 14;
        p.browTilt = 0.2;
        p.mouthOpen = 12;
        p.mouthWidth = 10;
      } else {
        p.eyeWidth = 21;
        p.eyeHeight = 35;
        p.upperLid = 0.16;
        p.browY = 1;
        p.browArch = 2;
        p.gazeX = Math.sin(k * 2.6) * 0.5;
        p.gazeY = -0.2;
        p.roll += Math.sin(k * 3) * 6;
      }
    },
    still: 1.25,
  },
  calculating: {
    beats: [
      [
        0,
        {
          eyeHeight: 35,
          upperLid: 0.08,
          lowerLid: 0.08,
          browY: 2,
          browArch: -1.5,
          browTilt: -0.2,
          browWeight: 3.1,
          rightBrowY: -7,
          rightBrowArch: 8,
          rightBrowLength: 2,
          symbols: 1,
          gazeHold: 1,
          smile: -1,
          mouthWidth: 10,
          mouthSkew: 3,
        },
      ],
    ],
    live: (t, p) => {
      const g = [
        [-0.8, -0.5],
        [0.1, -0.8],
        [0.8, -0.3],
        [0.4, 0.3],
        [-0.5, 0.1],
        [0.7, -0.8],
      ][Math.floor(t / 0.55) % 6];
      p.gazeX = g[0];
      p.gazeY = g[1];
      if (Math.floor(t / 1.65) % 2) {
        p.browArch = 5;
        p.rightBrowArch = -7;
        p.rightBrowY = 5;
      }
    },
    still: 0.8,
  },
  inTears: {
    beats: [
      [0, { upperLid: 0.4, stretch: 0.08 }],
      [
        0.14,
        {
          eyeWidth: 31,
          eyeHeight: 27,
          lowerLid: 0.36,
          lowerLidArc: 0.52,
          browY: -7,
          browTilt: 0.4,
          browArch: 8,
          browLength: 14,
          browWeight: 3,
          smile: 13,
          mouthOpen: 15,
          mouthWidth: 32,
          blush: 1.2,
          pitch: -0.2,
          tears: 1,
          blinkGap: 99,
        },
      ],
    ],
    live: (t, p) => {
      p.y -= Math.abs(Math.sin(t * 12)) * 8;
      p.stretch += Math.sin(t * 24) * 0.05;
      p.roll += Math.sin(t * 3.1) * 10;
    },
    still: 0.45,
  },
  frozen: {
    beats: [
      [
        0,
        {
          eyeHeight: 38,
          gazeHold: 1,
          gazeX: 0.35,
          gazeY: -0.2,
          blinkGap: 99,
          breath: 0,
          roll: 5,
          browY: -5,
          rightBrowY: 7,
          browArch: 4,
          rightBrowArch: -4,
          smile: 1,
          mouthOpen: 4,
          mouthWidth: 10,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 5.2;
      p.rightUpperLid = 0.5;
      if (k % 1.5 > 1.28 && k < 4.2) {
        const j = Math.floor(t * 22) % 2 ? 1 : -1;
        p.yaw += j * 0.12;
        p.roll += j * 3;
        p.rightBrowY += j * 4;
      }
      if (k > 4.2) {
        p.rightUpperLid = 0;
        p.rightBrowY = 0;
        p.rightBrowArch = 0;
        p.mouthOpen = 0;
        p.gazeX = 0;
        p.gazeY = 0;
        p.roll = 0;
        p.browY = k < 4.5 ? 3 : -7;
        p.upperLid = k < 4.5 ? 1 : 0;
        p.stretch = k < 4.5 ? -0.08 : 0.06;
      }
    },
    still: 1,
  },
  lookingAway: {
    beats: [
      [
        0,
        {
          upperLid: 1,
          eyeHeight: 26,
          eyeWidth: 22,
          browY: -3,
          browArch: 5,
          browLength: 12,
          yaw: 0.24,
          pitch: -0.16,
          roll: 8,
          gazeX: 0.45,
          gazeY: -0.4,
          gazeHold: 1,
          blinkGap: 99,
          smile: 2,
          mouthWidth: 10,
        },
      ],
    ],
    live: (t, p) => {
      p.roll += Math.sin(t * 1.7) * 2;
      p.browY -= Math.abs(Math.sin(t * 1.7)) * 2;
    },
  },
  peeking: {
    beats: [
      [
        0,
        {
          upperLid: 0.16,
          rightUpperLid: 0.84,
          lowerLid: 0.12,
          rightLowerLid: -0.12,
          browY: -5,
          rightBrowY: 9,
          browArch: 6,
          rightBrowArch: -6,
          browLength: 12,
          yaw: 0.26,
          pitch: -0.04,
          roll: 6,
          gazeX: -0.9,
          gazeY: 0.95,
          gazeHold: 1,
          blinkGap: 2,
          smile: 4,
          mouthSkew: -3,
          mouthWidth: 12,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 3.2;
      if (k > 2.1 && k < 2.9) {
        p.upperLid = 1;
        p.rightUpperLid = 0;
        p.yaw = 0.34;
        p.pitch = -0.2;
      }
    },
  },
} satisfies Record<string, Mood>;
