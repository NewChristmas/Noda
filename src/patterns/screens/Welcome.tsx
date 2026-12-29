import { useState } from 'react';
import { ArrowsLeftRight, Lock, ShieldCheck } from 'lucevias';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { PageDots } from '../../components/PageDots/PageDots';
import { PaymentCard } from '../../components/PaymentCard/PaymentCard';
import { ProgressCircle } from '../../components/Progress/Progress';
import { AppScreen } from './parts';

const slides = [
  {
    title: 'Money moves in seconds',
    text: 'Send it to a phone number. No account details, no fees between friends.',
    media: (
      <div className="flex items-center gap-16">
        <Avatar name="Aleksey Kolesnikov" size={96} color="blue" />
        <ArrowsLeftRight aria-hidden className="size-24 text-icon-secondary" />
        <Avatar name="Maria Sokolova" size={96} color="orange" />
      </div>
    ),
  },
  {
    title: 'See where it goes',
    text: 'Payments sort themselves, and a budget warns you before it runs out.',
    media: (
      <div className="flex w-full max-w-320 flex-col gap-20 rounded-(--shape-card-container) bg-secondary p-20">
        {[
          { name: 'Food', left: '$180 left', value: 64 },
          { name: 'Transport', left: '$22 left', value: 85 },
          { name: 'Fun', left: '$140 left', value: 30 },
        ].map((b) => (
          <div key={b.name} className="flex items-center gap-12">
            <ProgressCircle aria-label={`${b.name} budget`} value={b.value} showValueLabel />
            <span className="flex-1 text-p1">{b.name}</span>
            <span className="text-p2 text-secondary">{b.left}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'You hold the keys',
    text: 'Freeze a card in one tap. Nobody pays without your face or your passcode.',
    media: (
      <div className="flex flex-col items-center gap-16">
        <PaymentCard label="Everyday" number="4000 0012 3456 4417" holder="Aleksey Kolesnikov" isFrozen width={280} />
        <div className="flex flex-wrap justify-center gap-8">
          <Badge startContent={<Lock />}>Frozen by you</Badge>
          <Badge color="success" startContent={<ShieldCheck />}>
            Protected
          </Badge>
        </div>
      </div>
    ),
  },
];

/** Both ways in are on every slide: nobody has to read the tour to start. */
export function Welcome({ onSignUp, onSignIn }: { onSignUp?: () => void; onSignIn?: () => void }) {
  const [page, setPage] = useState(0);
  const slide = slides[page];
  return (
    <AppScreen>
      <section aria-label="About the app" className="flex flex-1 flex-col justify-center gap-32">
        <div key={page} className="flex h-260 items-center justify-center enter-rise">
          {slide.media}
        </div>
        <div aria-live="polite" className="flex min-h-112 flex-col gap-8 text-center">
          <h1 className="m-0 font-heading text-h3">{slide.title}</h1>
          <p className="m-0 text-p1 text-secondary">{slide.text}</p>
        </div>
        <div className="flex justify-center">
          <PageDots count={slides.length} page={page} onPageChange={setPage} size="md" aria-label="Slides" />
        </div>
      </section>
      <div className="flex flex-col gap-8">
        <Button size="lg" fullWidth onPress={onSignUp}>
          Create account
        </Button>
        <Button size="lg" variant="secondary" fullWidth onPress={onSignIn}>
          I have an account
        </Button>
      </div>
    </AppScreen>
  );
}
