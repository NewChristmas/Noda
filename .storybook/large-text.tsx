import { useLayoutEffect, type ReactNode } from 'react';
import { expect, waitFor } from 'storybook/test';
import { overflowing } from './edge';

const steps = ['h1', 'h2', 'h3', 'h4', 'h5', 'p1', 'p2', 'p3', 'c1', 'c2', 'c3', 'c4'];

/**
 * Text at 200 %, the way a phone or Firefox enlarges it: only the letters and their lines grow, boxes and gaps stay. The
 * column is as wide as an ordinary phone's content.
 */
export function LargeText({ children, width = 358 }: { children: ReactNode; width?: number }) {
  // On the root, not on the column, so popovers and dialogs get it too.
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    const names = steps.flatMap((step) => [`--text-${step}`, `--text-${step}--line-height`]);
    const values = names.map((name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)));
    for (const [i, name] of names.entries()) style.setProperty(name, `${values[i]! * 2}px`);
    return () => {
      for (const name of names) style.removeProperty(name);
    };
  }, []);
  return (
    <div data-large-text className="flex flex-col gap-24" style={{ width }}>
      {children}
    </div>
  );
}

const hasPaint = (style: CSSStyleDeclaration) =>
  style.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(style.borderBottomWidth) > 0;

// Descenders of a line that touches the edge.
const TOLERANCE = 2;

/** React Aria hides its texts for screen readers with a style, not with a class. */
const isForReaders = (el: Element) => !!el.closest('[style*="clip-path: inset(50%)"]');

/** Texts whose letters go above or below the box they stand in: a button, a field, a row, a container that clips. */
function cutText(frame: Element) {
  const range = document.createRange();
  const cut: string[] = [];
  const walker = document.createTreeWalker(frame, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement!;
    if (!node.textContent?.trim() || el.closest('.sr-only, svg, select') || isForReaders(el)) continue;
    range.selectNodeContents(node);
    const text = range.getBoundingClientRect();
    if (text.width < 2) continue;
    const { fontSize, lineHeight } = getComputedStyle(el);
    // The line is taller than its letters: only the letters have to be inside.
    const spare = Math.max(0, parseFloat(lineHeight) - parseFloat(fontSize)) / 2;
    for (let box: Element | null = el; box && box !== frame; box = box.parentElement) {
      const style = getComputedStyle(box);
      if (/auto|scroll/.test(style.overflowY)) break;
      if (!hasPaint(style) && style.overflowY === 'visible') continue;
      const { top, bottom } = box.getBoundingClientRect();
      if (text.top + spare < top - TOLERANCE || text.bottom - spare > bottom + TOLERANCE) {
        cut.push(node.textContent.trim().slice(0, 40));
        break;
      }
    }
  }
  return cut;
}

/** `play` of the stories with large text: no text is cut, nothing sticks out sideways. */
export async function isReadable({ canvasElement }: { canvasElement: HTMLElement }) {
  const frame = canvasElement.querySelector('[data-large-text]');
  if (!frame) throw new Error('Wrap the example in <LargeText>.');
  await waitFor(() => {
    expect(cutText(frame), 'Text is cut').toEqual([]);
    expect(
      overflowing(frame).map((el) => el.textContent?.slice(0, 40)),
      'Sticks out of the frame',
    ).toEqual([]);
  });
}
