import { clamp } from './pose';
import type { Point } from './face';

/** Direction from the middle of the companion to a point on the screen, each part −1 to 1. */
export function toward(svg: Element, clientX: number, clientY: number): { look: Point; distance: number } {
  const box = svg.getBoundingClientRect();
  const x = ((clientX - box.left) / (box.width || 1)) * 2 - 1;
  const y = ((clientY - box.top) / (box.height || 1)) * 2 - 1;
  const distance = Math.hypot(x, y);
  const k = Math.min(1, distance / 1.3) / (distance || 1);
  return { look: [x * k, y * k], distance };
}

let ruler: CanvasRenderingContext2D | null | undefined;

/** Where to look at an element: a text field is looked at where the caret is, anything else in the middle. */
export function spotOf(watched: Element): Point {
  // A wrapper of a field counts as the field.
  const element = watched.matches('input') ? watched : (watched.querySelector('input') ?? watched);
  const box = element.getBoundingClientRect();
  const middle = box.top + box.height / 2;
  if (!(element instanceof HTMLInputElement) || element.type === 'password') return [box.left + box.width / 2, middle];
  ruler ??= document.createElement('canvas').getContext('2d');
  if (!ruler) return [box.left, middle];
  const style = getComputedStyle(element);
  ruler.font = style.font;
  // Fields such as email do not tell where the caret is: it is taken to be at the end.
  const text = element.value.slice(0, element.selectionEnd ?? element.value.length);
  const start = Number.parseFloat(style.paddingLeft) || 0;
  const along = ruler.measureText(text).width - element.scrollLeft;
  return [box.left + start + clamp(along, 0, Math.max(0, box.width - start * 2)), middle];
}
