// Wraps any dashboard widget with customizable card shape, tone, drag handle, and edit-mode controls.
import React from 'react';
import { Icon } from '@iconify/react';
import type { ButtonShape, WidgetMeta, WidgetShape, WidgetStyle, WidgetTone } from '../types/layout';
import { InkFrame } from './InkFrame';

interface WidgetShellProps {
  meta: WidgetMeta;
  styleConfig: WidgetStyle;
  isEditing: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onHide: () => void;
  children: React.ReactNode;
}

const TONE_BG: Record<WidgetTone, string> = {
  paper: 'bg-[var(--ll-card)]',
  yellow: 'bg-[var(--ll-sticky-yellow)]',
  green: 'bg-[var(--ll-sticky-green)]',
  pink: 'bg-[var(--ll-sticky-pink)]',
  blue: 'bg-[var(--ll-sticky-blue)]',
};

const SHAPE_CLASS: Record<WidgetShape, string> = {
  sketch: 'rounded-none',
  sharp: 'rounded-none border-[1.75px] border-[var(--ll-ink)] shadow-sm',
  rounded: 'rounded-xl border-[1.75px] border-[var(--ll-ink)] shadow-sm',
  soft: 'rounded-3xl border-[1.75px] border-[var(--ll-ink)] shadow-sm',
};

export function getButtonShapeClass(shape: ButtonShape = 'sketch'): string {
  switch (shape) {
    case 'pill':
      return 'rounded-full border-[1.6px] border-[var(--ll-ink)]';
    case 'rounded':
      return 'rounded-xl border-[1.6px] border-[var(--ll-ink)]';
    case 'square':
      return 'rounded-none border-[1.6px] border-[var(--ll-ink)]';
    case 'sketch':
    default:
      return 'rounded-none';
  }
}

export const WidgetShell: React.FC<WidgetShellProps> = ({
  meta,
  styleConfig,
  isEditing,
  isSelected,
  onSelect,
  onHide,
  children,
}) => {
  const effectiveShape = meta.isButtonTile && styleConfig.buttonShape
    ? styleConfig.buttonShape === 'pill'
      ? 'soft'
      : styleConfig.buttonShape === 'square'
        ? 'sharp'
        : styleConfig.buttonShape
    : styleConfig.shape;

  const isSketch = effectiveShape === 'sketch';
  const radiusClass =
    meta.isButtonTile && styleConfig.buttonShape === 'pill'
      ? 'rounded-full border-[1.75px] border-[var(--ll-ink)] shadow-sm'
      : SHAPE_CLASS[effectiveShape];

  return (
    <div
      onClick={(e) => {
        if (!isEditing) return;
        e.stopPropagation();
        onSelect();
      }}
      className={`relative isolate w-full h-full flex flex-col overflow-hidden transition-shadow ${TONE_BG[styleConfig.tone]} ${radiusClass} ${
        isEditing
          ? isSelected
            ? 'ring-2 ring-[var(--ll-marker)] ring-offset-1 ring-offset-transparent cursor-pointer'
            : 'ring-1 ring-dashed ring-[var(--ll-pencil-mark)] hover:ring-[var(--ll-marker)] cursor-pointer'
          : ''
      }`}
    >
      {isSketch && (
        <InkFrame
          seed={meta.seed}
          strokeWidth={1.6}
          className="text-[var(--ll-ink)] z-10"
        />
      )}

      {isEditing && (
        <div className="ag-drag-handle absolute top-1.5 left-1.5 right-1.5 z-30 flex items-center justify-between gap-1 px-2 py-0.5 rounded-full bg-[var(--ll-paper)]/95 border border-[var(--ll-pencil-mark)] text-[10px] font-bold text-[var(--ll-ink)] cursor-grab active:cursor-grabbing shadow-sm select-none">
          <span className="inline-flex items-center gap-1 truncate">
            <Icon icon="lucide:grip-vertical" className="w-3 h-3 text-[var(--ll-marker)] shrink-0" />
            <span className="truncate">{meta.label}</span>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onHide();
            }}
            title={`Hide ${meta.label}`}
            className="p-0.5 rounded-full hover:bg-[var(--ll-sticky-pink)] text-[var(--ll-ink-muted)] hover:text-[var(--ll-red)] transition-colors"
          >
            <Icon icon="lucide:eye-off" className="w-3 h-3" />
          </button>
        </div>
      )}

      <div
        className={`ag-widget-content flex-1 min-h-0 flex flex-col overflow-auto ${
          isEditing ? 'pointer-events-none opacity-95 pt-6' : ''
        }`}
      >
        {children}
      </div>
    </div>
  );
};
