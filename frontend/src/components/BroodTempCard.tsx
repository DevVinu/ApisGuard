// Displays DHT22 hive temperature & humidity with configurable threshold status badge.
import React from 'react';
import { formatTemp } from '../utils/formatters';
import { MetricCard } from './MetricCard';

interface BroodTempCardProps {
  temperature: number;
  humidity: number;
  minTemp: number;
  maxTemp: number;
  minHumidity: number;
  maxHumidity: number;
}

export const BroodTempCard: React.FC<BroodTempCardProps> = ({
  temperature,
  humidity,
  minTemp,
  maxTemp,
  minHumidity,
  maxHumidity,
}) => {
  const isOverheat = temperature > maxTemp;
  const isTooCold = temperature < minTemp;
  const isHumHigh = humidity > maxHumidity;
  const isHumLow = humidity < minHumidity;
  const tone =
    isOverheat || isTooCold ? 'rose' : isHumHigh || isHumLow ? 'amber' : 'emerald';
  const badgeText = isOverheat
    ? 'High Temp'
    : isTooCold
      ? 'Low Temp'
      : isHumHigh
        ? 'Humid'
        : isHumLow
          ? 'Dry'
          : 'Ideal';

  const progressPct = ((temperature - 25) / 15) * 100;

  return (
    <MetricCard
      title="Hive Climate (DHT22)"
      value={formatTemp(temperature)}
      secondaryText={`Humidity: ${humidity.toFixed(0)}% (${minHumidity.toFixed(0)}–${maxHumidity.toFixed(0)}%)`}
      targetText={`Safe: ${minTemp.toFixed(0)}–${maxTemp.toFixed(0)} °C`}
      icon="lucide:thermometer"
      badgeText={badgeText}
      tone={tone}
      progressPct={progressPct}
    />
  );
};
