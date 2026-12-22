import { createContext, useContext, useRef, useState, type HTMLAttributes } from 'react';
import { useMessages } from '../LocaleProvider/useMessages';
import type { MenuProps } from '../Menu/Menu';
import { Menu as BaseMenu, MenuPopover } from '../Menu/Menu';

type Point = { x: number; y: number } | null;
const Ctx = createContext<{
  point: Point;
  setPoint: (p: Point) => void;
  anchor: React.RefObject<HTMLDivElement | null>;
} | null>(null);
const useCtx = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('ContextMenu.Trigger and ContextMenu.Menu must be inside <ContextMenu>');
  return c;
};

/** `defaultPoint` opens the menu on render (viewport coordinates), for docs and tests. */
function ContextMenuRoot({ children, defaultPoint = null }: { children: React.ReactNode; defaultPoint?: Point }) {
  const [point, setPoint] = useState<Point>(defaultPoint);
  const anchor = useRef<HTMLDivElement>(null);
  return <Ctx.Provider value={{ point, setPoint, anchor }}>{children}</Ctx.Provider>;
}

const LONG_PRESS_MS = 500;

/** The trigger area: right click, long press (touch), Shift+F10 or the context-menu key (focus it first; it is focusable by default). */
function Trigger({ className, tabIndex = 0, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { setPoint } = useCtx();
  const timer = useRef<number>(undefined);
  const cancel = () => window.clearTimeout(timer.current);
  return (
    <div
      tabIndex={tabIndex}
      {...props}
      onContextMenu={(e) => {
        e.preventDefault();
        setPoint({ x: e.clientX, y: e.clientY });
        props.onContextMenu?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          setPoint({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
        }
        props.onKeyDown?.(e);
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') {
          const { clientX: x, clientY: y } = e;
          timer.current = window.setTimeout(() => setPoint({ x, y }), LONG_PRESS_MS);
        }
        props.onPointerDown?.(e);
      }}
      onPointerUp={cancel}
      onPointerMove={cancel}
      onPointerCancel={cancel}
      className={`rounded-(--shape-context-menu-trigger-area) outline-none focus-visible:focus-ring ${className ?? ''}`}
    />
  );
}

/** The menu, opened at the pointer. Same props as `Menu`; put `MenuItem`, `MenuSection`, `MenuSeparator` and `MenuSubmenu` inside. */
function Menu<T extends object>(props: MenuProps<T>) {
  const t = useMessages();
  const { point, setPoint, anchor } = useCtx();
  return (
    <>
      <div
        ref={anchor}
        aria-hidden
        className="pointer-events-none fixed size-1"
        style={{ left: point?.x, top: point?.y }}
      />
      <MenuPopover
        aria-label={props['aria-label'] ?? t('contextMenu.label')}
        triggerRef={anchor}
        isOpen={!!point}
        onOpenChange={(o) => !o && setPoint(null)}
        placement="bottom start"
        offset={0}
      >
        <BaseMenu autoFocus="first" onClose={() => setPoint(null)} {...props} />
      </MenuPopover>
    </>
  );
}

/** `<ContextMenu><ContextMenu.Trigger>…</ContextMenu.Trigger><ContextMenu.Menu>…</ContextMenu.Menu></ContextMenu>`. Submenus: `MenuSubmenu`. */
export const ContextMenu = Object.assign(ContextMenuRoot, { Trigger, Menu });
