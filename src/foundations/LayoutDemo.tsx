import { Button } from '../components/Button/Button';

const rows = [
  ['Coffee Lab', '−$12.40'],
  ['Metro', '−$2.10'],
] as const;

/** A card whose groups are apart (`grouped`) or whose parts all have the same distance. */
export function SpacingExample({ grouped }: { grouped: boolean }) {
  const group = (title: string, items: typeof rows) => (
    <div className={`flex flex-col ${grouped ? 'gap-8' : 'gap-16'}`}>
      <span className="text-p2 text-secondary">{title}</span>
      {items.map(([name, sum]) => (
        <span key={name} className="flex justify-between gap-16 text-p2 text-primary">
          {name}
          <span className="tabular-nums">{sum}</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`flex w-240 flex-col rounded-20 bg-primary p-16 ${grouped ? 'gap-24' : 'gap-16'}`}>
      {group('Today', rows)}
      {group('Yesterday', rows)}
    </div>
  );
}

/** A tile 4 px inside a surface of radius 16: `inner` is the radius of the tile. */
export function CornersExample({ inner }: { inner: 12 | 16 }) {
  return (
    <div className="w-240 rounded-16 bg-primary p-4 shadow-2">
      {['Copy', 'Share', 'Rename'].map((label, i) => (
        <div
          key={label}
          className={`flex h-40 items-center px-12 text-p2 text-primary ${inner === 12 ? 'rounded-12' : 'rounded-16'} ${i ? '' : 'bg-tertiary'}`}
        >
          {label}
        </div>
      ))}
    </div>
  );
}

/** One main thing on the card, or everything at the same strength. */
export function HierarchyExample({ clear }: { clear: boolean }) {
  return (
    <div className="flex w-240 flex-col gap-16 rounded-20 bg-primary p-16">
      <div className="flex flex-col gap-4">
        <span className={clear ? 'text-p2 text-secondary' : 'text-p1 font-medium text-primary'}>To Aleksey K.</span>
        <span className={clear ? 'font-heading text-h2 text-primary' : 'text-p1 font-medium text-primary'}>
          $1,250.00
        </span>
      </div>
      <div className="flex gap-8">
        <Button variant="primary" className="flex-1">
          Send
        </Button>
        <Button variant={clear ? 'secondary' : 'primary'} className="flex-1">
          Edit
        </Button>
      </div>
    </div>
  );
}
