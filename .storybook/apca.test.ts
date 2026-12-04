import { describe, expect, it } from 'vitest';
import { apcaLc } from './apca';

// Reference values from the APCA-W3 0.0.98G calculator.
describe('apcaLc', () => {
  it('dark text on light', () => {
    expect(apcaLc([0x88, 0x88, 0x88], [255, 255, 255])).toBeCloseTo(63.1, 1);
    expect(apcaLc([0, 0, 0], [255, 255, 255])).toBeCloseTo(106.0, 0);
  });
  it('light text on dark', () => {
    expect(apcaLc([255, 255, 255], [0x88, 0x88, 0x88])).toBeCloseTo(-68.5, 1);
    expect(apcaLc([255, 255, 255], [0, 0, 0])).toBeCloseTo(-107.9, 0);
  });
  it('identical colors', () => {
    expect(apcaLc([10, 20, 30], [10, 20, 30])).toBe(0);
  });
});
