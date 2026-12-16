import { Image, PuzzlePiece, Sparkle, SquaresFour } from 'lucevias';
import type { Section } from '../lib/nav';

const icons = { all: SquaresFour, components: PuzzlePiece, animations: Sparkle, backgrounds: Image } as const;

export function SectionIcon({ section }: { section: Section }) {
  const Icon = icons[section];
  return <Icon aria-hidden />;
}
