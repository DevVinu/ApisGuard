export type GatePosition = 'OPEN' | 'GUARD_MODE' | 'CLOSED';
export type ControlMode = 'AUTO' | 'MANUAL';
export type CommandAckStatus = 'idle' | 'pending' | 'acknowledged' | 'failed';

export interface GateState {
  position: GatePosition;
  angle: number;
  updatedAt?: number;
  ackStatus?: CommandAckStatus;
  commandId?: string;
}

export interface SyrupDispenserState {
  isDispensing: boolean;
  mode: ControlMode;
  durationSec: number;
  dispenseUntil?: number;
  lastDispensedAt: string | null;
  ackStatus?: CommandAckStatus;
  commandId?: string;
}

export interface MistSprayerState {
  isSpraying: boolean;
  mode: ControlMode;
  durationSec: number;
  cooldownSec: number;
  sprayUntil?: number;
  lastSprayedAt: string | null;
  ackStatus?: CommandAckStatus;
  commandId?: string;
}

export interface ActuatorState {
  entranceGate: GateState;
  syrupDispenser: SyrupDispenserState;
  mistSprayer: MistSprayerState;
}
