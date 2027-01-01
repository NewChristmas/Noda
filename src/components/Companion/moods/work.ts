import { hump, type Mood } from '../pose';

export const work = {
  thinking: {
    beats: [
      [0, { upperLid: 0.15 }],
      [
        0.18,
        {
          eyeHeight: 33,
          rightUpperLid: 0.2,
          browY: -2,
          browTilt: -0.12,
          rightBrowY: -4,
          roll: 5,
          mouthWidth: 10,
          smile: -1,
          mouthSkew: 5,
          gazeX: 0.8,
          gazeY: -0.8,
          gazeHold: 1,
          blinkGap: 1.5,
          browArch: 0.5,
          rightBrowArch: 6,
          browWeight: 2.8,
          browPinch: 1,
          rightBrowLength: 2,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 6;
      if (k > 2.4 && k < 4.1) {
        p.gazeX = -0.7;
        p.gazeY = -0.9;
        p.roll = -3;
      } else if (k >= 4.1 && k < 4.9) {
        p.gazeX = 0.1;
        p.gazeY = 0.5;
      }
      p.mouthSkew += Math.sin(t * 2) * 0.8;
    },
  },
  writing: {
    beats: [
      [
        0,
        {
          eyeHeight: 30,
          upperLid: 0.16,
          browY: 2,
          browArch: 0.5,
          smile: 1,
          mouthWidth: 10,
          pitch: 0.26,
          gazeY: 0.7,
          gazeHold: 1,
          y: 3,
          browLength: 10,
          browWeight: 2.4,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 7;
      if (k > 5.6 && k < 6.6) {
        p.gazeX = 0;
        p.gazeY = -0.1;
        p.pitch = 0.02;
        p.upperLid = 0;
        p.browY = -3;
      } else {
        p.gazeX = -0.6 + 1.2 * ((t * 0.75) % 1);
        p.roll += p.gazeX * 3;
        p.stretch += Math.sin(t * 19) * 0.006;
      }
    },
  },
  focused: {
    beats: [
      [0, { upperLid: 0.3 }],
      [
        0.2,
        {
          eyeWidth: 20,
          eyeHeight: 32,
          upperLid: 0.2,
          lidTilt: -0.22,
          lowerLid: 0.12,
          browY: 4,
          browTilt: -0.38,
          browArch: -2,
          smile: -1,
          mouthWidth: 11,
          pitch: 0.1,
          stretch: -0.03,
          gazeX: 0,
          gazeY: 0.15,
          gazeHold: 1,
          blinkGap: 2.6,
          breath: 0.7,
          browWeight: 3.8,
          browPinch: 4,
          browLength: 12,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 5;
      p.lowerLid += hump(k, 2, 3.4) * 0.1;
      p.pitch += hump(k, 2, 3.4) * 0.07;
    },
  },
  doubtful: {
    beats: [
      [0, { upperLid: 0.3 }],
      [
        0.18,
        {
          eyeHeight: 34,
          upperLid: 0.34,
          lowerLid: 0.14,
          rightUpperLid: -0.2,
          browY: 1,
          browTilt: -0.16,
          rightBrowY: -10,
          smile: -1,
          mouthWidth: 15,
          mouthSkew: 6,
          roll: -7,
          yaw: 0.18,
          gazeHold: 0.85,
          browArch: -1.5,
          rightBrowArch: 11,
          rightBrowLength: 3,
          browPeak: 0.5,
          browWeight: 3.1,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.4;
      if (k > 2 && k < 3) {
        p.gazeX = -0.9;
        p.gazeY = 0.1;
        p.gazeHold = 1;
        p.rightBrowY = -4;
      }
      p.mouthSkew += hump(k, 3.1, 3.6) * -7;
    },
  },
  confused: {
    beats: [
      [0, { upperLid: 0.5 }],
      [
        0.18,
        {
          eyeWidth: 21,
          eyeHeight: 39,
          rightUpperLid: 0.24,
          browTilt: 0.18,
          browY: -3,
          rightBrowY: -8,
          smile: -2,
          mouthWidth: 12,
          mouthSkew: -3,
          roll: 11,
          gazeHold: 0.6,
          browArch: 0,
          rightBrowArch: 5,
          rightBrowTilt: 0.55,
          browWeight: 2.6,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 4.8;
      if (k > 2.4) {
        p.roll = -9;
        p.rightBrowY = 5;
        p.rightUpperLid = 0;
        p.upperLid = 0.16;
      }
      p.upperLid += (hump(k, 1.5, 1.68) + hump(k, 1.78, 1.96)) * 0.9;
      if (k > 3.4 && k < 4.3) {
        p.gazeHold = 1;
        p.gazeX = 0.6;
        p.gazeY = -0.6;
      }
    },
  },
  relieved: {
    beats: [
      [0, { eyeHeight: 42, browY: -6, browTilt: 0.4, stretch: 0.13, y: -7, pitch: -0.12, blinkGap: 9 }],
      [
        0.75,
        {
          eyeWidth: 25,
          eyeHeight: 26,
          upperLid: 1,
          browY: 2,
          browTilt: 0.25,
          browArch: 5,
          stretch: -0.14,
          y: 9,
          mouthOpen: 5,
          mouthWidth: 10,
          pitch: 0.14,
          blinkGap: 9,
          browLength: 12,
          browWeight: 2.2,
        },
      ],
      [
        1.9,
        {
          eyeWidth: 22,
          eyeHeight: 34,
          lowerLid: 0.24,
          lowerLidArc: 0.12,
          browY: -2,
          browTilt: 0.18,
          smile: 6,
          mouthWidth: 18,
          stretch: -0.05,
          y: 4,
          roll: 4,
          blush: 0.35,
          gazeHold: 0.5,
          breath: 0.7,
          browArch: 5,
          browLength: 12,
          browWeight: 2.2,
        },
      ],
    ],
  },
  proud: {
    beats: [
      [0, { stretch: -0.08, y: 4 }],
      [
        0.2,
        {
          eyeWidth: 26,
          eyeHeight: 25,
          lowerLid: 0.3,
          lowerLidArc: 0.42,
          browY: -6,
          smile: 7,
          mouthWidth: 20,
          mouthSkew: 3,
          pitch: -0.32,
          stretch: 0.09,
          y: -5,
          blush: 0.45,
          gazeHold: 1,
          gazeX: -0.3,
          roll: -4,
          browArch: 6.5,
          browLength: 13,
          browPeak: 0.35,
        },
      ],
    ],
    live: (t, p) => {
      if (t % 4.5 > 2.9 && t % 4.5 < 3.9) {
        p.rightLowerLid = -0.62;
        p.rightUpperLid = 0.22;
        p.gazeX = 0.5;
        p.roll = 2;
        p.rightBrowY = -3;
      }
    },
  },
  tired: {
    beats: [
      [
        0,
        {
          upperLid: 0.4,
          browY: -2,
          smile: 0,
          mouthWidth: 12,
          y: 5,
          stretch: -0.05,
          breath: 0.6,
          gazeHold: 1,
          blinkGap: 9,
          browArch: 0.5,
          browTilt: 0.22,
          browWeight: 2.1,
          browLength: 12,
        },
      ],
    ],
    live: (t, p) => {
      const k = t % 5.2;
      if (k < 3.9) {
        const a = (k / 3.9) ** 1.6;
        p.upperLid += a * 0.55;
        p.pitch += a * 0.55;
        p.y += a * 5;
        p.roll += a * 7;
      } else if (k < 4.5) {
        p.upperLid = 0;
        p.eyeHeight = 42;
        p.browY = -8;
        p.pitch = -0.1;
        p.y = -5;
        p.stretch = 0.05;
      } else {
        p.upperLid = 0.3;
        p.mouthOpen = hump(k, 4.5, 5.2) * 6;
      }
    },
  },
} satisfies Record<string, Mood>;
