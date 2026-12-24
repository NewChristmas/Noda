import { UNSTABLE_ToastQueue as ToastQueue } from 'react-aria-components';
import { toMs } from '../../utils/toMs';

/** How long a closed toast stays on the page: the exit transition and two frames for the browser to start it. */
const exitTime = () => {
  const token = getComputedStyle(document.documentElement).getPropertyValue('--duration-medium');
  return (toMs(token) || 200) + 32;
};

/**
 * The app's queue as the region sees it. A closed toast leaves the app's queue at once and stays in this one, marked
 * as leaving, until it has faded out.
 */
export class LeavingQueue<T> extends ToastQueue<T> {
  private listeners = new Set<() => void>();
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private disconnect = () => {};

  constructor(private source: ToastQueue<T>) {
    super();
    this.visibleToasts = source.visibleToasts;
  }

  isLeaving(key: string) {
    return this.timers.has(key);
  }

  override subscribe(listener: () => void) {
    if (this.listeners.size === 0) {
      this.visibleToasts = this.source.visibleToasts;
      this.disconnect = this.source.subscribe(() => this.follow());
    }
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size > 0) return;
      this.disconnect();
      for (const timer of this.timers.values()) clearTimeout(timer);
      this.timers.clear();
    };
  }

  override add(...args: Parameters<ToastQueue<T>['add']>) {
    return this.source.add(...args);
  }
  override close(key: string) {
    this.source.close(key);
  }
  override clear() {
    this.source.clear();
  }
  override pauseAll() {
    this.source.pauseAll();
  }
  override resumeAll() {
    this.source.resumeAll();
  }

  private follow() {
    const before = this.visibleToasts;
    const next = [...this.source.visibleToasts];
    // Newer toasts can push one out, and it comes back when they close, even halfway through its exit.
    for (const { key } of next) {
      clearTimeout(this.timers.get(key));
      this.timers.delete(key);
    }
    before.forEach((toast, i) => {
      if (next.includes(toast)) return;
      // The closed toast keeps its place: after the same neighbour, or before the older ones when it was the newest.
      const place = i > 0 ? next.indexOf(before[i - 1]) + 1 : next.findIndex((t) => before.includes(t));
      next.splice(place < 0 ? next.length : place, 0, toast);
      if (this.timers.has(toast.key)) return;
      this.timers.set(
        toast.key,
        setTimeout(() => {
          this.timers.delete(toast.key);
          this.show(this.visibleToasts.filter((t) => t !== toast));
        }, exitTime()),
      );
    });
    this.show(next);
  }

  private show(toasts: typeof this.visibleToasts) {
    this.visibleToasts = toasts;
    for (const listener of this.listeners) listener();
  }
}
