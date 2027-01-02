import { Children, isValidElement, memo, useMemo, useRef, type ComponentProps, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowSquareOut } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { Link } from '../Link/Link';
import { repairMarkdown } from './repairMarkdown';
import { cx } from '../../utils/cx';
import { useScrollStop } from '../../utils/useScrollStop';

export { repairMarkdown };

export interface MarkdownProps {
  /** Figma "Content": the markdown source. */
  children: string;
  /** Figma "Streaming": repairs unfinished markdown before render, shows the caret and sets `aria-busy`. */
  streaming?: boolean;
  className?: string;
}

const heading = (Tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6', style: string) =>
  function Heading(props: ComponentProps<'h1'>) {
    return <Tag {...props} className={`font-heading text-primary ${style}`} />;
  };

const isExternal = (href?: string) => /^https?:\/\//.test(href ?? '');

function TaskBox({ checked }: { checked?: boolean }) {
  const t = useMessages();
  return (
    <input
      type="checkbox"
      checked={checked}
      disabled
      aria-label={t(checked ? 'common.done' : 'markdown.notDone')}
      className="size-16 shrink-0 translate-y-2 accent-(--background-color-accent)"
    />
  );
}

function ExternalLink({ href, children }: { href?: string; children?: ReactNode }) {
  const t = useMessages();
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" underline>
      {children}
      <Link.Icon>
        <ArrowSquareOut />
      </Link.Icon>
      <span className="sr-only">{t('markdown.newTab')}</span>
    </Link>
  );
}

function Table(props: ComponentProps<'table'>) {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={scroller}
      tabIndex={useScrollStop(scroller)}
      className="overflow-x-auto rounded-(--shape-table-container) border border-secondary outline-none focus-visible:focus-ring"
    >
      <table {...props} className="w-full border-collapse text-left text-p2" />
    </div>
  );
}

const components: Components = {
  // Figma: answers start at H4 at most, so the three top levels share H4 and the rest H5.
  h1: heading('h1', 'text-h4'),
  h2: heading('h2', 'text-h4'),
  h3: heading('h3', 'text-h4'),
  h4: heading('h4', 'text-h5'),
  h5: heading('h5', 'text-h5'),
  h6: heading('h6', 'text-h5'),
  p: (props) => <p {...props} />,
  strong: (props) => <strong {...props} className="font-medium" />,
  ul: ({ className, ...props }) => (
    <ul
      {...props}
      className={`${className?.includes('contains-task-list') ? 'list-none pl-0' : 'list-disc pl-24'} [&_ul]:mt-4 [&_ol]:mt-4`}
    />
  ),
  ol: (props) => {
    // The numbers hang in the padding: three digits and more need a wider one.
    const last = (props.start ?? 1) + Children.toArray(props.children).filter(isValidElement).length - 1;
    const digits = String(last).length;
    return (
      <ol
        {...props}
        style={digits > 2 ? { paddingInlineStart: `calc(${digits}ch + 12px)` } : undefined}
        className="list-decimal pl-24 [&_ul]:mt-4 [&_ol]:mt-4"
      />
    );
  },
  li: ({ className, ...props }) => (
    <li
      {...props}
      className={`${className?.includes('task-list-item') ? 'flex items-baseline gap-8 wrap-anywhere' : ''} [&:not(:first-child)]:mt-4`}
    />
  ),
  input: ({ checked }) => <TaskBox checked={checked} />,
  blockquote: (props) => <blockquote {...props} className="border-l-2 border-strong pl-16 text-secondary" />,
  hr: () => <hr className="border-secondary" />,
  a: ({ href, children }) =>
    isExternal(href) ? (
      <ExternalLink href={href}>{children}</ExternalLink>
    ) : (
      <Link href={href} underline>
        {children}
      </Link>
    ),
  table: Table,
  th: (props) => <th {...props} className="border-b border-secondary bg-secondary px-12 py-8 font-medium" />,
  td: (props) => <td {...props} className="border-b border-secondary px-12 py-8 [tr:last-child>&]:border-b-0" />,
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const text = String(children);
    const language = /language-(\S+)/.exec(className ?? '')?.[1];
    // Fenced code has a language class or spans lines; everything else is inline code.
    if (!language && !text.includes('\n')) {
      return <code className="rounded-4 bg-fill-secondary px-4 py-2 font-code text-[13px]">{children}</code>;
    }
    return (
      <CodeBlock
        code={text.replace(/\n$/, '')}
        language={language}
        showLineNumbers={text.trim().split('\n').length >= 5}
      />
    );
  },
};

const remarkPlugins = [remarkGfm];

/** Renders an assistant answer. Raw HTML is never rendered (react-markdown default). */
export const Markdown = memo(function Markdown({ children, streaming, className }: MarkdownProps) {
  const source = useMemo(() => (streaming ? repairMarkdown(children) : children), [children, streaming]);
  return (
    <div
      aria-busy={streaming || undefined}
      className={cx(
        'flex flex-col gap-12 text-p2 break-words text-primary',
        streaming
          ? "[&>:last-child]:after:ml-2 [&>:last-child]:after:inline-block [&>:last-child]:after:h-16 [&>:last-child]:after:w-2 [&>:last-child]:after:translate-y-2 [&>:last-child]:after:animate-pulse [&>:last-child]:after:bg-icon-primary [&>:last-child]:after:content-[''] motion-reduce:[&>:last-child]:after:animate-none"
          : '',
        className ?? '',
      )}
    >
      <ReactMarkdown remarkPlugins={remarkPlugins} components={components}>
        {source}
      </ReactMarkdown>
    </div>
  );
});

/** Figma `StreamMarkdown`: Markdown with streaming on. */
export function StreamMarkdown(props: Omit<MarkdownProps, 'streaming'>) {
  return <Markdown {...props} streaming />;
}
