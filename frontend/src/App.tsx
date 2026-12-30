// Root app component: Firebase config guard, Auth session, multi-hive switcher, toasts, lazy routes, & ErrorBoundary.
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { onValue, ref, set, update } from 'firebase/database';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseSetupScreen } from './components/FirebaseSetupScreen';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { DEFAULT_HIVE_ID, DEFAULT_HIVES, DEFAULT_SETTINGS } from './data/hiveDefaults';
import { useActuatorControl } from './hooks/useActuatorControl';
import { useHistoricalData } from './hooks/useHistoricalData';
import { hivePath, useLiveTelemetry } from './hooks/useLiveTelemetry';
import { useTheme } from './hooks/useTheme';
import { AuthPage } from './pages/AuthPage';
import { auth, db, isFirebaseConfigured, MISSING_FIREBASE_KEYS } from './services/firebase';
import type {
  AppToast,
  AuthUser,
  HistoryGranularity,
  HiveSettings,
  HiveSummary,
} from './types/telemetry';

const OverviewPage = lazy(() =>
  import('./pages/OverviewPage').then((m) => ({ default: m.OverviewPage }))
);
const ControlsPage = lazy(() =>
  import('./pages/ControlsPage').then((m) => ({ default: m.ControlsPage }))
);
const ChartsPage = lazy(() =>
  import('./pages/ChartsPage').then((m) => ({ default: m.ChartsPage }))
);
const LogsPage = lazy(() => import('./pages/LogsPage').then((m) => ({ default: m.LogsPage })));

function PageFallback() {
  return (
    <div className="h-64 rounded-xl bg-[var(--ll-paper-shade)] animate-pulse flex items-center justify-center text-xs font-semibold text-[var(--ll-ink-muted)]">
      Loading page...
    </div>
  );
}

function slugifyHiveId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `hive-${Date.now().toString(36)}`;
}

export function App() {
  const { theme, setTheme } = useTheme();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(!isFirebaseConfigured);
  const [chartRange, setChartRange] = useState<HistoryGranularity>('hourly');
  const [settings, setSettings] = useState<HiveSettings>(DEFAULT_SETTINGS);
  const [hives, setHives] = useState<HiveSummary[]>(DEFAULT_HIVES);
  const [activeHiveId, setActiveHiveId] = useState<string>(() => {
    try {
      return window.localStorage.getItem('apisguard:activeHiveId') || DEFAULT_HIVE_ID;
    } catch {
      return DEFAULT_HIVE_ID;
    }
  });
  const [toasts, setToasts] = useState<AppToast[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: AppToast['type'], message: string) => {
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem('apisguard:activeHiveId', activeHiveId);
    } catch {
      // ignore storage errors
    }
  }, [activeHiveId]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setIsAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const email = fbUser.email ?? '';
        setUser({
          id: fbUser.uid,
          name:
            fbUser.displayName ||
            email.split('@')[0]?.replace(/[._-]+/g, ' ') ||
            'Beekeeper',
          email,
        });
      } else {
        setUser(null);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Load user's hive list from users/$uid/hivesMeta
  useEffect(() => {
    if (!user || !db) {
      setHives(DEFAULT_HIVES);
      return;
    }

    const metaRef = ref(db, `users/${user.id}/hivesMeta`);
    const unsubscribe = onValue(
      metaRef,
      (snap) => {
        const val = snap.val() as Record<string, { name?: string }> | null;
        if (!val) {
          setHives(DEFAULT_HIVES);
          return;
        }
        const list: HiveSummary[] = Object.entries(val)
          .filter(([, meta]) => Boolean(meta?.name))
          .map(([id, meta]) => ({ id, name: meta.name! }));
        if (list.length > 0) {
          setHives(list);
          setActiveHiveId((curr) => (list.some((h) => h.id === curr) ? curr : list[0].id));
        }
      },
      (err) => {
        console.error('Failed to read hivesMeta from Firebase:', err);
      }
    );
    return () => unsubscribe();
  }, [user]);

  const activeHiveName = useMemo(
    () => hives.find((h) => h.id === activeHiveId)?.name ?? 'Hive 01',
    [hives, activeHiveId]
  );

  // Sync per-hive settings
  useEffect(() => {
    if (!user || !db) {
      setSettings(DEFAULT_SETTINGS);
      return;
    }

    const settingsRef = ref(db, hivePath(user.id, activeHiveId, 'settings'));
    const unsubscribe = onValue(
      settingsRef,
      (snap) => {
        const val = snap.val() as Partial<HiveSettings> | null;
        setSettings(val ? { ...DEFAULT_SETTINGS, ...val } : DEFAULT_SETTINGS);
      },
      (err) => {
        console.error('Failed to read settings from Firebase:', err);
        notify('error', 'Failed to read hive settings from Firebase.');
      }
    );
    return () => unsubscribe();
  }, [user, activeHiveId, notify]);

  const { telemetry, alerts, gpsTrail, isBackendConnected, dismissAlert } = useLiveTelemetry(
    user?.id ?? null,
    activeHiveId,
    activeHiveName,
    notify
  );
  const {
    actuators,
    logs,
    pendingAction,
    updateGate,
    toggleSyrupAutoMode,
    dispenseSyrup,
    toggleMistMode,
    triggerMistSpray,
    clearLogs,
  } = useActuatorControl(user?.id ?? null, activeHiveId, notify);
  const { history, isLoading: isHistoryLoading, clearHistory } = useHistoricalData(
    user?.id ?? null,
    activeHiveId,
    chartRange,
    notify
  );

  const handleSaveSettings = async (next: Partial<HiveSettings>): Promise<boolean> => {
    if (!user || !db) return false;
    try {
      setSettings((prev) => ({ ...prev, ...next }));
      await update(ref(db, hivePath(user.id, activeHiveId, 'settings')), next);
      notify('success', 'Settings saved to Firebase.');
      return true;
    } catch (err) {
      console.error('Failed to save settings to Firebase:', err);
      notify('error', 'Failed to save settings to Firebase.');
      return false;
    }
  };

  const handleAddHive = async (name: string) => {
    if (!user || !db) return;
    const id = slugifyHiveId(name);
    try {
      await set(ref(db, `users/${user.id}/hivesMeta/${id}`), { name });
      setActiveHiveId(id);
      notify('success', `Added ${name}.`);
    } catch (err) {
      console.error('Failed to add hive:', err);
      notify('error', 'Could not create new hive.');
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Failed to sign out:', err);
      notify('error', 'Failed to sign out.');
    }
  };

  if (!isFirebaseConfigured) {
    return <FirebaseSetupScreen missingKeys={MISSING_FIREBASE_KEYS} />;
  }

  if (!isAuthReady) {
    return (
      <div className="min-h-screen ll-desk text-[var(--ll-ink)] flex items-center justify-center p-4">
        <div className="text-sm font-hand font-bold text-[var(--ll-ink-muted)]">
          Connecting to ApisGuard...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        theme={theme}
        onChangeTheme={setTheme}
        onAuthenticated={(loggedInUser) => setUser(loggedInUser)}
      />
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen ll-desk text-[var(--ll-ink)] flex flex-col transition-colors">
        <Navbar
          device={telemetry?.device ?? null}
          lastTelemetryTimestamp={telemetry?.timestamp ?? null}
          activeAlertsCount={alerts.length}
          isBackendConnected={isBackendConnected}
          theme={theme}
          onChangeTheme={setTheme}
          user={user}
          onLogout={handleLogout}
          settings={settings}
          onSaveSettings={handleSaveSettings}
          hives={hives}
          activeHiveId={activeHiveId}
          onSelectHive={setActiveHiveId}
          onAddHive={handleAddHive}
        />

        <main className="max-w-5xl w-full mx-auto px-4 pt-4 pb-24 md:pb-8 flex-1">
          <ErrorBoundary fallbackTitle="Dashboard section failed to render">
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route
                  path="/"
                  element={
                    <OverviewPage
                      userId={user.id}
                      hiveName={activeHiveName}
                      telemetry={telemetry}
                      gpsTrail={gpsTrail}
                      actuators={actuators}
                      alerts={alerts}
                      settings={settings}
                      onSaveGeofence={(next) => handleSaveSettings(next).then(() => undefined)}
                      onDismissAlert={dismissAlert}
                    />
                  }
                />
                <Route
                  path="/controls"
                  element={
                    <ControlsPage
                      actuators={actuators}
                      pendingAction={pendingAction}
                      rapidWeightLossKg={settings.rapidWeightLossKg}
                      onUpdateGate={updateGate}
                      onToggleSyrupMode={toggleSyrupAutoMode}
                      onDispenseSyrup={dispenseSyrup}
                      onToggleMistMode={toggleMistMode}
                      onTriggerMist={triggerMistSpray}
                    />
                  }
                />
                <Route
                  path="/charts"
                  element={
                    <ChartsPage
                      history={history}
                      thermalProbes={telemetry?.metrics.thermalProbes ?? null}
                      settings={settings}
                      onSaveSettings={handleSaveSettings}
                      isLoading={isHistoryLoading}
                      theme={theme}
                      range={chartRange}
                      onChangeRange={setChartRange}
                      onClearHistory={clearHistory}
                    />
                  }
                />
                <Route
                  path="/logs"
                  element={
                    <LogsPage
                      alerts={alerts}
                      logs={logs}
                      onDismissAlert={dismissAlert}
                      onClearLogs={clearLogs}
                    />
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </BrowserRouter>
  );
}

export default App;
