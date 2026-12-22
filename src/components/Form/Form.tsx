import { useMessages } from '../LocaleProvider/useMessages';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Form as AriaForm, type FormProps as AriaFormProps } from 'react-aria-components';

export interface FormProps extends AriaFormProps {
  /** Figma "Header · Title": names the form (`aria-labelledby`). */
  title?: ReactNode;
  /** Figma "Header · Description". */
  description?: ReactNode;
  /** Figma "Actions": primary button first, then ghost. */
  actions?: ReactNode;
}

type Problem = { id: string; label: string; message: string };

/** `optional` is the mark a Label adds to its text, "(optional)" in the app's language. */
const fieldOf = (el: Element, optional: string): Problem | null => {
  const input = el as HTMLInputElement;
  // shortcut: RAC checkboxes render their input without an id; give it one so the summary can link to it.
  input.id ||= `${input.name || 'field'}-${Math.random().toString(36).slice(2, 7)}`;
  const label =
    input.labels?.[0]?.textContent?.replace('*', '').replace(optional, '').trim() ||
    input.getAttribute('aria-label') ||
    input.name ||
    input.id;
  return { id: input.id, label, message: input.validationMessage };
};

/**
 * A form with a header, fieldsets and actions. Validation as in Figma: each field checks itself on blur, and a failed
 * submit shows an error summary (role="alert") at the top and moves focus to it; the summary shrinks as fields become valid.
 */
export function Form({ title, description, actions, className, children, ...props }: FormProps) {
  const t = useMessages();
  const titleId = useId();
  const ref = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [attempt, setAttempt] = useState(0);
  // Focus the summary after every failed submit (after React Aria has focused the first invalid field).
  useEffect(() => {
    if (attempt) summaryRef.current?.focus();
  }, [attempt]);

  const optional = t('label.optional');
  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    let batch: Problem[] = [];
    // A failed submit fires one `invalid` event per field: collect them, then show the summary once.
    const onInvalid = (e: Event) => {
      const p = fieldOf(e.target as Element, optional);
      if (!p || batch.some((b) => b.id === p.id)) return;
      batch.push(p);
      if (batch.length === 1)
        queueMicrotask(() => {
          setProblems(batch);
          batch = [];
          setAttempt((a) => a + 1);
        });
    };
    // Clear a problem as soon as its field is valid again.
    const onInput = () =>
      setProblems((cur) =>
        cur.length
          ? cur.filter((p) => !(document.getElementById(p.id) as HTMLInputElement | null)?.validity.valid)
          : cur,
      );
    form.addEventListener('invalid', onInvalid, true);
    form.addEventListener('input', onInput);
    return () => {
      form.removeEventListener('invalid', onInvalid, true);
      form.removeEventListener('input', onInput);
    };
  }, [optional]);

  return (
    <AriaForm
      {...props}
      ref={ref}
      aria-labelledby={title ? titleId : props['aria-labelledby']}
      onSubmit={(e) => {
        setProblems([]);
        props.onSubmit?.(e);
      }}
      className={`flex w-full max-w-520 flex-col gap-32 ${className ?? ''}`}
    >
      {(title || description) && (
        <header className="flex flex-col gap-4">
          {title && (
            <h2 id={titleId} className="font-heading text-h4 text-primary">
              {title}
            </h2>
          )}
          {description && <p className="text-p2 text-secondary">{description}</p>}
        </header>
      )}
      {problems.length > 0 && (
        <div
          ref={summaryRef}
          role="alert"
          tabIndex={-1}
          className="flex flex-col gap-8 rounded-12 bg-status-danger-subtle p-16 outline-none focus-visible:focus-ring"
        >
          <strong className="text-p2 font-medium text-status-danger">
            {t('form.problems', { count: problems.length })}
          </strong>
          <ul className="flex flex-col gap-4 text-p2 text-secondary">
            {problems.map((p) => (
              <li key={p.id}>
                <a
                  href={`#${p.id}`}
                  className="font-medium text-primary underline"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(p.id)?.focus();
                  }}
                >
                  {p.label}
                </a>
                {p.message && <>: {p.message}</>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {children}
      {actions && <div className="flex items-center gap-12">{actions}</div>}
    </AriaForm>
  );
}

export interface FormFieldsetProps {
  /** Figma "Title": the `<legend>`. */
  title: ReactNode;
  description?: ReactNode;
  /** Figma "Columns". */
  columns?: 1 | 2;
  className?: string;
  children?: ReactNode;
}

/** A titled group of related fields in one or two columns. */
function Fieldset({ title, description, columns = 1, className, children }: FormFieldsetProps) {
  return (
    <fieldset className={`m-0 min-w-0 border-0 p-0 ${className ?? ''}`}>
      <legend className="mb-4 p-0 text-p1 font-medium text-primary">{title}</legend>
      {description && <p className="text-p2 text-secondary">{description}</p>}
      <div className={`mt-16 grid gap-x-16 gap-y-20 ${columns === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>{children}</div>
    </fieldset>
  );
}

Form.Fieldset = Fieldset;
