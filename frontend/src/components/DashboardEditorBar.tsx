// Edit toolbar & compact Style Inspector for customizing dashboard card layout, shapes, tones, and buttons.
import React from 'react';
import { Icon } from '@iconify/react';
import {
  OVERVIEW_WIDGETS,
  type ButtonShape,
  type OverviewWidgetId,
  type WidgetShape,
  type WidgetStyle,
  type WidgetTone,
} from '../types/layout';
import { InkFrame } from './InkFrame';

interface DashboardEditorBarProps {
  isEditing: boolean;
  isDirty: boolean;
  isSaving: boolean;
  saveMessage: string | null;
  selectedWidgetId: OverviewWidgetId | null;
  styles: Record<OverviewWidgetId, WidgetStyle>;
  onToggleEdit: () => void;
  onSave: () => void;
  onReset: () => void;
  onUpdateStyle: (id: OverviewWidgetId, patch: Partial<WidgetStyle>) => void;
  onRestoreWidget: (id: OverviewWidgetId) => void;
}

const CARD_SHAPES: { value: WidgetShape; label: string }[] = [
  { value: 'sketch', label: 'Sketch' },
  { value: 'sharp', label: 'Sharp' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'soft', label: 'Soft' },
];

const BUTTON_SHAPES: { value: ButtonShape; label: string }[] = [
  { value: 'sketch', label: 'Sketch' },
  { value: 'square', label: 'Square' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'pill', label: 'Pill' },
];

const TONES: { value: WidgetTone; label: string; swatch: string }[] = [
  { value: 'paper', label: 'Paper', swatch: 'bg-[var(--ll-card)]' },
  { value: 'yellow', label: 'Yellow', swatch: 'bg-[var(--ll-sticky-yellow)]' },
  { value: 'green', label: 'Green', swatch: 'bg-[var(--ll-sticky-green)]' },
  { value: 'pink', label: 'Pink', swatch: 'bg-[var(--ll-sticky-pink)]' },
  { value: 'blue', label: 'Blue', swatch: 'bg-[var(--ll-sticky-blue)]' },
];

export const DashboardEditorBar: React.FC<DashboardEditorBarProps> = ({
  isEditing,
  isDirty,
  isSaving,
  saveMessage,
  selectedWidgetId,
  styles,
  onToggleEdit,
  onSave,
  onReset,
  onUpdateStyle,
  onRestoreWidget,
}) => {
  const hiddenWidgets = (Object.keys(OVERVIEW_WIDGETS) as OverviewWidgetId[]).filter(
    (id) => styles[id]?.hidden
  );
  const selectedMeta = selectedWidgetId ? OVERVIEW_WIDGETS[selectedWidgetId] : null;
  const selectedStyle = selectedWidgetId ? styles[selectedWidgetId] : null;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleEdit}
            className={`relative isolate inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ll-btn ${
              isEditing
                ? 'bg-[var(--ll-marker)] text-white'
                : 'bg-[var(--ll-slip)] text-[var(--ll-ink)]'
            }`}
          >
            <InkFrame seed={801} strokeWidth={1.3} className="text-[var(--ll-ink)]" />
            <Icon icon={isEditing ? 'lucide:check' : 'lucide:layout-dashboard'} className="w-3.5 h-3.5" />
            {isEditing ? 'Done Editing' : 'Customize Layout'}
          </button>

          {isEditing && (
            <>
              <button
                type="button"
                onClick={onSave}
                disabled={isSaving}
                className={`relative isolate inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ll-btn disabled:opacity-60 ${
                  isDirty
                    ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                    : 'bg-[var(--ll-paper)] text-[var(--ll-ink-soft)]'
                }`}
              >
                <InkFrame seed={802} strokeWidth={1.3} className="text-[var(--ll-ink)]" />
                <Icon icon="lucide:save" className="w-3.5 h-3.5" />
                {isSaving ? 'Saving...' : isDirty ? 'Save Layout *' : 'Saved'}
              </button>

              <button
                type="button"
                onClick={onReset}
                className="relative isolate inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--ll-paper)] text-xs font-semibold text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)] ll-btn"
              >
                <InkFrame seed={803} strokeWidth={1.2} className="text-[var(--ll-ink)]" />
                <Icon icon="lucide:rotate-ccw" className="w-3.5 h-3.5" />
                Reset
              </button>
            </>
          )}

          {saveMessage && (
            <span className="text-xs font-semibold text-[var(--ll-green)]">{saveMessage}</span>
          )}
        </div>

        {isEditing && (
          <span className="text-[11px] text-[var(--ll-ink-muted)]">
            Drag handles to move · Pull corners to resize · Click a card to style
          </span>
        )}
      </div>

      {isEditing && (
        <div className="relative isolate ll-paper p-3 space-y-2.5">
          <InkFrame seed={804} strokeWidth={1.4} className="text-[var(--ll-ink)]" />

          {selectedMeta && selectedStyle ? (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              <div className="font-hand font-bold text-sm text-[var(--ll-ink)]">
                Editing: <span className="text-[var(--ll-marker)]">{selectedMeta.label}</span>
              </div>

              {selectedMeta.isButtonTile ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[var(--ll-ink-muted)]">
                    Button Shape:
                  </span>
                  {BUTTON_SHAPES.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        onUpdateStyle(selectedMeta.id, { buttonShape: opt.value })
                      }
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold transition-colors ${
                        (selectedStyle.buttonShape ?? 'sketch') === opt.value
                          ? 'bg-[var(--ll-marker)] text-white border-[var(--ll-ink)]'
                          : 'bg-[var(--ll-slip)] text-[var(--ll-ink)] border-[var(--ll-pencil-mark)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[var(--ll-ink-muted)]">
                    Card Shape:
                  </span>
                  {CARD_SHAPES.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdateStyle(selectedMeta.id, { shape: opt.value })}
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold transition-colors ${
                        selectedStyle.shape === opt.value
                          ? 'bg-[var(--ll-marker)] text-white border-[var(--ll-ink)]'
                          : 'bg-[var(--ll-slip)] text-[var(--ll-ink)] border-[var(--ll-pencil-mark)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[var(--ll-ink-muted)]">Color:</span>
                {TONES.map((tone) => (
                  <button
                    key={tone.value}
                    type="button"
                    title={tone.label}
                    onClick={() => onUpdateStyle(selectedMeta.id, { tone: tone.value })}
                    className={`w-5 h-5 rounded-full border-2 ${tone.swatch} ${
                      selectedStyle.tone === tone.value
                        ? 'border-[var(--ll-marker)] scale-110'
                        : 'border-[var(--ll-pencil-mark)]'
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="text-xs text-[var(--ll-ink-muted)]">
              Click any card or button tile below to change its <strong>shape</strong> and{' '}
              <strong>color</strong>.
            </div>
          )}

          {hiddenWidgets.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-dashed border-[var(--ll-pencil-mark)] text-[11px]">
              <span className="font-semibold text-[var(--ll-ink-muted)]">Hidden widgets:</span>
              {hiddenWidgets.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onRestoreWidget(id)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--ll-slip)] border border-[var(--ll-pencil-mark)] text-[var(--ll-ink)] hover:border-[var(--ll-marker)] font-semibold"
                >
                  <Icon icon="lucide:plus" className="w-3 h-3 text-[var(--ll-marker)]" />
                  {OVERVIEW_WIDGETS[id].label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
