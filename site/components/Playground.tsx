'use client';
import { useMemo, useState } from 'react';
import { ArrowCounterClockwise } from 'lucevias';
import type { PropEntry } from '../.generated/stories';
import { Demo, type DemoInfo } from './Demo';
import { SegmentedControl, SegmentedControlItem } from '../../src/components/SegmentedControl/SegmentedControl';
import { Switch } from '../../src/components/Switch/Switch';
import { NativeSelect } from '../../src/components/NativeSelect/NativeSelect';
import { TextField } from '../../src/components/TextField/TextField';
import { Tooltip, TooltipProvider } from '../../src/components/Tooltip/Tooltip';

type Control = { name: string; kind: 'enum' | 'boolean' | 'string' | 'number'; options?: string[]; description?: string; initial: unknown };

// Props that only wire things up: no control for them.
const skip = /^(on[A-Z]|aria-|data-|className$|style$|id$|slot$|ref$|key$|render$|as$)/;
const label = (name: string) => (name === 'children' ? 'Label' : name.replace(/^is(?=[A-Z])/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase()));
const unquote = (v: string | null) => (v == null ? undefined : v.replace(/^['"]|['"]$/g, ''));

/** Merges the component's props (react-docgen), the story's argTypes and the args the stories use into controls. */
function controlsFor(props: PropEntry[], info: DemoInfo | null): Control[] {
  const out = new Map<string, Control>();
  if (!info?.used) return [];
  const args = info.args;
  for (const p of props) {
    if (skip.test(p.name)) continue;
    const opts = info?.argTypes[p.name]?.options ?? p.options ?? undefined;
    const kind = opts ? 'enum' : p.kind;
    if (kind === 'other') continue;
    const def = unquote(p.default);
    out.set(p.name, { name: p.name, kind, options: opts, description: p.description, initial: args[p.name] ?? (kind === 'boolean' ? def === 'true' : kind === 'enum' ? def ?? opts?.[0] : def ?? '') });
  }
  for (const [name, t] of Object.entries(info?.argTypes ?? {})) {
    if (out.has(name) || !t.options || skip.test(name)) continue;
    out.set(name, { name, kind: 'enum', options: t.options, initial: args[name] ?? t.options[0] });
  }
  for (const [name, type] of Object.entries(info?.seen ?? {})) {
    if (out.has(name) || skip.test(name)) continue;
    // A value some story passes (swatches={false}) is not a control when the prop takes more than that type.
    const known = props.find((p) => p.name === name);
    if (known && known.kind !== type) continue;
    if (type === 'boolean') out.set(name, { name, kind: 'boolean', initial: args[name] ?? false });
    else if (type === 'string' && (name === 'children' || name in args)) out.set(name, { name, kind: 'string', initial: args[name] ?? '' });
  }
  // Keep only what reaches the component: args the story's render reads, or, when it passes all of them on,
  // the component's own props, its argTypes and the story's args.
  const used = info?.used;
  if (used) {
    const own = new Set([...props.map((p) => p.name), ...Object.keys(info?.argTypes ?? {}), ...Object.keys(args)]);
    for (const name of [...out.keys()]) {
      const reaches = used.keys.includes(name) || (used.all && (own.has(name) || props.length === 0));
      if (!reaches) out.delete(name);
    }
  }
  const rank = (c: Control) => ({ enum: 0, string: 1, number: 1, boolean: 2 })[c.kind];
  return [...out.values()].sort((a, b) => rank(a) - rank(b));
}

function Field({ c, value, set }: { c: Control; value: unknown; set: (v: unknown) => void }) {
  const title = <span className="text-p3 text-tertiary">{label(c.name)}</span>;
  if (c.kind === 'boolean') {
    return (
      <div className="flex h-40 items-center justify-between gap-12 rounded-12 border border-secondary px-12" title={c.description}>
        <span className="text-p2 text-primary">{label(c.name)}</span>
        <Switch size="sm" className="shrink-0" aria-label={label(c.name)} isSelected={!!value} onChange={set} />
      </div>
    );
  }
  if (c.kind === 'enum' && c.options) {
    const short = c.options.length <= 4 && c.options.join('').length <= 24;
    return (
      <div className="flex flex-col gap-6" title={c.description}>
        {title}
        {short ? (
          <SegmentedControl size="md" aria-label={label(c.name)} selectedKey={String(value ?? '')} onSelectionChange={(k) => set(String(k))}>
            {c.options.map((o) => <SegmentedControlItem key={o} value={o}>{o}</SegmentedControlItem>)}
          </SegmentedControl>
        ) : (
          <NativeSelect size="md" aria-label={label(c.name)} value={String(value ?? '')} onChange={(e) => set(e.target.value)}>
            {c.options.map((o) => <option key={o} value={o}>{o}</option>)}
          </NativeSelect>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6" title={c.description}>
      {title}
      <TextField size="md" aria-label={label(c.name)} value={String(value ?? '')} onChange={(v) => set(v === '' ? undefined : c.kind === 'number' ? Number(v) : v)} />
    </div>
  );
}

/** The first story with a props panel beside it. */
export function Playground({ id, sourceHtml, props }: { id: string; sourceHtml: string; props: PropEntry[] }) {
  const [info, setInfo] = useState<DemoInfo | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const controls = useMemo(() => controlsFor(props, info), [props, info]);
  const value = (c: Control) => (c.name in values ? values[c.name] : c.initial);
  return (
    <div className="grid items-start gap-24 xl:grid-cols-[minmax(0,1fr)_300px]">
      <Demo id={id} sourceHtml={sourceHtml} args={values} onInfo={setInfo} />
      <TooltipProvider>
        <aside aria-label="Props" className="flex flex-col rounded-20 border border-secondary bg-primary xl:sticky xl:top-88 xl:max-h-[calc(100dvh-112px)]">
          <div className="flex h-56 shrink-0 items-center justify-between border-b border-secondary px-16">
            <h3 className="font-heading text-p1 font-semibold text-primary">Props</h3>
            <Tooltip content="Reset">
              <button type="button" aria-label="Reset props" onClick={() => setValues({})} className="flex size-32 items-center justify-center rounded-10 bg-secondary text-icon-secondary hover:text-icon-primary [&_svg]:size-16"><ArrowCounterClockwise aria-hidden /></button>
            </Tooltip>
          </div>
          <div className="flex min-h-0 flex-col gap-10 overflow-y-auto p-16 [scrollbar-gutter:stable] [scrollbar-width:thin] *:shrink-0">
            {controls.length ? controls.map((c) => <Field key={c.name} c={c} value={value(c)} set={(v) => setValues((s) => ({ ...s, [c.name]: v }))} />) : <p className="text-p3 text-tertiary">{info?.used ? 'This example has no props to change.' : 'Loading…'}</p>}
          </div>
        </aside>
      </TooltipProvider>
    </div>
  );
}
