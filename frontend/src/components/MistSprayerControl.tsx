// Controls the Mist Sprayer deterrent pump (CH2) AUTO/MANUAL mode and safe burst trigger.
import React from 'react';
import { Icon } from '@iconify/react';
import type { ControlMode, MistSprayerState } from '../types/actuator';
import { formatTimeShort } from '../utils/formatters';
import { InkFrame } from './InkFrame';

interface MistSprayerControlProps {
  mist: MistSprayerState;
  onToggleMode: (mode: ControlMode) => void;
  onTriggerSpray: () => void;
}

export const MistSprayerControl: React.FC<MistSprayerControlProps> = ({
  mist,
  onToggleMode,
  onTriggerSpray,
}) => {
  const isAuto = mist.mode === 'AUTO';

  return (
    <div className="p-4 bg-[var(--ll-slip)] border-2 border-dashed border-[var(--ll-pencil-mark)]/60 rounded-lg space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon icon="lucide:spray-can" className="w-4 h-4 text-[var(--ll-marker)]" />
          <span className="font-hand text-base font-bold text-[var(--ll-ink)]">
            Mist Sprayer Deterrent
          </span>
          {mist.ackStatus === 'pending' && (
            <span className="px-1.5 py-0.5 rounded bg-[var(--ll-sticky-yellow)] text-[10px] font-bold text-[var(--ll-ink)]">
              Pending
            </span>
          )}
          {mist.ackStatus === 'acknowledged' && (
            <span className="px-1.5 py-0.5 rounded bg-[var(--ll-sticky-green)] text-[10px] font-bold text-[var(--ll-green)]">
              Ack
            </span>
          )}
          {mist.ackStatus === 'failed' && (
            <span className="px-1.5 py-0.5 rounded bg-[var(--ll-sticky-pink)] text-[10px] font-bold text-[var(--ll-red)]">
              Timeout
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleMode(isAuto ? 'MANUAL' : 'AUTO')}
          className={`relative isolate inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold ll-btn ${
            isAuto
              ? 'bg-[var(--ll-sticky-green)] text-[var(--ll-green)]'
              : 'bg-[var(--ll-paper)] text-[var(--ll-ink-muted)]'
          }`}
        >
          <InkFrame seed={361} strokeWidth={1.3} className="text-[var(--ll-ink)]" />
          <Icon
            icon={isAuto ? 'lucide:check-circle-2' : 'lucide:circle'}
            className="w-3.5 h-3.5"
          />
          Auto-Deter: {isAuto ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[11px] text-[var(--ll-ink-muted)] leading-snug">
          Fires a fine water mist burst for {mist.durationSec}s (with {mist.cooldownSec}s cooldown)
          when invading insects are detected.
          {mist.lastSprayedAt && ` Last sprayed: ${formatTimeShort(mist.lastSprayedAt)}.`}
        </p>

        <button
          type="button"
          disabled={mist.isSpraying}
          onClick={onTriggerSpray}
          className={`relative isolate inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold shrink-0 ll-btn ${
            mist.isSpraying
              ? 'bg-[var(--ll-sticky-yellow)] text-[var(--ll-ink-muted)] cursor-wait'
              : 'bg-[var(--ll-marker)] text-white hover:opacity-95'
          }`}
        >
          <InkFrame seed={362} strokeWidth={1.6} className="text-[var(--ll-ink)]" />
          <Icon
            icon={mist.isSpraying ? 'lucide:loader-2' : 'lucide:cloud-drizzle'}
            className={`w-4 h-4 ${mist.isSpraying ? 'animate-spin' : ''}`}
          />
          {mist.isSpraying ? 'Spraying...' : 'Trigger Mist'}
        </button>
      </div>
    </div>
  );
};
