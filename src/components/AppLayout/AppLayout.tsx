import {
  cloneElement,
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';
import { List, Sidebar as SidebarIcon, SidebarSimple } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { CloseButton } from '../CloseButton/CloseButton';
import { Drawer } from '../Drawer/Drawer';
import { IconButton } from '../IconButton/IconButton';
import { Scroll } from '../Scroll/Scroll';
import { Separator } from '../Separator/Separator';
import type { SidebarProps } from '../Sidebar/Sidebar';
import { Tooltip } from '../Tooltip/Tooltip';
import { cx } from '../../utils/cx';

export type AppLayoutSidebarVariant = 'sidebar' | 'inset' | 'floating';
export type AppLayoutSidebarCollapsible = 'expanded' | 'icon' | 'offcanvas' | 'mobile';

export interface AppLayoutProps {
  /** Figma "Variant": flush sidebar, or a card sidebar and body on a `bg/secondary` shell (inset, floating with a shadow). */
  sidebarVariant?: AppLayoutSidebarVariant;
  /** Figma "State": `expanded`, the 72 px `icon` rail, `offcanvas` (hidden) or `mobile` (a drawer). Below 768 px the layout is always mobile. */
  sidebarCollapsible?: AppLayoutSidebarCollapsible;
  defaultSidebarCollapsible?: AppLayoutSidebarCollapsible;
  onSidebarCollapsibleChange?: (state: AppLayoutSidebarCollapsible) => void;
  /** What the toggle (and Cmd/Ctrl + B) collapses the sidebar to. */
  collapseTo?: 'icon' | 'offcanvas';
  /** A `Sidebar` element; the layout controls its `isCollapsed`. */
  sidebar?: ReactElement<SidebarProps>;
  /** Figma `navbar`: the header, usually `AppLayout.Header` (or a `Navbar`). */
  navbar?: ReactNode;
  /** Figma "Toolbar": a second row under the header. */
  toolbar?: ReactNode;
  /** Figma "Footer": a row pinned to the bottom of the body. */
  footer?: ReactNode;
  /**
   * A `TabBar` for phones: it floats over the bottom of the page, and the page, the footer, a `BottomActionBar` at the end
   * of the page and toasts leave room for it. Shown only while the layout is mobile.
   */
  bottomNav?: ReactNode;
  /** Figma "Aside": content of the right panel (320 px, a sheet below 1024 px). */
  aside?: ReactNode;
  asideTitle?: string;
  /** Figma "Aside" footer actions. */
  asideFooter?: ReactNode;
  /** Figma `asideOpen`. */
  asideOpen?: boolean;
  defaultAsideOpen?: boolean;
  onAsideOpenChange?: (isOpen: boolean) => void;
  /** Figma "Slot": page content. Scrolls inside the shell. */
  children?: ReactNode;
  className?: string;
}

interface Ctx {
  isMobile: boolean;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  hasAside: boolean;
  isAsideOpen: boolean;
  toggleAside: () => void;
  sidebarId: string;
}
/** Height of an element, kept up to date; 0 while it is not on the page. */
function useHeight<T extends HTMLElement>(isShown: boolean) {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!isShown || !el) return setHeight(0);
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isShown]);
  return [ref, height] as const;
}

const LayoutCtx = createContext<Ctx | null>(null);

const useQuery = (q: string) =>
  useSyncExternalStore(
    (cb) => {
      const m = matchMedia(q);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => matchMedia(q).matches,
    () => true,
  );

// Keyboard focus stops above the nav instead of under it.
const UNDER_NAV_SCROLL = '[&>:first-child]:scroll-pb-[calc(var(--bottom-nav-height)+16px)]';
// The page ends above the nav. A Bottom Action Bar at its end goes to the bottom of the screen, from edge to edge.
const UNDER_NAV_PAGE = cx(
  'min-h-full pb-[calc(16px+var(--bottom-nav-height))]! has-[>[data-bottom-action-bar]]:flex has-[>[data-bottom-action-bar]]:flex-col has-[>[data-bottom-action-bar]]:pb-0!',
  // The end side also crosses the 10 px that Scroll keeps for its bar.
  '[&>[data-bottom-action-bar]]:-ms-24 [&>[data-bottom-action-bar]]:-me-34 [&>[data-bottom-action-bar]]:mt-auto',
  'max-md:[&>[data-bottom-action-bar]]:-ms-16 max-md:[&>[data-bottom-action-bar]]:-me-26',
);

/** Figma App Layout: sidebar, header, toolbar, scrolling content, footer and an aside, with the landmarks wired. */
export function AppLayout({
  sidebarVariant = 'sidebar',
  sidebarCollapsible,
  defaultSidebarCollapsible = 'expanded',
  onSidebarCollapsibleChange,
  collapseTo = 'icon',
  sidebar,
  navbar,
  toolbar,
  footer,
  bottomNav,
  aside,
  asideTitle: asideTitleProp,
  asideFooter,
  asideOpen,
  defaultAsideOpen = false,
  onAsideOpenChange,
  children,
  className = '',
}: AppLayoutProps) {
  const t = useMessages();
  const asideTitle = asideTitleProp ?? t('common.details');
  const [innerState, setInnerState] = useState(defaultSidebarCollapsible);
  const [innerAside, setInnerAside] = useState(defaultAsideOpen);
  const [drawer, setDrawer] = useState(false);
  const wide = useQuery('(min-width: 768px)');
  const roomy = useQuery('(min-width: 1024px)');
  const id = useId();
  const state = sidebarCollapsible ?? innerState;
  const isMobile = state === 'mobile' || !wide;
  const isAsideOpen = asideOpen ?? innerAside;
  const hasBottomNav = !!bottomNav && isMobile;
  const [nav, navHeight] = useHeight<HTMLDivElement>(hasBottomNav);
  // The nav covers whatever is lowest: the footer, or the page when there is no footer.
  const pageUnderNav = hasBottomNav && !footer;

  const toggleSidebar = () => {
    if (isMobile) return setDrawer((o) => !o);
    const next = state === 'expanded' ? collapseTo : 'expanded';
    setInnerState(next);
    onSidebarCollapsibleChange?.(next);
  };
  const toggleAside = () => {
    setInnerAside(!isAsideOpen);
    onAsideOpenChange?.(!isAsideOpen);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const card = sidebarVariant !== 'sidebar';
  const sidebarEl = sidebar && (
    <div
      id={`${id}-sidebar`}
      className={`flex h-full shrink-0 ${card ? `overflow-hidden rounded-(--shape-app-layout-sidebar) [&>nav]:border-r-0 ${sidebarVariant === 'floating' ? 'shadow-2' : 'border border-secondary'}` : ''}`}
    >
      {cloneElement(sidebar, { isCollapsed: state === 'icon', onCollapsedChange: toggleSidebar })}
    </div>
  );
  const asideBody = aside && (
    <>
      <div className="flex items-center justify-between gap-8 px-16 pt-16 pb-8">
        <h2 className="min-w-0 break-words text-p1 font-medium text-primary">{asideTitle}</h2>
        <CloseButton
          size="sm"
          aria-label={t('appLayout.closeAside', { title: asideTitle.toLowerCase() })}
          onPress={toggleAside}
        />
      </div>
      <Scroll aria-label={asideTitle} className="min-h-0 flex-1">
        <div className="px-16 pb-16">{aside}</div>
      </Scroll>
      {asideFooter && <div className="flex flex-col gap-8 p-16">{asideFooter}</div>}
    </>
  );

  return (
    <LayoutCtx.Provider
      value={{
        isMobile,
        isSidebarOpen: isMobile ? drawer : state === 'expanded',
        toggleSidebar,
        hasAside: !!aside,
        isAsideOpen,
        toggleAside,
        sidebarId: `${id}-sidebar`,
      }}
    >
      <div
        data-surface={card ? 'secondary' : undefined}
        className={`flex h-full min-h-0 w-full text-primary ${card ? 'gap-8 bg-secondary p-8' : 'bg-primary'} ${className}`}
      >
        <a
          href={`#${id}-main`}
          className="sr-only rounded-8 bg-primary px-12 py-8 text-p2 focus:not-sr-only focus:absolute focus:top-8 focus:left-8 focus:z-floating focus:focus-ring"
        >
          {t('appLayout.skipToContent')}
        </a>
        {!isMobile && state !== 'offcanvas' && sidebarEl}
        <div
          className={`flex min-w-0 flex-1 ${card ? 'overflow-hidden rounded-(--shape-app-layout-body) border border-secondary bg-primary' : ''}`}
        >
          <div
            className="relative flex min-w-0 flex-1 flex-col"
            style={hasBottomNav ? ({ '--bottom-nav-height': `${navHeight}px` } as CSSProperties) : undefined}
          >
            {navbar}
            {toolbar && (
              <div className="flex shrink-0 flex-wrap items-center gap-8 border-b border-secondary bg-primary px-24 py-8 max-md:px-16">
                {toolbar}
              </div>
            )}
            <main id={`${id}-main`} className="min-h-0 flex-1 rounded-(--shape-app-layout-content)">
              <Scroll aria-label={t('appLayout.content')} className={cx('h-full', pageUnderNav && UNDER_NAV_SCROLL)}>
                <div className={cx('p-24 max-md:p-16', pageUnderNav && UNDER_NAV_PAGE)}>{children}</div>
              </Scroll>
            </main>
            {footer && (
              <footer
                className={cx(
                  'shrink-0 break-words border-t border-secondary bg-primary px-24 py-12 text-c1 text-secondary max-md:px-16',
                  hasBottomNav && 'pb-(--bottom-nav-height)',
                )}
              >
                {footer}
              </footer>
            )}
            {hasBottomNav && (
              <div ref={nav} className="absolute inset-x-0 bottom-0 z-sticky">
                {bottomNav}
              </div>
            )}
          </div>
          {aside && isAsideOpen && roomy && (
            <aside
              aria-label={asideTitle}
              className="flex w-320 shrink-0 flex-col border-l border-secondary bg-primary"
            >
              {asideBody}
            </aside>
          )}
        </div>
      </div>
      {sidebar && isMobile && (
        <Drawer placement="left" size="sm" aria-label={t('appLayout.menu')} isOpen={drawer} onOpenChange={setDrawer}>
          <div className="min-h-0 flex-1 [&>nav]:w-full [&>nav]:border-r-0">
            {cloneElement(sidebar, { isCollapsed: false, onCollapsedChange: undefined })}
          </div>
        </Drawer>
      )}
      {aside && isAsideOpen && !roomy && (
        <Drawer placement="right" size="sm" aria-label={asideTitle} isOpen onOpenChange={(o) => !o && toggleAside()}>
          <div className="flex min-h-0 flex-1 flex-col">{asideBody}</div>
        </Drawer>
      )}
    </LayoutCtx.Provider>
  );
}

const useLayout = () => {
  const c = useContext(LayoutCtx);
  if (!c) throw new Error('AppLayout parts must be rendered inside <AppLayout>.');
  return c;
};

/** Figma "Header Viewport": the sidebar trigger (a menu button on mobile). Shows Cmd/Ctrl + B in its tooltip. */
export function AppLayoutMenuToggle() {
  const t = useMessages();
  const c = useLayout();
  return (
    <Tooltip content={t('appLayout.toggleSidebar')} shortcut="⌘B" placement="bottom">
      <span className="flex">
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={t(c.isMobile ? 'appLayout.openMenu' : 'appLayout.toggleSidebar')}
          aria-expanded={c.isSidebarOpen}
          aria-controls={c.sidebarId}
          icon={c.isMobile ? <List /> : <SidebarSimple />}
          onPress={c.toggleSidebar}
        />
      </span>
    </Tooltip>
  );
}

export interface AppLayoutHeaderProps {
  /** Breadcrumbs or the page title. */
  children?: ReactNode;
  /** Search, notifications, avatar. */
  actions?: ReactNode;
}

/** Figma App Layout Header: 56 px with the sidebar trigger, breadcrumbs, actions and the aside trigger. */
export function AppLayoutHeader({ children, actions }: AppLayoutHeaderProps) {
  const t = useMessages();
  const c = useLayout();
  return (
    <header className="flex h-56 shrink-0 items-center gap-8 border-b border-secondary bg-primary px-16">
      <AppLayoutMenuToggle />
      {!c.isMobile && <Separator orientation="vertical" isDecorative className="mx-4 h-16! self-center!" />}
      <div className="min-w-0 flex-1 truncate">{children}</div>
      {actions && <div className="flex items-center gap-8">{actions}</div>}
      {c.hasAside && !c.isMobile && (
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={t('appLayout.toggleDetails')}
          aria-expanded={c.isAsideOpen}
          icon={<SidebarIcon className="-scale-x-100" />}
          onPress={c.toggleAside}
        />
      )}
    </header>
  );
}

AppLayout.Header = AppLayoutHeader;
AppLayout.MenuToggle = AppLayoutMenuToggle;
