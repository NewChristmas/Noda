interface AxisTextsProps {
  /** Places are shares of the axis, from 0 to 1. */
  lines: { at: number; text: string }[];
  nowAt?: number;
  nowText: string;
  /** Widths as shares of the axis: of a text, and of half the badge. */
  room: number;
  badge: number;
  /** Where the axis is cut. */
  end: number;
}

/** Times over the lines of the axis, and the badge of the current moment. A text that the badge or the edge would cover is left out. */
export function AxisTexts({ lines, nowAt, nowText, room, badge, end }: AxisTextsProps) {
  // The room has a gap in it: the text itself takes about two thirds.
  const isFree = (at: number) =>
    at + room * 0.75 <= end && (nowAt === undefined || Math.abs(nowAt - at - room / 3) >= room / 3 + badge);
  return (
    <>
      {lines.map(
        ({ at, text }) =>
          isFree(at) && (
            <span key={at} className="absolute whitespace-nowrap" style={{ insetInlineStart: `${at * 100}%` }}>
              {text}
            </span>
          ),
      )}
      {nowAt !== undefined && (
        <span
          className="absolute -inset-y-2 flex -translate-x-1/2 items-center rounded-(--shape-agenda-current-time-badge) bg-accent px-6 whitespace-nowrap text-on-color"
          style={{ insetInlineStart: `${nowAt * 100}%` }}
        >
          {nowText}
        </span>
      )}
    </>
  );
}
