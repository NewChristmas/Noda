import { hump, type Mood } from '../pose';

export const joy = {
  happy: {
    beats: [
      [0, { upperLid: 0.3, y: 7, stretch: -0.12 }],
      [
        0.15,
        {
          eyeWidth: 28,
          eyeHeight: 28,
          lowerLid: 0.3,
          lowerLidArc: 0.42,
          y: -20,
          stretch: 0.12,
          smile: 11,
          mouthOpen: 8,
          mouthWidth: 28,
          browY: -7,
          blush: 0.8,
          browArch: 7.5,
          browLength: 13,
        },
      ],
      [
        0.48,
        {
          eyeWidth: 28,
          eyeHeight: 28,
          lowerLid: 0.3,
          lowerLidArc: 0.42,
          y: 2,
          stretch: -0.05,
          smile: 11,
          mouthOpen: 6,
          mouthWidth: 27,
          browY: -5,
          blush: 0.8,
          browArch: 7.5,
          browLength: 13,
        },
      ],
      [
        1.5,
        {
          eyeWidth: 25,
          eyeHeight: 31,
          lowerLid: 0.34,
          lowerLidArc: 0.28,
          smile: 9,
          mouthOpen: 0,
          mouthWidth: 24,
          blush: 0.7,
          roll: 3,
          browArch: 7.5,
          browLength: 13,
        },
      ],
    ],
    live: (t, p) => {
      p.roll += t > 1.5 ? Math.sin(t * 1.9) * 3 : 0;
      p.y += t > 1.5 ? -Math.abs(Math.sin(t * 1.9)) * 2 : 0;
    },
    still: 0.3,
  },
  laughing: {
    beats: [
      [0, { upperLid: 0.4, stretch: 0.06 }],
      [
        0.14,
        {
          eyeWidth: 30,
          eyeHeight: 27,
          lowerLid: 0.36,
          lowerLidArc: 0.5,
          smile: 12,
          mouthOpen: 13,
          mouthWidth: 30,
          browY: -8,
          browTilt: 0.1,
          blush: 1,
          pitch: -0.16,
          roll: -5,
          browArch: 8.5,
          browLength: 13,
          browWeight: 2.8,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.2;
      if (k < 2.7) {
        const a = Math.exp(-k * 0.35);
        p.y -= Math.abs(Math.sin(k * 13)) * 8 * a;
        p.stretch += Math.sin(k * 26) * 0.045 * a;
        p.roll += Math.sin(k * 4) * 4;
      } else {
        p.lowerLid = 0.3;
        p.lowerLidArc = 0.2;
        p.mouthOpen = 3;
        p.pitch = 0.1;
        p.stretch += hump(k, 2.8, 3.9) * 0.07;
      }
    },
  },
  excited: {
    beats: [
      [0, { upperLid: 0.3, stretch: -0.13, y: 7 }],
      [
        0.13,
        {
          eyeWidth: 29,
          eyeHeight: 43,
          lowerLid: 0.12,
          lowerLidArc: 0.1,
          browY: -9,
          browArch: 9.5,
          smile: 12,
          mouthOpen: 11,
          mouthWidth: 26,
          blush: 0.9,
          gazeHold: 0.85,
          blinkGap: 2,
          browLength: 14,
          browWeight: 2.9,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 3.6;
      if (k < 2.4) {
        const q = Math.abs(Math.sin(k * (5 + k)));
        p.y -= q * 19;
        p.stretch += q * 0.13 - 0.07;
        p.roll += Math.sin(k * (5 + k)) * 5;
      } else {
        p.stretch += Math.sin(t * 34) * 0.016;
        p.y -= 2;
      }
    },
    still: 0.25,
  },
  tender: {
    beats: [
      [0, { upperLid: 0.1 }],
      [
        0.25,
        {
          eyeWidth: 24,
          eyeHeight: 41,
          lowerLid: 0.16,
          lowerLidArc: 0.08,
          browY: -4,
          browTilt: 0.4,
          smile: 6,
          mouthWidth: 16,
          blush: 1,
          roll: 8,
          y: 3,
          stretch: -0.03,
          gazeHold: 0.9,
          blinkGap: 3,
          browArch: 5,
          browLength: 12,
          browPeak: -0.2,
        },
      ],
    ],
    live: (t, p) => {
      const k = hump(t % 4.6, 2, 3.5);
      p.upperLid += k * 0.75;
      p.lowerLid += k * 0.2;
      p.roll += Math.sin(t * 0.9) * 2;
    },
  },
  hopeful: {
    beats: [
      [0, { upperLid: 0.2, y: 4 }],
      [
        0.25,
        {
          eyeWidth: 27,
          eyeHeight: 44,
          lowerLid: 0.1,
          browY: -6,
          browTilt: 0.85,
          browArch: 5,
          smile: 2,
          mouthWidth: 9,
          pitch: 0.16,
          stretch: -0.03,
          y: 4,
          roll: 5,
          blush: 0.5,
          gazeX: 0,
          gazeY: -0.5,
          gazeHold: 0.8,
          blinkGap: 1.8,
          browPeak: -0.5,
          browLength: 12,
        },
      ],
    ],
    live: (t, p) => {
      const k = hump(t % 4, 1.8, 3.1);
      p.y -= k * 9;
      p.stretch += k * 0.08;
      p.browY -= k * 3;
    },
  },
  dreamy: {
    beats: [
      [0, { upperLid: 0.2 }],
      [
        0.4,
        {
          eyeWidth: 22,
          eyeHeight: 35,
          upperLid: 0.12,
          lowerLid: 0.16,
          lowerLidArc: 0.06,
          browY: -5,
          browTilt: 0.16,
          browArch: 5.5,
          smile: 5,
          mouthWidth: 15,
          pitch: -0.12,
          blush: 0.6,
          gazeX: 0.4,
          gazeY: -0.75,
          gazeHold: 1,
          blinkGap: 2.2,
          breath: 0.6,
          browLength: 12,
          browWeight: 2,
        },
      ],
    ],
    live: (t, p) => {
      p.gazeX = Math.sin(t * 0.55) * 0.6;
      p.roll += Math.sin(t * 0.8) * 6;
      p.y += Math.sin(t * 1.1) * 3;
    },
  },
  shy: {
    beats: [
      [0, { upperLid: 0.5 }],
      [
        0.16,
        {
          eyeHeight: 31,
          upperLid: 0.2,
          lowerLid: 0.1,
          browTilt: 0.35,
          browY: -1,
          smile: 5,
          mouthWidth: 11,
          mouthSkew: -2,
          blush: 1.5,
          yaw: -0.08,
          pitch: 0.18,
          roll: -7,
          stretch: -0.05,
          y: 3,
          gazeX: -0.8,
          gazeY: 0.6,
          gazeHold: 1,
          browArch: 3,
          browLength: 9,
          browWeight: 2.2,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4;
      if (k > 1.9 && k < 2.8) {
        p.gazeX = 0.45;
        p.gazeY = -0.25;
        p.upperLid = 0.05;
        p.yaw = 0;
        p.smile = 8;
      }
      p.roll += Math.sin(t * 1.7) * 1.5;
    },
  },
  surprised: {
    beats: [
      [0, { upperLid: 0.45, stretch: -0.13, y: 5 }],
      [
        0.11,
        {
          eyeWidth: 33,
          eyeHeight: 46,
          browY: -8,
          eyeY: 0,
          browArch: 11,
          mouthOpen: 11,
          mouthWidth: 9,
          smile: 2,
          y: -19,
          stretch: 0.15,
          pitch: -0.12,
          gazeHold: 0.9,
          blinkGap: 9,
          browLength: 11,
          browWeight: 2.2,
          browPeak: 0,
        },
      ],
      [
        0.5,
        {
          eyeWidth: 30,
          eyeHeight: 43,
          browY: -7,
          eyeY: -1,
          browArch: 11,
          mouthOpen: 8,
          mouthWidth: 9,
          smile: 2,
          y: 0,
          stretch: 0.03,
          gazeHold: 0.9,
          blinkGap: 9,
          browLength: 11,
          browWeight: 2.2,
          browPeak: 0,
        },
      ],
      [
        1.7,
        {
          eyeWidth: 24,
          eyeHeight: 42,
          browY: -6,
          rightBrowY: -3,
          mouthOpen: 3,
          mouthWidth: 9,
          smile: 1,
          roll: 4,
          y: 1,
          gazeHold: 0.8,
          browArch: 11,
          browLength: 11,
          browWeight: 2.2,
          browPeak: 0,
        },
      ],
    ],
    still: 0.3,
  },
} satisfies Record<string, Mood>;
