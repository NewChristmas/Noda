import { Children, createContext, useContext, type ReactNode } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';
import { isPart } from '../../utils/isPart';

export type PromptSuggestionLayout = 'chips' | 'cards';

const LayoutCtx = createContext<PromptSuggestionLayout>('chips');

export interface PromptSuggestionProps {
  /** Figma "Layout": a wrap of pills or a grid of cards. */
  layout?: PromptSuggestionLayout;
  /** `PromptSuggestion.Header` (optional) and `PromptSuggestion.Item`s. */
  children?: ReactNode;
  'aria-label'?: string;
  className?: string;
}

export function PromptSuggestion({
  layout = 'chips',
  children,
  className,
  'aria-label': labelProp,
}: PromptSuggestionProps) {
  const t = useMessages();
  const label = labelProp ?? t('promptSuggestion.label');
  const kids = Children.toArray(children);
  const header = kids.filter((c) => isPart(c, Header));
  const items = kids.filter((c) => !isPart(c, Header));
  return (
    <LayoutCtx.Provider value={layout}>
      <div className={`flex flex-col gap-12 ${className ?? ''}`}>
        {header}
        <div
          role="list"
          aria-label={label}
          className={
            layout === 'cards' ? 'grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-12' : 'flex flex-wrap gap-8'
          }
        >
          {items}
        </div>
      </div>
    </LayoutCtx.Provider>
  );
}

export interface HeaderProps {
  title: ReactNode;
  description?: ReactNode;
}

/** Figma "Header": title and one line of help above the starters. */
function Header({ title, description }: HeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="m-0 font-heading text-h5 text-primary">{title}</h2>
      {description && <p className="m-0 text-p3 text-secondary">{description}</p>}
    </div>
  );
}

export interface ItemProps {
  /** Figma "ItemTitle". */
  title: ReactNode;
  /** Figma "ItemDescription" (card only). */
  description?: ReactNode;
  /** Figma "Icon" (swap). In a card it sits in an icon box. */
  icon?: ReactNode;
  /** Figma "ItemTags" (card only), e.g. Chips. */
  tags?: ReactNode;
  /** Figma "ItemMeta" (card only). */
  meta?: ReactNode;
  /** Figma "State · disabled". */
  isDisabled?: boolean;
  /** Fill the composer with the prompt. */
  onPress?: () => void;
  className?: string;
}

/** One starter prompt as a pill or a card; a button inside a list item. */
function Item({ title, description, icon, tags, meta, isDisabled, onPress, className }: ItemProps) {
  const card = useContext(LayoutCtx) === 'cards';
  return (
    <div role="listitem" className={card ? 'flex' : 'contents'}>
      <AriaButton
        isDisabled={isDisabled}
        onPress={onPress}
        className={cx(
          'cursor-default border border-secondary bg-primary text-left text-primary outline-none transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring data-disabled:text-disabled',
          card
            ? 'flex w-full flex-col items-start gap-12 rounded-(--shape-prompt-suggestion-item-container-card) p-16'
            : 'hit-area inline-flex items-center gap-8 rounded-(--shape-prompt-suggestion-item-container-chip) px-16 py-8 text-p2',
          // The icon is lighter than text, so its side gets 4 px less.
          icon && !card ? 'ps-12' : '',
          className ?? '',
        )}
      >
        {card ? (
          <>
            {icon && (
              <span className="flex rounded-(--shape-prompt-suggestion-item-icon-box) bg-fill-secondary p-8 text-icon-secondary [&_svg]:size-20">
                {icon}
              </span>
            )}
            <span className="flex flex-col gap-2">
              <span className="font-heading text-h5">{title}</span>
              {description && <span className="text-p3 text-secondary">{description}</span>}
            </span>
            {(tags || meta) && (
              <span className="flex w-full items-center gap-8">
                <span className="flex flex-1 flex-wrap gap-4">{tags}</span>
                {meta && <span className="text-c1 text-tertiary">{meta}</span>}
              </span>
            )}
          </>
        ) : (
          <>
            {icon && <span className="flex text-icon-secondary [&_svg]:size-16">{icon}</span>}
            {title}
          </>
        )}
      </AriaButton>
    </div>
  );
}

PromptSuggestion.Header = Header;
PromptSuggestion.Item = Item;
