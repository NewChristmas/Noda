import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Fragment } from 'react';
import { TextArea, TextField } from 'react-aria-components';
import { ArrowUp, CaretDown, Plus } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { useTight } from '../../utils/useTight';
import { Button } from '../Button/Button';
import { Dropdown } from '../Dropdown/Dropdown';
import { IconButton } from '../IconButton/IconButton';
import { MenuItem, MenuSection, MenuSeparator } from '../Menu/Menu';

/** Trigger: soft border, white fill, secondary text that turns primary on hover and while open. */
const trigger =
  'border-secondary! bg-primary! text-secondary! data-hovered:text-primary! data-pressed:text-primary! aria-expanded:text-primary!';
/** Radio items: plain text and a plain check, no blue selected colour. */
const radio = '[&_[slot=label]]:text-primary! [&_svg]:text-icon-primary!';

export interface ModelOption {
  id: string;
  name: string;
}
export interface ModelProvider {
  name: string;
  models: ModelOption[];
}

const defaultEfforts = [
  { id: 'low', name: 'modelSelector.low' },
  { id: 'medium', name: 'modelSelector.medium' },
  { id: 'high', name: 'modelSelector.high' },
] as const;

export type ModelSelectorMenu = 'model' | 'effort' | null;

export interface ModelSelectorProps {
  /** Figma "Model" menu: one group per provider. */
  providers: ModelProvider[];
  /** Figma "Effort" menu. Default Low, Medium, High. */
  efforts?: ModelOption[];
  model?: string;
  defaultModel?: string;
  onModelChange?: (id: string) => void;
  effort?: string;
  defaultEffort?: string;
  onEffortChange?: (id: string) => void;
  /** The message. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Figma "Filled": Send is enabled. Defaults to a non-empty message. */
  canSend?: boolean;
  /** Figma "Open": which menu is open. Controlled; use `defaultOpen` to start open. */
  open?: ModelSelectorMenu;
  defaultOpen?: ModelSelectorMenu;
  onOpenChange?: (open: ModelSelectorMenu) => void;
  onAttach?: () => void;
  /** Enter or Send. The message is cleared afterwards unless `value` is controlled. */
  onSubmit?: (message: string, options: { model: string; effort: string }) => void;
  className?: string;
}

/** A message box with a model menu and an effort menu: an input group (textarea and a bottom row) with Attach, Model, Effort and Send. */
export function ModelSelector({
  providers,
  efforts: effortsProp,
  model,
  defaultModel,
  onModelChange,
  effort,
  defaultEffort,
  onEffortChange,
  value,
  defaultValue = '',
  onValueChange,
  placeholder: placeholderProp,
  canSend,
  open,
  defaultOpen = null,
  onOpenChange,
  onAttach,
  onSubmit,
  className = '',
}: ModelSelectorProps) {
  const t = useMessages();
  const efforts = effortsProp ?? defaultEfforts.map((e): ModelOption => ({ id: e.id, name: t(e.name) }));
  const placeholder = placeholderProp ?? t('modelSelector.placeholder');
  const models = providers.flatMap((p) => p.models);
  const [innerModel, setInnerModel] = useState(defaultModel ?? models[0]?.id);
  const [innerEffort, setInnerEffort] = useState(defaultEffort ?? efforts[1]?.id ?? efforts[0]?.id);
  const [text, setText] = useState(defaultValue);
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const formRef = useRef<HTMLFormElement>(null);

  const modelId = model ?? innerModel;
  const effortId = effort ?? innerEffort;
  const message = value ?? text;
  const currentModel = models.find((m) => m.id === modelId) ?? models[0];
  const currentEffort = efforts.find((e) => e.id === effortId) ?? efforts[0];
  // Without room for the whole row the word "Effort" goes away (it stays in the accessible name). If that is not enough,
  // the row wraps: a cut model name would say too little.
  const [row, room] = useTight<HTMLDivElement>(`${currentModel?.name} ${currentEffort?.name}`);
  const tight = room !== undefined;
  const sendable = canSend ?? message.trim().length > 0;
  const openMenu = open === undefined ? innerOpen : open;
  const setOpenMenu = (menu: ModelSelectorMenu) => {
    setInnerOpen(menu);
    onOpenChange?.(menu);
  };
  const toggle = (menu: 'model' | 'effort') => (isOpen: boolean) =>
    setOpenMenu(isOpen ? menu : openMenu === menu ? null : openMenu);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!sendable) return;
    onSubmit?.(message, { model: modelId, effort: effortId });
    if (value === undefined) setText('');
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  return (
    <form ref={formRef} onSubmit={submit} className={`w-full max-w-512 ${className}`}>
      <div className="flex flex-col rounded-(--shape-prompt-input-shell-stacked) border border-transparent bg-fill-secondary transition-[border-color,box-shadow] duration-(--duration-fast) ease-standard has-[textarea:focus-visible]:border-focus has-[textarea:focus-visible]:forced-focus-inset has-[textarea:focus-visible]:shadow-[0_0_0_1px_var(--border-color-focus)]">
        <TextField
          aria-label={t('common.message')}
          value={message}
          onChange={(v) => {
            setText(v);
            onValueChange?.(v);
          }}
          className="flex"
        >
          <TextArea
            placeholder={placeholder}
            onKeyDown={onKeyDown}
            className="block min-h-64 w-full resize-none bg-transparent p-12 text-p2 text-primary outline-none placeholder:text-placeholder"
          />
        </TextField>
        <div className="px-8 pb-8 [--hit-reach-y:4px]">
          <div ref={row} className={`flex items-center ${tight ? 'flex-wrap gap-x-4 gap-y-8' : 'gap-8'}`}>
            <IconButton
              variant="outline"
              size="sm"
              icon={<Plus />}
              aria-label={t('common.attachFiles')}
              className={`rounded-16! ${trigger}`}
              onPress={onAttach}
            />
            <div className={tight ? 'contents' : 'ml-auto flex shrink-0 items-center gap-8'}>
              <Dropdown isOpen={openMenu === 'model'} onOpenChange={toggle('model')}>
                <Dropdown.Trigger>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={t('modelSelector.modelValue', { name: currentModel?.name ?? '' })}
                    className={trigger}
                  >
                    {currentModel?.name}
                    <CaretDown aria-hidden className="caret-turn" />
                  </Button>
                </Dropdown.Trigger>
                <Dropdown.Menu
                  size="sm"
                  aria-label={t('modelSelector.model')}
                  selectionMode="single"
                  disallowEmptySelection
                  selectedKeys={[modelId]}
                  onSelectionChange={(keys) => {
                    const id = [...keys][0] as string;
                    setInnerModel(id);
                    onModelChange?.(id);
                  }}
                  className="w-192 min-w-0! [&_header]:font-normal"
                >
                  {providers.map((p, i) => (
                    <Fragment key={p.name}>
                      {i > 0 && <MenuSeparator />}
                      <MenuSection title={p.name}>
                        {p.models.map((m) => (
                          <MenuItem key={m.id} id={m.id} className={radio}>
                            {m.name}
                          </MenuItem>
                        ))}
                      </MenuSection>
                    </Fragment>
                  ))}
                </Dropdown.Menu>
              </Dropdown>
              <Dropdown isOpen={openMenu === 'effort'} onOpenChange={toggle('effort')}>
                <Dropdown.Trigger>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={t('modelSelector.effortValue', { name: currentEffort?.name ?? '' })}
                    className={trigger}
                  >
                    {!tight && <span className="text-secondary">{t('modelSelector.effort')}</span>}{' '}
                    {currentEffort?.name}
                    <CaretDown aria-hidden className="caret-turn" />
                  </Button>
                </Dropdown.Trigger>
                <Dropdown.Menu
                  size="sm"
                  aria-label={t('modelSelector.effort')}
                  selectionMode="single"
                  disallowEmptySelection
                  selectedKeys={[effortId]}
                  onSelectionChange={(keys) => {
                    const id = [...keys][0] as string;
                    setInnerEffort(id);
                    onEffortChange?.(id);
                  }}
                  className="w-144 min-w-0! [&_header]:font-normal"
                >
                  <MenuSection title={t('modelSelector.effort')}>
                    {efforts.map((m) => (
                      <MenuItem key={m.id} id={m.id} className={radio}>
                        {m.name}
                      </MenuItem>
                    ))}
                  </MenuSection>
                </Dropdown.Menu>
              </Dropdown>
              <IconButton
                type="submit"
                variant="primary"
                size="sm"
                icon={<ArrowUp aria-hidden />}
                aria-label={t('common.send')}
                className={`rounded-16! ${tight ? 'ml-auto' : ''}`}
                isDisabled={!sendable}
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
