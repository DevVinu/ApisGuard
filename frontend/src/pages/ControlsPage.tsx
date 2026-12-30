// Controls page (/controls): remote controls for Entrance Gate servo, Sugar Syrup pump, and Mist Sprayer.
import React from 'react';
import { ActuatorControlPanel } from '../components/ActuatorControlPanel';
import type { ActuatorState, ControlMode, GatePosition } from '../types/actuator';

interface ControlsPageProps {
  actuators: ActuatorState;
  pendingAction: string | null;
  rapidWeightLossKg: number;
  onUpdateGate: (position: GatePosition) => void;
  onToggleSyrupMode: (mode: ControlMode) => void;
  onDispenseSyrup: () => void;
  onToggleMistMode: (mode: ControlMode) => void;
  onTriggerMist: () => void;
}

export const ControlsPage: React.FC<ControlsPageProps> = ({
  actuators,
  pendingAction,
  rapidWeightLossKg,
  onUpdateGate,
  onToggleSyrupMode,
  onDispenseSyrup,
  onToggleMistMode,
  onTriggerMist,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-script text-2xl sm:text-[1.7rem] font-bold text-[var(--ll-ink)] leading-none">
          Controls &amp; Automation
        </h1>
        <span className="text-xs text-[var(--ll-ink-muted)] font-medium">Remote Actuators</span>
      </div>

      <ActuatorControlPanel
        actuators={actuators}
        pendingAction={pendingAction}
        rapidWeightLossKg={rapidWeightLossKg}
        onUpdateGate={onUpdateGate}
        onToggleSyrupMode={onToggleSyrupMode}
        onDispenseSyrup={onDispenseSyrup}
        onToggleMistMode={onToggleMistMode}
        onTriggerMist={onTriggerMist}
      />
    </div>
  );
};
