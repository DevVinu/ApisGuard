# ApisGuard Web Dashboard — Improvement Roadmap

A prioritized list of recommended improvements for the React + TypeScript + Firebase web dashboard (`frontend/`).

---

## 1. Functional Bugs & Quick Fixes

- [ ] **Fix chart time-range filtering & aggregation**
  - In `frontend/src/hooks/useHistoricalData.ts`, the `range` selector (`seconds`, `minutes`, `hourly`, `daily`, `weekly`, `monthly`, `yearly`) currently only changes X-axis label formatting while always fetching `limitToLast(200)` raw records.
  - Filter by timestamp window (via Firebase `startAt`/`endAt` or bucketed downsampling) and aggregate points per range so `Daily` / `Weekly` / `Monthly` / `Yearly` views reflect real time spans.
  - Update the hardcoded `"Last 24 Hours"` badge in `frontend/src/pages/ChartsPage.tsx` to match the selected range.

- [ ] **Add confirmation prompts for destructive actions**
  - **Clear Logs** (`frontend/src/components/ActivityLogModal.tsx`) and **Clear Data** (`frontend/src/components/AnalyticsCharts.tsx`) currently call Firebase `remove()` immediately on click.
  - Add an inline confirmation dialog or two-step confirm button before deleting history or logs.

- [ ] **Surface Firebase write errors to the user**
  - `frontend/src/hooks/useActuatorControl.ts` and `frontend/src/hooks/useLiveTelemetry.ts` only log errors with `console.error`.
  - Add a lightweight toast/banner notification so users know immediately when a gate command, syrup dispense, settings update, or alert dismissal fails.

- [ ] **Remove leftover "UI Preview" copy**
  - `frontend/src/components/Navbar.tsx` shows `"UI Preview"` when connected to Firebase (and `"Updates UI preview live"` inside the Settings form). Replace with accurate live status wording (e.g., `"Firebase Live"` / `"Syncs live with Firebase"`).

- [ ] **Wire up `isFirebaseConfigured` guard**
  - `frontend/src/services/firebase.ts` exports `isFirebaseConfigured`, but `frontend/src/App.tsx` does not check it before initializing Auth/RTDB.
  - Render a clear setup/missing-env screen if required `VITE_FIREBASE_*` keys are missing.

---

## 2. Security & Multi-Hive Architecture

- [ ] **Lock down Firebase RTDB security rules**
  - `database.rules.json` currently grants every authenticated user full `.read` and `.write` access across the entire database, while `frontend/src/pages/AuthPage.tsx` allows open self-registration.
  - Scope data under `users/$uid/hives/$hiveId` (or enforce an explicit owner/admin UID allowlist) and add `.validate` rules for actuator payloads and threshold ranges.

- [ ] **Support multiple hives (remove hardcoded `Hive 01`)**
  - Parameterize telemetry, actuator, alert, log, and settings paths by `hiveId` instead of root paths (`telemetry/latest`, `actuators`, `settings`).
  - Add a hive switcher in `Navbar.tsx` so one account can manage multiple hives.

---

## 3. Geofencing & Interactive Map Area Mapping

Currently, `frontend/src/components/MapContainer.tsx` only draws a circular `L.circle` around `homeLat`/`homeLng`, and `frontend/src/utils/geofence.ts` checks containment using Haversine radius distance.

- [ ] **Custom polygon / mapped-area geofencing on the map**
  - Add a **Circle vs. Polygon** mode toggle in `HiveGoogleMap.tsx` so users can map the exact shape of a garden, yard, or farm boundary instead of relying on a circle.
  - Let users click on the Leaflet map to drop polygon vertices (`L.polygon`), drag vertices to fine-tune corners, and undo/clear points while in edit mode (built directly with Leaflet events or a lightweight plugin like `leaflet-draw` / `@geoman-io/leaflet-geoman-free`).
  - Persist `geofenceMode` (`'circle' | 'polygon'`) and `geofencePolygon` (`Array<{ lat: number; lng: number }>`) in Firebase under `settings/` (and extend `GeofenceSettings` in `frontend/src/types/telemetry.ts`).
  - Add a point-in-polygon check (ray-casting algorithm) in `frontend/src/utils/geofence.ts` so both the web dashboard and alerts evaluate polygon boundaries accurately.
  - If breach detection also runs on the ESP32 firmware, keep the polygon vertex count small (e.g., max 16–20 points) or mirror the same check server-side/firmware-side.

- [ ] **Map overlays & breach visibility**
  - Draw a GPS movement trail (`L.polyline`) from recent coordinates when a hive moves or breaches its geofence.
  - Add an optional "Auto-fit bounds" button to zoom cleanly to the full geofence area + live hive marker.
  - Display the calculated geofence area (m² / acres) inside the Edit Fence panel.

---

## 4. Hardware Feature Parity (from `README.md`)

`README.md` describes hardware capabilities that do not yet have corresponding dashboard UI:

- [ ] **Mist sprayer deterrent**
  - Extend `ActuatorState` in `frontend/src/types/actuator.ts`.
  - Add status, manual trigger, and auto-mode controls on `frontend/src/pages/ControlsPage.tsx`.

- [ ] **ESP32-CAM + YOLO insect/predator detection**
  - Add new alert types (e.g., predator/hornet detection) to `AlertType` in `frontend/src/types/telemetry.ts`.
  - Add a detection feed/card showing timestamp, detected class, confidence score, and snapshot preview.

- [ ] **LoRa offline fallback indicator**
  - Display the active telemetry transport (`Wi-Fi` vs. `LoRa`) and LoRa signal metrics (RSSI / SNR) alongside Wi-Fi RSSI in `frontend/src/components/Navbar.tsx`.

---

## 5. UX, Reliability & Performance

- [ ] **Stale telemetry detection ("Last seen X ago")**
  - Do not rely solely on `device.online`, which stays stale if the ESP32 loses power without updating that flag.
  - Compare `Date.now() / 1000 - telemetry.timestamp` to flag stale data and display the last-seen time.

- [ ] **Actuator command acknowledgments & timeouts**
  - `useActuatorControl.ts` always logs status `'sent'`. Track ESP32 acknowledgment (`pending` → `acknowledged` / `failed`) and handle stuck `isDispensing` states when the device is offline.

- [ ] **Authentication polish (`AuthPage.tsx`)**
  - Add password reset (`sendPasswordResetEmail`).
  - Add a show/hide password toggle.
  - Optionally add Google sign-in.

- [ ] **Refactor Settings & Thresholds popover**
  - `frontend/src/components/Navbar.tsx` is 600+ lines long; extract the Settings & Thresholds form into its own component (e.g., `SettingsPanel.tsx`) and add `Escape` key closing plus focus management.

- [ ] **Add Error Boundary & route-level code splitting**
  - Wrap routes and heavy visualizations (Leaflet map, Recharts charts) in a React Error Boundary.
  - Use `React.lazy` + `Suspense` for heavy pages (`OverviewPage`, `ChartsPage`) to reduce the initial bundle size.

- [ ] **PWA & critical push notifications**
  - `frontend/public/manifest.json` is already linked in `index.html`; add a service worker (e.g., `vite-plugin-pwa`) for offline shell caching.
  - Add browser / FCM notifications for critical alerts (`THEFT_TAMPER`, `GEOFENCE_BREACH`, `HIVE_FALL`).

---

## 6. Developer Experience & Testing

- [ ] **Add linting & formatting**
  - Add `eslint` (and optionally `prettier`) scripts to `frontend/package.json`.

- [ ] **Add unit & smoke tests**
  - Add **Vitest** unit tests for pure logic (`src/utils/geofence.ts`, `src/utils/formatters.ts`, threshold validation).
  - Add Playwright smoke tests for auth flow, overview rendering, and navigation.

- [ ] **Verify `.gitignore` policy for `docs/`**
  - The root `.gitignore` currently ignores `*.md` except `README.md`, keeping files in `docs/` untracked. Update `.gitignore` if you want documentation version-controlled.
