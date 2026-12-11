/**
 * Full-width ECG trace. Pure SVG, no JavaScript.
 * The draw-in effect is a CSS animation on stroke-dashoffset (see globals.css),
 * disabled for users who prefer reduced motion.
 *
 * If you change BEAT, BEATS or HEIGHT, re-check the dash length formula in
 * globals.css (.ecg__line): it approximates the on-screen length of this line.
 */

const HEIGHT = 110;
const BEAT_WIDTH = 200;
const BEATS = 6;
const BASELINE = 62;

// One heartbeat in a 200 x 110 box: flat line, P wave, QRS spike, T wave.
const BEAT: ReadonlyArray<readonly [number, number]> = [
  [0, BASELINE],
  [36, BASELINE],
  [44, 56],
  [52, 53],
  [60, 56],
  [66, BASELINE],
  [80, BASELINE],
  [86, 70],
  [94, 10],
  [102, 100],
  [110, BASELINE],
  [124, BASELINE],
  [134, 55],
  [146, 48],
  [158, 55],
  [168, BASELINE],
  [200, BASELINE],
];

function buildPoints(): string {
  const points: string[] = [];
  for (let beat = 0; beat < BEATS; beat++) {
    const offset = beat * BEAT_WIDTH;
    BEAT.forEach(([x, y], index) => {
      // Skip the first point of every beat after the first: it repeats the previous last point.
      if (beat > 0 && index === 0) return;
      points.push(`${x + offset},${y}`);
    });
  }
  return points.join(" ");
}

const POINTS = buildPoints();

export default function EcgLine() {
  return (
    <div className="ecg">
      <svg
        className="ecg__svg"
        viewBox={`0 0 ${BEAT_WIDTH * BEATS} ${HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-label="ECG trace showing a steady heartbeat"
      >
        <polyline
          className="ecg__line"
          points={POINTS}
          fill="none"
          stroke="#FF3B4E"
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
