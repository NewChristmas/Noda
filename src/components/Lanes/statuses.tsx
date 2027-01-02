import type { ReactNode } from 'react';
import { CheckCircle, CircleDashed, CircleNotch, Hand, Pause, WarningCircle } from 'lucevias';
import type { MessageKey } from '../../locales/types';
import type { LanesStatus } from './Lanes';

type StatusMessage = Extract<MessageKey, `lanes.${LanesStatus}`>;

export const statuses: Record<LanesStatus, { icon: ReactNode; label: StatusMessage; bar: string; tint: string }> = {
  planned: {
    icon: <CircleDashed />,
    label: 'lanes.planned',
    bar: 'border border-dashed border-primary bg-primary text-secondary',
    tint: 'text-icon-secondary',
  },
  running: {
    icon: <CircleNotch className="animate-spin motion-reduce:animate-none" />,
    label: 'lanes.running',
    bar: 'bg-status-info-muted text-primary',
    tint: 'text-status-info',
  },
  waiting: {
    icon: <Hand />,
    label: 'lanes.waiting',
    bar: 'bg-status-warning-muted text-primary',
    tint: 'text-primary',
  },
  paused: { icon: <Pause />, label: 'lanes.paused', bar: 'bg-accent-muted text-primary', tint: 'text-icon-secondary' },
  complete: {
    icon: <CheckCircle />,
    label: 'lanes.complete',
    bar: 'bg-accent-muted text-primary',
    tint: 'text-icon-secondary',
  },
  error: {
    icon: <WarningCircle />,
    label: 'lanes.error',
    bar: 'bg-status-danger-muted text-primary',
    tint: 'text-primary',
  },
};
