// Persists per-user customizable dashboard layouts & card/button styles in localStorage + Firebase RTDB.
import { useCallback, useEffect, useState } from 'react';
import { onValue, ref, set } from 'firebase/database';
import type { ResponsiveLayouts } from 'react-grid-layout';
import { db } from '../services/firebase';
import {
  DEFAULT_DASHBOARD_CONFIG,
  DEFAULT_OVERVIEW_LAYOUTS,
  DEFAULT_WIDGET_STYLES,
  type DashboardLayoutConfig,
  type OverviewWidgetId,
  type WidgetStyle,
} from '../types/layout';

function storageKey(userId: string) {
  return `apisguard:dashboard-layout:${userId}`;
}

function mergeWithDefaults(raw: Partial<DashboardLayoutConfig> | null): DashboardLayoutConfig {
  if (!raw) return DEFAULT_DASHBOARD_CONFIG;
  return {
    layouts: {
      lg: raw.layouts?.lg?.length ? raw.layouts.lg : DEFAULT_OVERVIEW_LAYOUTS.lg,
      md: raw.layouts?.md?.length ? raw.layouts.md : DEFAULT_OVERVIEW_LAYOUTS.md,
      sm: raw.layouts?.sm?.length ? raw.layouts.sm : DEFAULT_OVERVIEW_LAYOUTS.sm,
    },
    styles: {
      ...DEFAULT_WIDGET_STYLES,
      ...(raw.styles ?? {}),
    },
  };
}

export function useDashboardLayout(userId: string | null) {
  const [config, setConfig] = useState<DashboardLayoutConfig>(DEFAULT_DASHBOARD_CONFIG);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Instant load from localStorage, then subscribe to Firebase RTDB for cross-device sync
  useEffect(() => {
    if (!userId) {
      setConfig(DEFAULT_DASHBOARD_CONFIG);
      setIsDirty(false);
      return;
    }

    try {
      const cached = window.localStorage.getItem(storageKey(userId));
      if (cached) {
        setConfig(mergeWithDefaults(JSON.parse(cached) as Partial<DashboardLayoutConfig>));
      }
    } catch {
      // Ignore malformed cache
    }

    const layoutRef = ref(db, `users/${userId}/dashboardLayout`);
    const unsubscribe = onValue(
      layoutRef,
      (snap) => {
        const val = snap.val() as Partial<DashboardLayoutConfig> | null;
        if (val) {
          const merged = mergeWithDefaults(val);
          setConfig(merged);
          try {
            window.localStorage.setItem(storageKey(userId), JSON.stringify(merged));
          } catch {
            // Ignore storage quota errors
          }
          setIsDirty(false);
        }
      },
      (err) => {
        console.error('Failed to read dashboard layout from Firebase:', err);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  const updateLayouts = useCallback((nextLayouts: ResponsiveLayouts<'lg' | 'md' | 'sm'>) => {
    setConfig((prev) => ({
      ...prev,
      layouts: {
        lg: nextLayouts.lg ?? prev.layouts.lg,
        md: nextLayouts.md ?? prev.layouts.md,
        sm: nextLayouts.sm ?? prev.layouts.sm,
      },
    }));
    setIsDirty(true);
    setSaveMessage(null);
  }, []);

  const updateWidgetStyle = useCallback(
    (widgetId: OverviewWidgetId, patch: Partial<WidgetStyle>) => {
      setConfig((prev) => ({
        ...prev,
        styles: {
          ...prev.styles,
          [widgetId]: {
            ...prev.styles[widgetId],
            ...patch,
          },
        },
      }));
      setIsDirty(true);
      setSaveMessage(null);
    },
    []
  );

  const toggleWidgetVisibility = useCallback((widgetId: OverviewWidgetId) => {
    setConfig((prev) => ({
      ...prev,
      styles: {
        ...prev.styles,
        [widgetId]: {
          ...prev.styles[widgetId],
          hidden: !prev.styles[widgetId].hidden,
        },
      },
    }));
    setIsDirty(true);
    setSaveMessage(null);
  }, []);

  const saveLayout = useCallback(async () => {
    if (!userId) return;
    setIsSaving(true);
    try {
      window.localStorage.setItem(storageKey(userId), JSON.stringify(config));
      await set(ref(db, `users/${userId}/dashboardLayout`), config);
      setIsDirty(false);
      setSaveMessage('Layout saved!');
      window.setTimeout(() => setSaveMessage(null), 2200);
    } catch (err) {
      console.error('Failed to save dashboard layout to Firebase:', err);
      setSaveMessage('Saved locally only');
    } finally {
      setIsSaving(false);
    }
  }, [userId, config]);

  const resetLayout = useCallback(async () => {
    const fresh = DEFAULT_DASHBOARD_CONFIG;
    setConfig(fresh);
    setIsDirty(false);
    if (!userId) return;
    try {
      window.localStorage.setItem(storageKey(userId), JSON.stringify(fresh));
      await set(ref(db, `users/${userId}/dashboardLayout`), fresh);
      setSaveMessage('Reset to default');
      window.setTimeout(() => setSaveMessage(null), 2200);
    } catch (err) {
      console.error('Failed to reset dashboard layout in Firebase:', err);
    }
  }, [userId]);

  return {
    config,
    isDirty,
    isSaving,
    saveMessage,
    updateLayouts,
    updateWidgetStyle,
    toggleWidgetVisibility,
    saveLayout,
    resetLayout,
  };
}
