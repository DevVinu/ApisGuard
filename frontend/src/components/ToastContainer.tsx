// Lightweight floating toast notifications for Firebase errors, actuator commands, and confirmations.
import React from 'react';
import { Icon } from '@iconify/react';
import type { AppToast } from '../types/telemetry';
import { InkFrame } from './InkFrame';

interface ToastContainerProps {
  toasts: AppToast[];
  onDismiss: (id: string) => void;
}

const STYLE_MAP: Record<AppToast['type'], { bg: string; text: string; icon: string }> = {
  error: { bg: 'bg-[var(--ll-sticky-pink)]', text: 'text-[var(--ll-red)]', icon: 'lucide:alert-circle' },
  warning: { bg: 'bg-[var(--ll-sticky-yellow)]', text: 'text-[var(--ll-ink)]', icon: 'lucide:alert-triangle' },
  success: { bg: 'bg-[var(--ll-sticky-green)]', text: 'text-[var(--ll-green)]', icon: 'lucide:check-circle-2' },
  info: { bg: 'bg-[var(--ll-slip)]', text: 'text-[var(--ll-ink)]', icon: 'lucide:info' },
};

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 right-4 z-[60] flex flex-col gap-2 max-w-xs sm:max-w-sm pointer-events-none"
    >
      {toasts.map((toast, idx) => {
        const s = STYLE_MAP[toast.type];
        return (
          <div
            key={toast.id}
            className={`relative isolate pointer-events-auto flex items-start gap-2 px-3 py-2.5 text-xs font-semibold shadow-lg ${s.bg} ${s.text}`}
          >
            <InkFrame seed={820 + idx * 7} strokeWidth={1.4} className="text-[var(--ll-ink)]" />
            <Icon icon={s.icon} className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100 shrink-0"
            >
              <Icon icon="lucide:x" className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
