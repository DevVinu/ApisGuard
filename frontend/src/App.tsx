// Root app component: manages Firebase Auth session, theme, RTDB settings, hooks, and 4-page routing.
import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { onValue, ref, update } from 'firebase/database';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DEFAULT_SETTINGS } from './data/hiveDefaults';
import { useActuatorControl } from './hooks/useActuatorControl';
import { useHistoricalData } from './hooks/useHistoricalData';
import { useLiveTelemetry } from './hooks/useLiveTelemetry';
import { useTheme } from './hooks/useTheme';
import { AuthPage } from './pages/AuthPage';
import { ChartsPage } from './pages/ChartsPage';
import { ControlsPage } from './pages/ControlsPage';
import { LogsPage } from './pages/LogsPage';
import { OverviewPage } from './pages/OverviewPage';
import { auth, db } from './services/firebase';
import type { AuthUser, HistoryGranularity, HiveSettings } from './types/telemetry';

export function App() {
  const { theme, setTheme } = useTheme();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [chartRange, setChartRange] = useState<HistoryGranularity>('seconds');
  const [settings, setSettings] = useState<HiveSettings>(DEFAULT_SETTINGS);
  const isAuthenticated = Boolean(user);

  useEffect(() => {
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

  useEffect(() => {
    if (!isAuthenticated) {
      setSettings(DEFAULT_SETTINGS);
      return;
    }

    const settingsRef = ref(db, 'settings');
    const unsubscribe = onValue(
      settingsRef,
      (snap) => {
        const val = snap.val() as Partial<HiveSettings> | null;
        if (val) {
          setSettings((prev) => ({ ...prev, ...val }));
        }
      },
      (err) => {
        console.error('Failed to read settings from Firebase:', err);
      }
    );
    return () => unsubscribe();
  }, [isAuthenticated]);

  const { telemetry, alerts, isBackendConnected, dismissAlert } = useLiveTelemetry(isAuthenticated);
  const {
    actuators,
    logs,
    pendingAction,
    updateGate,
    toggleSyrupAutoMode,
    dispenseSyrup,
    clearLogs,
  } = useActuatorControl(isAuthenticated);
  const { history, isLoading: isHistoryLoading, clearHistory } = useHistoricalData(
    chartRange,
    isAuthenticated
  );

  const handleSaveSettings = async (next: Partial<HiveSettings>): Promise<boolean> => {
    try {
      setSettings((prev) => ({ ...prev, ...next }));
      await update(ref(db, 'settings'), next);
      return true;
    } catch (err) {
      console.error('Failed to save settings to Firebase:', err);
      return false;
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Failed to sign out:', err);
    }
  };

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
          activeAlertsCount={alerts.length}
          isBackendConnected={isBackendConnected}
          theme={theme}
          onChangeTheme={setTheme}
          user={user}
          onLogout={handleLogout}
          settings={settings}
          onSaveSettings={handleSaveSettings}
        />

        <main className="max-w-5xl w-full mx-auto px-4 pt-4 pb-24 md:pb-8 flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <OverviewPage
                  userId={user.id}
                  telemetry={telemetry}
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
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
