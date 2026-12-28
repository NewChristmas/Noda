import { useMessages } from '../LocaleProvider/useMessages';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Form as AriaForm, type FormProps as AriaFormProps } from 'react-aria-components';
import { useFormProblems, type FormProblem } from './useFormProblems';
import { useSteadySubmit } from './useSteadySubmit';

export interface FormProps extends AriaFormProps {
  /** Figma "Header · Title": names the form (`aria-labelledby`). */
  title?: ReactNode;
  /** Figma "Header · Description". */
  description?: ReactNode;
  /** Figma "Actions": primary button first, then ghost. */
  actions?: ReactNode;
}

/** Moves focus to a field. The browser would scroll only its input into view, leaving the label off-screen or under a bar. */
const goTo = ({ id, field }: FormProblem) => {
  document.getElementById(id)?.focus({ preventScroll: true });
  field.scrollIntoView({ block: 'center' });
};

/**
 * A form with a header, fieldsets and actions. Validation as in Figma: each field checks itself on blur, and a failed
 * submit shows an error summary (role="alert") at the top and moves focus to it. Each line links to its field; the
 * summary shrinks as fields become valid. Errors from the server (`validationErrors`) get the same summary.
 */
export function Form({ title, description, actions, className, children, ...props }: FormProps) {
  const t = useMessages();
  const titleId = useId();
  const ref = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const { problems, attempt, onSubmit } = useFormProblems(ref, titleId, props.validationErrors);
  useSteadySubmit(ref);
  // Focus the summary after every failed submit (after React Aria has focused the first invalid field).
  useEffect(() => {
    if (attempt) summaryRef.current?.focus();
  }, [attempt]);

  return (
    <AriaForm
      {...props}
      ref={ref}
      aria-labelledby={title ? titleId : props['aria-labelledby']}
      onSubmit={(e) => {
        onSubmit();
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
              <li key={p.id} className="wrap-anywhere">
                <a
                  href={`#${p.id}`}
                  className="rounded-4 font-medium text-primary underline outline-none focus-visible:focus-ring"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(p);
                  }}
                >
                  {p.label || p.message}
                </a>
                {p.label && p.message && <>: {p.message}</>}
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
