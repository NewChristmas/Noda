/** One value per bar: the loudest of the peaks a bar covers, or a point between two of them when there are more bars than peaks. */
export function fitPeaks(peaks: readonly number[], bars: number) {
  const level = (i: number) => Math.min(Math.max(peaks[i] || 0, 0), 1);
  return Array.from({ length: bars }, (_, bar) => {
    if (!peaks.length) return 0;
    if (bars >= peaks.length) {
      const at = bars > 1 ? (bar * (peaks.length - 1)) / (bars - 1) : 0;
      const before = Math.floor(at);
      return level(before) + (level(Math.min(before + 1, peaks.length - 1)) - level(before)) * (at - before);
    }
    const from = Math.floor((bar * peaks.length) / bars);
    const to = Math.floor(((bar + 1) * peaks.length) / bars);
    let loudest = 0;
    for (let i = from; i < to; i++) loudest = Math.max(loudest, level(i));
    return loudest;
  });
}

/** The loudest sample of each of the `points` equal parts, where 1 is the loudest of the whole sound. */
export function peaksOf(samples: Float32Array, points: number) {
  const peaks = Array.from({ length: points }, (_, point) => {
    const to = Math.floor(((point + 1) * samples.length) / points);
    let peak = 0;
    for (let i = Math.floor((point * samples.length) / points); i < to; i++)
      peak = Math.max(peak, Math.abs(samples[i]));
    return peak;
  });
  const loudest = Math.max(...peaks);
  return peaks.map((peak) => (loudest ? Math.round((peak / loudest) * 100) / 100 : 0));
}

// The lowest rate every browser decodes to: enough for the outline of a sound, and an hour of it stays small.
const SAMPLE_RATE = 8000;

/**
 * Measures a sound for the `waveform` of Audio Player, for example a voice message that was just recorded. Runs in the
 * browser and reads the whole file, so for long files measure once and keep the numbers next to the file.
 */
export async function getWaveform(file: Blob | ArrayBuffer, points = 100) {
  // Decoding takes the buffer away from its owner, so it gets a copy.
  const data = file instanceof Blob ? await file.arrayBuffer() : file.slice(0);
  const sound = await new OfflineAudioContext(1, 1, SAMPLE_RATE).decodeAudioData(data);
  return peaksOf(sound.getChannelData(0), points);
}
