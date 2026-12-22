// Displays 5 kg HX711 hive weight, 24h delta, and configurable harvest/drop thresholds.
import React from 'react';
import { LOAD_CELL_MAX_KG } from '../data/hiveDefaults';
import { formatSignedWeight, formatWeight } from '../utils/formatters';
import { MetricCard } from './MetricCard';

interface WeightCardProps {
  weightKg: number;
  dailyDeltaKg: number;
  harvestReady: boolean;
  harvestTargetKg: number;
  rapidLossKg: number;
}

export const WeightCard: React.FC<WeightCardProps> = ({
  weightKg,
  dailyDeltaKg,
  harvestReady,
  harvestTargetKg,
  rapidLossKg,
}) => {
  const isRapidLoss = dailyDeltaKg <= -rapidLossKg;
  const tone = isRapidLoss ? 'rose' : harvestReady ? 'emerald' : 'amber';
  const badgeText = isRapidLoss
    ? 'Rapid Loss'
    : harvestReady
      ? 'Harvest Ready'
      : `${formatSignedWeight(dailyDeltaKg)} today`;

  const progressPct = (weightKg / LOAD_CELL_MAX_KG) * 100;

  return (
    <MetricCard
      title="Hive Weight (5kg)"
      value={formatWeight(weightKg)}
      secondaryText={`24h change: ${formatSignedWeight(dailyDeltaKg)}`}
      targetText={
        isRapidLoss
          ? 'Low store — syrup feed'
          : harvestReady
            ? 'Ready to harvest!'
            : `Harvest: >= ${harvestTargetKg.toFixed(2)} kg`
      }
      icon="lucide:scale"
      badgeText={badgeText}
      tone={tone}
      progressPct={progressPct}
    />
  );
};
