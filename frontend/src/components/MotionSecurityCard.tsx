// Displays MPU6050 tilt angle and theft/fall security status.
import React from 'react';
import type { MotionState } from '../types/telemetry';
import { MetricCard } from './MetricCard';

interface MotionSecurityCardProps {
  motion: MotionState;
  tamperTiltDeg: number;
  fallTiltDeg: number;
}

export const MotionSecurityCard: React.FC<MotionSecurityCardProps> = ({
  motion,
  tamperTiltDeg,
  fallTiltDeg,
}) => {
  const isFall = motion.fallDetected || motion.tiltDeg >= fallTiltDeg;
  const isTheft = motion.theftAlert || motion.tiltDeg >= tamperTiltDeg;
  const isCritical = isFall || isTheft;
  const isTilted = motion.tiltDeg > Math.max(2, tamperTiltDeg * 0.5);
  const tone = isCritical ? 'rose' : isTilted ? 'amber' : 'emerald';
  const badgeText = isFall
    ? 'Fall!'
    : isTheft
      ? 'Theft!'
      : isTilted
        ? 'Tilted'
        : 'Secure';

  const progressPct = Math.min(100, (motion.tiltDeg / Math.max(10, fallTiltDeg)) * 100);

  return (
    <MetricCard
      title="Motion (MPU6050)"
      value={isCritical ? (isFall ? 'FALL' : 'TAMPER') : 'Stable'}
      secondaryText={`Tilt: ${motion.tiltDeg.toFixed(1)}°`}
      targetText={`Alert >= ${tamperTiltDeg.toFixed(0)}° / Fall >= ${fallTiltDeg.toFixed(0)}°`}
      icon="lucide:shield-alert"
      badgeText={badgeText}
      tone={tone}
      progressPct={progressPct}
    />
  );
};
