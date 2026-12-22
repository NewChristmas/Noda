import { useEffect, useState, type ReactNode } from 'react';
import type { ThemedToken } from 'shiki/core';
import { Check, Copy } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { IconButton } from '../IconButton/IconButton';
import { highlight } from './highlight';
import { cx } from '../../utils/cx';

export { preloadLanguage, resolveLanguage, type CodeLanguage } from './highlight';

export interface CodeBlockProps {
  /** The raw source. Copy always copies this, never the line numbers. */
  code: string;
  /** Figma "Language": the fence label (`tsx`, `bash`, `json`...). Unknown labels render as plain text. */
  language?: string;
  /** Figma "Line numbers". */
  showLineNumbers?: boolean;
  /** Figma "Header": a bar with the language label and copy button. When false the copy button floats over the code. */
  header?: boolean;
  /** Hide the copy button (no header and no floating button). Default true. */
  copyButton?: boolean;
  className?: string;
}

/** Syntax colors: Figma `accent/<hue>/700` per token type (the dark theme swaps the accents itself). */
const syntaxColors =
  '[--shiki-foreground:var(--color-text-primary)] [--shiki-token-keyword:var(--color-accent-purple-700)] [--shiki-token-function:var(--color-accent-blue-700)] [--shiki-token-string:var(--color-accent-green-700)] [--shiki-token-string-expression:var(--color-accent-green-700)] [--shiki-token-constant:var(--color-accent-orange-700)] [--shiki-token-parameter:var(--color-text-primary)] [--shiki-token-link:var(--color-accent-blue-700)] [--shiki-token-punctuation:var(--color-text-primary)] [--shiki-token-comment:var(--color-text-secondary)]';

export interface CodeBlockCopyButtonProps {
  code: string;
  /** Figma "State = copied". Leave it out for the built-in 2 s feedback after a press. */
  isCopied?: boolean;
}

function CopyButton({ code, isCopied }: CodeBlockCopyButtonProps) {
  const t = useMessages();
  const [copied, setCopied] = useState(false);
  const shown = isCopied ?? copied;
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <>
      <IconButton
        variant="ghost"
        size="sm"
        aria-label={t('codeBlock.copy')}
        icon={shown ? <Check aria-hidden /> : <Copy aria-hidden />}
        onPress={() =>
          navigator.clipboard?.writeText(code).then(
            () => setCopied(true),
            () => {},
          )
        }
      />
      <span role="status" className="sr-only">
        {shown ? t('common.copied') : ''}
      </span>
    </>
  );
}

export interface CodeBlockHeaderProps {
  language?: string;
  children?: ReactNode;
}

function Header({ language, children }: CodeBlockHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-secondary py-4 pr-4 pl-16">
      <span className="text-c2 text-secondary">{language}</span>
      {children}
    </div>
  );
}

export function CodeBlock({
  code,
  language = 'text',
  showLineNumbers,
  header = true,
  copyButton = true,
  className,
}: CodeBlockProps) {
  const [tokens, setTokens] = useState<ThemedToken[][]>();
  useEffect(() => {
    let live = true;
    setTokens(undefined);
    highlight(code, language).then(
      (t) => live && setTokens(t),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [code, language]);

  // Plain text renders with the same line structure, so highlighting never shifts the layout.
  const lines = tokens ?? code.split('\n').map((content) => [{ content, color: undefined }]);
  const copy = <CopyButton code={code} />;
  return (
    <div
      data-highlighted={tokens ? '' : undefined}
      className={cx(
        'relative overflow-hidden rounded-(--shape-code-block-container) bg-secondary text-primary',
        syntaxColors,
        className ?? '',
      )}
    >
      {header ? (
        <Header language={language}>{copyButton && copy}</Header>
      ) : (
        copyButton && <div className="absolute top-4 right-4 z-1 rounded-8 bg-secondary">{copy}</div>
      )}
      <pre
        tabIndex={0}
        data-language={language}
        style={{ '--digits': String(lines.length).length } as React.CSSProperties}
        className="m-0 overflow-x-auto p-16 font-code text-[13px]/20px outline-none focus-visible:focus-ring [&_code]:font-[inherit]"
      >
        <code className="block w-max min-w-full [counter-reset:line]">
          {lines.map((line, i) => (
            <span
              key={i}
              className={cx(
                'block min-h-20 whitespace-pre [counter-increment:line]',
                showLineNumbers
                  ? "before:sticky before:left-0 before:mr-16 before:inline-block before:w-[calc(var(--digits)*1ch)] before:bg-secondary before:text-right before:text-secondary before:content-[counter(line)_/_'']"
                  : '',
              )}
            >
              {line.map((t, j) => (
                <span key={j} style={t.color ? { color: t.color } : undefined}>
                  {t.content}
                </span>
              ))}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

CodeBlock.Header = Header;
CodeBlock.CopyButton = CopyButton;
