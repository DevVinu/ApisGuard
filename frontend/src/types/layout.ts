import type { ResponsiveLayouts } from 'react-grid-layout';

export type WidgetShape = 'sketch' | 'sharp' | 'rounded' | 'soft';
export type ButtonShape = 'sketch' | 'rounded' | 'square' | 'pill';
export type WidgetTone = 'paper' | 'yellow' | 'green' | 'pink' | 'blue';

export type OverviewWidgetId =
  | 'map'
  | 'climate'
  | 'weight'
  | 'traffic'
  | 'motion'
  | 'gate'
  | 'syrup'
  | 'charts';

export interface WidgetStyle {
  shape: WidgetShape;
  buttonShape?: ButtonShape;
  tone: WidgetTone;
  hidden?: boolean;
}

export interface WidgetMeta {
  id: OverviewWidgetId;
  label: string;
  isButtonTile?: boolean;
  seed: number;
}

export interface DashboardLayoutConfig {
  layouts: ResponsiveLayouts<'lg' | 'md' | 'sm'>;
  styles: Record<OverviewWidgetId, WidgetStyle>;
}

export const OVERVIEW_WIDGETS: Record<OverviewWidgetId, WidgetMeta> = {
  map: { id: 'map', label: 'GPS & Geofence Map', seed: 31 },
  climate: { id: 'climate', label: 'Hive Climate', seed: 32 },
  weight: { id: 'weight', label: 'Hive Weight', seed: 33 },
  traffic: { id: 'traffic', label: 'Bee Traffic', seed: 34 },
  motion: { id: 'motion', label: 'Motion & Tilt', seed: 35 },
  gate: { id: 'gate', label: 'Entrance Gate', isButtonTile: true, seed: 36 },
  syrup: { id: 'syrup', label: 'Sugar Syrup', isButtonTile: true, seed: 37 },
  charts: { id: 'charts', label: '24h Trends', isButtonTile: true, seed: 38 },
};

export const DEFAULT_WIDGET_STYLES: Record<OverviewWidgetId, WidgetStyle> = {
  map: { shape: 'sketch', tone: 'paper', hidden: false },
  climate: { shape: 'sketch', tone: 'paper', hidden: false },
  weight: { shape: 'sketch', tone: 'paper', hidden: false },
  traffic: { shape: 'sketch', tone: 'paper', hidden: false },
  motion: { shape: 'sketch', tone: 'paper', hidden: false },
  gate: { shape: 'sketch', buttonShape: 'sketch', tone: 'paper', hidden: false },
  syrup: { shape: 'sketch', buttonShape: 'sketch', tone: 'paper', hidden: false },
  charts: { shape: 'sketch', buttonShape: 'sketch', tone: 'paper', hidden: false },
};

export const DEFAULT_OVERVIEW_LAYOUTS: ResponsiveLayouts<'lg' | 'md' | 'sm'> = {
  lg: [
    { i: 'map', x: 0, y: 0, w: 12, h: 4, minW: 4, minH: 3 },
    { i: 'climate', x: 0, y: 4, w: 3, h: 2, minW: 2, minH: 2 },
    { i: 'weight', x: 3, y: 4, w: 3, h: 2, minW: 2, minH: 2 },
    { i: 'traffic', x: 6, y: 4, w: 3, h: 2, minW: 2, minH: 2 },
    { i: 'motion', x: 9, y: 4, w: 3, h: 2, minW: 2, minH: 2 },
    { i: 'gate', x: 0, y: 6, w: 4, h: 2, minW: 2, minH: 1 },
    { i: 'syrup', x: 4, y: 6, w: 4, h: 2, minW: 2, minH: 1 },
    { i: 'charts', x: 8, y: 6, w: 4, h: 2, minW: 2, minH: 1 },
  ],
  md: [
    { i: 'map', x: 0, y: 0, w: 8, h: 4, minW: 4, minH: 3 },
    { i: 'climate', x: 0, y: 4, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'weight', x: 4, y: 4, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'traffic', x: 0, y: 6, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'motion', x: 4, y: 6, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'gate', x: 0, y: 8, w: 3, h: 2, minW: 2, minH: 1 },
    { i: 'syrup', x: 3, y: 8, w: 3, h: 2, minW: 2, minH: 1 },
    { i: 'charts', x: 6, y: 8, w: 2, h: 2, minW: 2, minH: 1 },
  ],
  sm: [
    { i: 'map', x: 0, y: 0, w: 4, h: 4, minW: 2, minH: 3 },
    { i: 'climate', x: 0, y: 4, w: 2, h: 2, minW: 2, minH: 2 },
    { i: 'weight', x: 2, y: 4, w: 2, h: 2, minW: 2, minH: 2 },
    { i: 'traffic', x: 0, y: 6, w: 2, h: 2, minW: 2, minH: 2 },
    { i: 'motion', x: 2, y: 6, w: 2, h: 2, minW: 2, minH: 2 },
    { i: 'gate', x: 0, y: 8, w: 4, h: 1, minW: 2, minH: 1 },
    { i: 'syrup', x: 0, y: 9, w: 4, h: 1, minW: 2, minH: 1 },
    { i: 'charts', x: 0, y: 10, w: 4, h: 1, minW: 2, minH: 1 },
  ],
};

export const DEFAULT_DASHBOARD_CONFIG: DashboardLayoutConfig = {
  layouts: DEFAULT_OVERVIEW_LAYOUTS,
  styles: DEFAULT_WIDGET_STYLES,
};
