// Reusable Looseleaf confirmation modal for destructive actions (Clear Logs, Clear Data).
import React, { useEffect } from 'react';
import { Icon } from '@iconify/react';
import { InkFrame } from './InkFrame';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <div
        className="relative isolate w-full max-w-sm ll-paper p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <InkFrame seed={850} strokeWidth={1.8} doublePass className="text-[var(--ll-ink)]" />

        <div className="flex items-start gap-2.5">
          <Icon icon="lucide:alert-triangle" className="w-5 h-5 text-[var(--ll-red)] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 id="confirm-dialog-title" className="font-hand text-lg font-bold text-[var(--ll-ink)]">
              {title}
            </h3>
            <p className="text-xs text-[var(--ll-ink-muted)] leading-relaxed">{description}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-1.5 rounded-md bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] text-xs font-semibold text-[var(--ll-ink)] hover:bg-[var(--ll-paper-shade)]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="relative isolate px-3 py-1.5 bg-[var(--ll-sticky-pink)] text-[var(--ll-red)] text-xs font-bold ll-btn"
          >
            <InkFrame seed={851} strokeWidth={1.3} className="text-[var(--ll-red)]" />
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
