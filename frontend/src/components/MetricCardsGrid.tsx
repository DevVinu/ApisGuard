// Responsive 2x2 mobile / 4-column desktop grid rendering the 4 main sensor KPI cards.
import React from 'react';
import type { HiveSettings, TelemetryMetrics } from '../types/telemetry';
import { BeeTrafficCard } from './BeeTrafficCard';
import { BroodTempCard } from './BroodTempCard';
import { MotionSecurityCard } from './MotionSecurityCard';
import { WeightCard } from './WeightCard';

interface MetricCardsGridProps {
  metrics: TelemetryMetrics;
  settings: HiveSettings;
}

export const MetricCardsGrid: React.FC<MetricCardsGridProps> = ({ metrics, settings }) => {
  return (
    <section id="metrics" className="scroll-mt-24">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <BroodTempCard
          temperature={metrics.temperature}
          humidity={metrics.humidity}
          minTemp={settings.minTempThreshold}
          maxTemp={settings.maxTempThreshold}
          minHumidity={settings.minHumidityThreshold}
          maxHumidity={settings.maxHumidityThreshold}
        />
        <WeightCard
          weightKg={metrics.weightKg}
          dailyDeltaKg={metrics.dailyWeightDeltaKg}
          harvestReady={metrics.weightKg >= settings.harvestWeightKg}
          harvestTargetKg={settings.harvestWeightKg}
          rapidLossKg={settings.rapidWeightLossKg}
        />
        <BeeTrafficCard
          beesIn={metrics.beesIn}
          beesOut={metrics.beesOut}
          minBeeTraffic={settings.minBeeTraffic}
        />
        <MotionSecurityCard
          motion={metrics.motion}
          tamperTiltDeg={settings.tamperTiltDeg}
          fallTiltDeg={settings.fallTiltDeg}
        />
      </div>
    </section>
  );
};
