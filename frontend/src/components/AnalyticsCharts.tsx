// Tabbed analytics panel with time-range sorting dropdown, CSV report download, and Clear Data action.
import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import type { HistoricalPoint, HistoryGranularity, HiveSettings, ThermalProbes } from '../types/telemetry';
import { ConfirmDialog } from './ConfirmDialog';
import { ClimateLineChart } from './ClimateLineChart';
import { HiveHeatMap2D } from './HiveHeatMap2D';
import { InkFrame } from './InkFrame';
import { WeightAreaChart } from './WeightAreaChart';

interface AnalyticsChartsProps {
  history: HistoricalPoint[];
  thermalProbes: ThermalProbes | null;
  settings: HiveSettings;
  onSaveSettings: (next: Partial<HiveSettings>) => Promise<boolean>;
  isLoading: boolean;
  theme: 'dark' | 'light';
  range: HistoryGranularity;
  onChangeRange: (range: HistoryGranularity) => void;
  onClearHistory: () => void;
}

type ChartTab = 'temp-humidity' | 'heatmap-2d' | 'weight';

const RANGE_OPTIONS: Array<{ value: HistoryGranularity; label: string }> = [
  { value: 'seconds', label: 'Seconds' },
  { value: 'minutes', label: 'Minutes' },
  { value: 'hourly', label: 'Hourly' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  history,
  thermalProbes,
  settings,
  onSaveSettings,
  isLoading,
  theme,
  range,
  onChangeRange,
  onClearHistory,
}) => {
  const [activeTab, setActiveTab] = useState<ChartTab>('temp-humidity');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleExportReport = () => {
    if (history.length === 0) return;
    const headers = [
      'Timestamp',
      'Label',
      'Temperature (C)',
      'Humidity (%)',
      'Top Probe (C)',
      'Middle Probe (C)',
      'Bottom Probe (C)',
      'Weight (kg)',
      'Bees In',
      'Bees Out',
    ];
    const rows = history.map((p) =>
      [
        p.recordedAt,
        `"${p.label}"`,
        p.temperature.toFixed(2),
        p.humidity.toFixed(1),
        p.tempTop.toFixed(2),
        p.tempMiddle.toFixed(2),
        p.tempBottom.toFixed(2),
        p.weightKg.toFixed(2),
        p.beesIn,
        p.beesOut,
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `apisguard-report-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="relative isolate ll-paper p-4 space-y-4 transition-colors">
      <InkFrame seed={410} strokeWidth={1.8} doublePass className="text-[var(--ll-ink)]" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-hand font-bold text-[var(--ll-ink)] flex items-center gap-2 text-lg sm:text-xl">
          <Icon icon="lucide:trending-up" className="w-4 h-4 text-[var(--ll-marker)]" />
          Trends &amp; Thermal Map
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-[var(--ll-paper-shade)] p-1 text-xs border border-[var(--ll-pencil-mark)]">
            <button
              type="button"
              onClick={() => setActiveTab('temp-humidity')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors ${
                activeTab === 'temp-humidity'
                  ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                  : 'text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)]'
              }`}
            >
              <Icon icon="lucide:thermometer" className="w-3.5 h-3.5" />
              Temp &amp; Humidity
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('heatmap-2d')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors ${
                activeTab === 'heatmap-2d'
                  ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                  : 'text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)]'
              }`}
            >
              <Icon icon="lucide:flame" className="w-3.5 h-3.5" />
              2D Heat Map
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('weight')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors ${
                activeTab === 'weight'
                  ? 'bg-[var(--ll-hi)] text-[var(--ll-ink)]'
                  : 'text-[var(--ll-ink-muted)] hover:text-[var(--ll-ink)]'
              }`}
            >
              <Icon icon="lucide:scale" className="w-3.5 h-3.5" />
              Weight Flow
            </button>
          </div>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            disabled={history.length === 0}
            title="Clear chart history"
            className="relative isolate inline-flex items-center gap-1 px-2.5 py-1.5 bg-[var(--ll-sticky-pink)] text-[var(--ll-red)] text-xs font-semibold ll-btn disabled:opacity-40"
          >
            <InkFrame seed={415} strokeWidth={1.2} className="text-[var(--ll-red)]" />
            <Icon icon="lucide:trash-2" className="w-3.5 h-3.5" />
            Clear Data
          </button>
        </div>
      </div>

      {/* Time Granularity Dropdown + Report Export */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-dashed border-[var(--ll-pencil-mark)]/50">
        <div className="flex items-center gap-2">
          <label
            htmlFor="chart-range-select"
            className="text-xs font-medium text-[var(--ll-ink-muted)]"
          >
            Group by:
          </label>
          <select
            id="chart-range-select"
            value={range}
            onChange={(e) => onChangeRange(e.target.value as HistoryGranularity)}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--ll-slip)] text-[var(--ll-ink)] border border-[var(--ll-pencil-mark)] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--ll-marker)]"
          >
            {RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="text-[11px] text-[var(--ll-ink-muted)]">
            ({history.length} data point{history.length === 1 ? '' : 's'})
          </span>
        </div>

        <button
          type="button"
          onClick={handleExportReport}
          disabled={history.length === 0}
          title="Download CSV history report"
          className="relative isolate inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--ll-hi)]/80 hover:bg-[var(--ll-hi)] text-[var(--ll-ink)] text-xs font-semibold ll-btn disabled:opacity-40"
        >
          <InkFrame seed={418} strokeWidth={1.3} className="text-[var(--ll-ink)]" />
          <Icon icon="lucide:download" className="w-3.5 h-3.5" />
          Download Report (CSV)
        </button>
      </div>

      {isLoading ? (
        <div className="h-72 rounded-xl bg-[var(--ll-paper-shade)] animate-pulse flex items-center justify-center text-xs text-[var(--ll-ink-muted)]">
          Loading sensor trends...
        </div>
      ) : history.length === 0 && !thermalProbes ? (
        <div className="h-72 rounded-xl bg-[var(--ll-slip)] border border-dashed border-[var(--ll-pencil-mark)] flex flex-col items-center justify-center text-center p-4 gap-1.5">
          <Icon icon="lucide:bar-chart-2" className="w-6 h-6 text-[var(--ll-ink-muted)]" />
          <div className="font-hand text-base font-bold text-[var(--ll-ink)]">No Chart Data Yet</div>
          <p className="text-xs text-[var(--ll-ink-muted)]">
            Switch granularity or reload to repopulate preview telemetry.
          </p>
        </div>
      ) : activeTab === 'temp-humidity' ? (
        <ClimateLineChart data={history} theme={theme} />
      ) : activeTab === 'heatmap-2d' ? (
        <HiveHeatMap2D
          currentProbes={thermalProbes ?? { top: 0, middle: 0, bottom: 0 }}
          history={history}
          settings={settings}
          onSaveSettings={onSaveSettings}
        />
      ) : (
        <WeightAreaChart data={history} theme={theme} />
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear Chart History?"
        description="This permanently deletes all recorded telemetry history for this hive from Firebase."
        confirmLabel="Clear Data"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearHistory();
        }}
      />
    </section>
  );
};
