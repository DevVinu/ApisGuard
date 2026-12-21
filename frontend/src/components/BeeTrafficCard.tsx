// Displays 2x IR sensor bee entry/exit counts and net inside-hive activity.
import React from 'react';
import { MetricCard } from './MetricCard';

interface BeeTrafficCardProps {
  beesIn: number;
  beesOut: number;
  minBeeTraffic: number;
}

export const BeeTrafficCard: React.FC<BeeTrafficCardProps> = ({
  beesIn,
  beesOut,
  minBeeTraffic,
}) => {
  const total = beesIn + beesOut;
  const netInside = beesIn - beesOut;
  const progressPct =
    minBeeTraffic > 0
      ? Math.min(100, (total / minBeeTraffic) * 100)
      : total > 0
        ? (beesIn / total) * 100
        : 50;
  const badgeText = total === 0 ? 'Quiet' : total >= minBeeTraffic ? 'Active' : 'Low';
  const tone = total >= minBeeTraffic || minBeeTraffic === 0 ? 'sky' : 'amber';

  return (
    <MetricCard
      title="Bee Traffic (2x IR)"
      value={`${beesIn} / ${beesOut}`}
      secondaryText={`In: ${beesIn}  Out: ${beesOut}`}
      targetText={`Net: ${netInside >= 0 ? '+' : ''}${netInside} · Goal ${minBeeTraffic}`}
      icon="lucide:arrow-left-right"
      badgeText={badgeText}
      tone={tone}
      progressPct={progressPct}
    />
  );
};
