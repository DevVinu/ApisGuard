// Root app component: manages UI preview session, theme, local thresholds/geofence, hooks, and 4-page routing.
import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DEFAULT_SETTINGS, DEMO_USER } from './data/hiveDefaults';
import { useActuatorControl } from './hooks/useActuatorControl';
import { useHistoricalData } from './hooks/useHistoricalData';
import { useLiveTelemetry } from './hooks/useLiveTelemetry';
import { useTheme } from './hooks/useTheme';
import { AuthPage } from './pages/AuthPage';
import { ChartsPage } from './pages/ChartsPage';
import { ControlsPage } from './pages/ControlsPage';
import { LogsPage } from './pages/LogsPage';
import { OverviewPage } from './pages/OverviewPage';
import type { AuthUser, HistoryGranularity, HiveSettings } from './types/telemetry';

export function App() {
  const { theme, setTheme } = useTheme();
  const [user, setUser] = useState<AuthUser | null>(DEMO_USER);
  const [chartRange, setChartRange] = useState<HistoryGranularity>('seconds');
  const [settings, setSettings] = useState<HiveSettings>(DEFAULT_SETTINGS);
  const isAuthenticated = Boolean(user);

  const { telemetry, alerts, isBackendConnected, dismissAlert } = useLiveTelemetry(isAuthenticated);
  const {
    actuators,
    logs,
    pendingAction,
    updateGate,
    toggleSyrupAutoMode,
    dispenseSyrup,
    clearLogs,
  } = useActuatorControl();
  const { history, isLoading: isHistoryLoading, clearHistory } = useHistoricalData(chartRange);

  const handleSaveSettings = async (next: Partial<HiveSettings>): Promise<boolean> => {
    setSettings((prev) => ({ ...prev, ...next }));
    return true;
  };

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
          onLogout={() => setUser(null)}
          settings={settings}
          onSaveSettings={handleSaveSettings}
        />

        <main className="max-w-5xl w-full mx-auto px-4 pt-4 pb-24 md:pb-8 flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <OverviewPage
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
