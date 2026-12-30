// Pure validation helpers for hive threshold settings.
export interface ThresholdInput {
  minTemp: number;
  maxTemp: number;
  minHumidity: number;
  maxHumidity: number;
  heatMapMinTemp: number;
  heatMapIdealLowTemp: number;
  heatMapIdealHighTemp: number;
  heatMapHotTemp: number;
  tamperTiltDeg: number;
  fallTiltDeg: number;
  geofenceRadiusMeters?: number;
  lowBatteryPct?: number;
}

export function validateThresholds(input: ThresholdInput): string | null {
  if (input.minTemp >= input.maxTemp) {
    return 'Min temp must be below Max temp';
  }
  if (input.minHumidity >= input.maxHumidity) {
    return 'Min humidity must be below Max humidity';
  }
  if (input.minHumidity < 0 || input.maxHumidity > 100) {
    return 'Humidity thresholds must be between 0% and 100%';
  }
  if (
    !(
      input.heatMapMinTemp < input.heatMapIdealLowTemp &&
      input.heatMapIdealLowTemp < input.heatMapIdealHighTemp &&
      input.heatMapIdealHighTemp < input.heatMapHotTemp
    )
  ) {
    return 'Heat Map: Cool < Ideal Low < Ideal High < Hot';
  }
  if (input.tamperTiltDeg >= input.fallTiltDeg) {
    return 'Tamper tilt must be below Fall tilt';
  }
  if (input.geofenceRadiusMeters !== undefined && input.geofenceRadiusMeters < 5) {
    return 'Geofence radius must be at least 5 m';
  }
  if (
    input.lowBatteryPct !== undefined &&
    (input.lowBatteryPct < 1 || input.lowBatteryPct > 90)
  ) {
    return 'Low battery alert must be between 1% and 90%';
  }
  return null;
}
