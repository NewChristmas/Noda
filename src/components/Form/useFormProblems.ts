import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

/** One line of the error summary. */
export interface FormProblem {
  /** The control the link focuses. */
  id: string;
  label: string;
  message: string;
  /** The whole field: the control with its label and error. */
  field: Element;
  /** The native inputs that failed. None when the error came from the server or from `validationBehavior="aria"`. */
  inputs: HTMLInputElement[];
}

/** The outermost invalid ancestor: a radio belongs to its group, a date segment to its picker. */
const fieldOf = (el: Element, form: Element) => {
  let field: Element | null = null;
  for (let node: Element | null = el; node && node !== form; node = node.parentElement)
    if (node.hasAttribute('data-invalid')) field = node;
  return field;
};

/** The text of a label without its marks: the asterisk and "(optional)". */
const plainText = (el: Element | null | undefined) => {
  if (!el) return '';
  const copy = el.cloneNode(true) as Element;
  for (const mark of copy.querySelectorAll('[aria-hidden], [data-part="mark"]')) mark.remove();
  return copy.textContent?.trim() ?? '';
};

/** The control a person fills in. A phone field starts with a country button, so text inputs win over buttons. */
const controlOf = (field: Element) => {
  const usable = (selector: string) =>
    [field, ...field.querySelectorAll(selector)].find(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el.matches(selector) && el.tabIndex >= 0 && el.getClientRects().length > 0,
    );
  return (
    usable('input:not([type="hidden"]), textarea, [role="spinbutton"], [contenteditable="true"]') ??
    usable('select, button:not([data-part="info"]), [tabindex]')
  );
};

const labelOf = (field: Element, control: Element | undefined) => {
  const labelledBy = field.getAttribute('aria-labelledby')?.split(' ')[0];
  return (
    plainText(labelledBy ? document.getElementById(labelledBy) : field.querySelector('[data-part="label"]')) ||
    field.getAttribute('aria-label') ||
    plainText((control as HTMLInputElement | undefined)?.labels?.[0]) ||
    control?.getAttribute('aria-label') ||
    (control as HTMLInputElement | undefined)?.name ||
    ''
  );
};

/** What the field itself says; the browser's text only when the field shows none. */
const messageOf = (field: Element, inputs: HTMLInputElement[]) =>
  field.querySelector('[data-part="error"]')?.textContent?.trim() || inputs[0]?.validationMessage || '';

const isSolved = ({ field, inputs }: FormProblem) =>
  !field.isConnected ||
  (inputs.length > 0 && inputs.every((input) => input.validity.valid)) ||
  // A plain input outside the Noda fields never has the attribute.
  (!inputs.includes(field as HTMLInputElement) && !field.hasAttribute('data-invalid'));

const collect = (form: HTMLFormElement, failed: HTMLInputElement[], newId: () => string): FormProblem[] => {
  const fields = new Map<Element, HTMLInputElement[]>();
  for (const input of failed) {
    const field = fieldOf(input, form) ?? input;
    fields.set(field, [...(fields.get(field) ?? []), input]);
  }
  for (const el of form.querySelectorAll('[data-invalid]')) {
    const field = fieldOf(el, form) ?? el;
    if (!fields.has(field)) fields.set(field, []);
  }
  return [...fields]
    .sort(([a], [b]) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    .map(([field, inputs]) => {
      const control = controlOf(field) ?? inputs[0];
      // Some controls render without an id, such as a checkbox: give them one, so that the link has a target.
      if (control) control.id ||= newId();
      return {
        id: control?.id ?? '',
        label: labelOf(field, control),
        message: messageOf(field, inputs),
        field,
        inputs,
      };
    });
};

/**
 * The fields to fix after a failed submit, in page order. A field leaves the list as soon as it is valid.
 * `attempt` grows with every failed submit, also when the list stays the same.
 */
export function useFormProblems(ref: RefObject<HTMLFormElement | null>, prefix: string, serverErrors: unknown) {
  const [state, setState] = useState<{ problems: FormProblem[]; attempt: number }>({ problems: [], attempt: 0 });
  const { problems, attempt } = state;
  const failed = useRef<HTMLInputElement[]>([]);
  const ids = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A failed submit fires one `invalid` event per field, and the fields show their errors after it. A microtask would
  // run between two of those events, so wait for a new task: then every field is known and has its message.
  const check = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const form = ref.current;
      if (!form) return;
      const found = collect(form, failed.current, () => `${prefix}-${++ids.current}`);
      failed.current = [];
      if (found.length) setState((cur) => ({ problems: found, attempt: cur.attempt + 1 }));
    });
  }, [ref, prefix]);

  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    const onInvalid = (e: Event) => {
      failed.current.push(e.target as HTMLInputElement);
      check();
    };
    form.addEventListener('invalid', onInvalid, true);
    return () => {
      clearTimeout(timer.current);
      form.removeEventListener('invalid', onInvalid, true);
    };
  }, [ref, check]);

  // Errors from the server. An object written inline is new on every render: show it again only after a submit.
  const shown = useRef<string>(undefined);
  useEffect(() => {
    const key = JSON.stringify(serverErrors ?? {});
    if (key === '{}' || key === shown.current) return;
    shown.current = key;
    check();
  }, [serverErrors, check]);

  // Follow the fields while they are being fixed. Not every control fires `input`, so watch what the fields show.
  const isOpen = problems.length > 0;
  useEffect(() => {
    const form = ref.current;
    if (!form || !isOpen) return;
    const update = () =>
      setState((cur) => {
        const next = cur.problems
          .filter((p) => !isSolved(p))
          .map((p) => {
            const message = messageOf(p.field, p.inputs) || p.message;
            return message === p.message ? p : { ...p, message };
          });
        const isSame = next.length === cur.problems.length && next.every((p, i) => p === cur.problems[i]);
        return isSame ? cur : { ...cur, problems: next };
      });
    const observer = new MutationObserver(update);
    observer.observe(form, { subtree: true, childList: true, characterData: true, attributeFilter: ['data-invalid'] });
    // A Noda field clears its own error on reset, and keeps it when React resets the form after a server action.
    const onReset = () =>
      setState((cur) => ({ ...cur, problems: cur.problems.filter((p) => p.field.hasAttribute('data-invalid')) }));
    form.addEventListener('input', update);
    form.addEventListener('reset', onReset);
    return () => {
      observer.disconnect();
      form.removeEventListener('input', update);
      form.removeEventListener('reset', onReset);
    };
  }, [ref, isOpen]);

  /** Call on `submit`: the browser found nothing wrong, but fields with `validationBehavior="aria"` don't stop it. */
  const onSubmit = useCallback(() => {
    setState((cur) => ({ ...cur, problems: [] }));
    shown.current = undefined;
    check();
  }, [check]);

  return { problems, attempt, onSubmit };
}
