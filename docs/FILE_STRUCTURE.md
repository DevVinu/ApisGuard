# ApisGuard — Project File Structure

Complete map of the current **ApisGuard** repository (`c:\project\ApisGuard`) and the planned **Firebase + ESP32** files you will add in the next phases.

---

## 1. Current Repository Layout (Web UI + Docs)

```text
c:\project\ApisGuard\
├── .gitignore                                # Ignores node_modules/, dist/, .env, logs
├── README.md                                 # Project entry point & documentation index
│
├── docs/                                     # Complete engineering & setup documentation
│   ├── PROJECT_OVERVIEW.md                   # Scope, features, thresholds, Looseleaf UI, roadmap
│   ├── ARCHITECTURE.md                       # Firebase RTDB architecture, schema & sequence flows
│   ├── CIRCUIT_STRUCTURE.md                  # BOM, 5V/3.3V power stage, ESP32 GPIO pinout, tests
│   ├── FILE_STRUCTURE.md                     # This file — full directory & file reference
│   ├── FIREBASE_SETUP_AND_DATA_GUIDE.md      # Step-by-step Firebase setup + React & ESP32 data guide
│   └── DEVELOPMENT_CHECKLIST.md              # Env vars, calibration, testing & deploy checklist
│
└── frontend/                                 # React 18 + TypeScript + Vite + Tailwind Web App
    ├── index.html                            # HTML shell, theme-color meta, bee favicon
    ├── package.json                          # Dependencies & scripts (dev, build, preview)
    ├── package-lock.json                     # Locked npm dependency tree
    ├── postcss.config.js                     # Tailwind + Autoprefixer PostCSS pipeline
    ├── tailwind.config.js                    # Dark mode ('class'), Kevin Sans fonts, honey palette
    ├── tsconfig.json                         # Strict TypeScript compiler config
    ├── vite.config.ts                        # Vite dev server (:5173) & build settings
    ├── public/
    │   └── manifest.json                     # Mobile PWA manifest
    └── src/
        ├── main.tsx                          # React root mount
        ├── App.tsx                           # Root state, theme, auth switch, 4-page Router
        ├── index.css                         # Looseleaf Light/Dark CSS tokens & @font-face rules
        ├── vite-env.d.ts                     # Vite client type declarations
        │
        ├── assets/
        │   ├── bee-logo.svg                  # Brand hexagon bee icon
        │   └── fonts/
        │       ├── KevinSans-Regular.woff2   # Bundled Looseleaf regular font
        │       └── KevinSans-Bold.woff2      # Bundled Looseleaf bold font
        │
        ├── types/
        │   ├── telemetry.ts                  # Telemetry, alerts, settings, logs, auth, history types
        │   └── actuator.ts                   # Entrance gate & sugar syrup dispenser types
        │
        ├── data/
        │   └── hiveDefaults.ts               # Default thresholds, demo user & mock telemetry/history
        │
        ├── utils/
        │   ├── formatters.ts                 # Temp, weight, GPS coordinate, time & Wi-Fi formatters
        │   └── geofence.ts                   # Haversine distance & geofence boundary check
        │
        ├── hooks/
        │   ├── useTheme.ts                   # Dark/Light Looseleaf theme + localStorage persistence
        │   ├── useLiveTelemetry.ts           # Live telemetry & alerts state (swap to Firebase RTDB)
        │   ├── useActuatorControl.ts         # Gate/syrup state & logs (swap to Firebase RTDB)
        │   └── useHistoricalData.ts          # Granularity-grouped chart series (swap to Firebase RTDB)
        │
        ├── pages/
        │   ├── OverviewPage.tsx              # "/" — AlertBanner, GPS map, 4 KPI cards, quick tiles
        │   ├── ControlsPage.tsx              # "/controls" — Gate servo & sugar syrup remote panel
        │   ├── ChartsPage.tsx                # "/charts" — 24h summaries, charts, 2D heat map, CSV
        │   ├── LogsPage.tsx                  # "/logs" — Active alerts & filterable activity log
        │   └── AuthPage.tsx                  # Hand-drawn Sign In / Register screen
        │
        └── components/
            ├── InkFrame.tsx                  # Deterministic seeded hand-drawn SVG border frame
            ├── Navbar.tsx                    # Sticky top bar, mobile bottom nav, Settings popover
            ├── AlertBanner.tsx               # Warning/critical alert strip with Dismiss button
            ├── MetricCard.tsx                # Reusable KPI card with status pill & progress bar
            ├── MetricCardsGrid.tsx           # 2x2 mobile / 4-col desktop grid for the 4 sensors
            ├── BroodTempCard.tsx             # DHT22 Temperature & Humidity KPI card
            ├── WeightCard.tsx                # HX711 5kg Weight, 24h delta & harvest status card
            ├── BeeTrafficCard.tsx            # 2x IR Bee In/Out counter KPI card
            ├── MotionSecurityCard.tsx        # MPU6050 Tilt, Tamper & Fall KPI card
            ├── HiveGoogleMap.tsx             # GPS card, geofence badge & interactive Edit Fence UI
            ├── MapContainer.tsx              # Leaflet map (Carto Voyager / Esri Satellite + circle)
            ├── ActuatorControlPanel.tsx      # Actuator wrapper card with syncing indicator
            ├── GateButtons.tsx               # 3-state Gate Servo selector (Open / Guard / Closed)
            ├── SyrupControl.tsx              # Sugar Syrup Auto-Feed toggle + manual Dispense trigger
            ├── AnalyticsCharts.tsx           # Tabbed charts panel, range selector, CSV & Clear Data
            ├── ClimateLineChart.tsx          # Dual-axis Recharts Temp (°C) & Humidity (%) chart
            ├── HiveHeatMap2D.tsx             # 3-level vertical thermal profile & 24h 2D heat matrix
            ├── WeightAreaChart.tsx           # Recharts Weight Flow (kg) area chart
            └── ActivityLogModal.tsx          # Filterable (all/actuator/alert/system) log list
```

---

## 2. Planned Additions When Wiring Firebase & ESP32

Once you create your Firebase project and share the configuration values, these files will be added—without breaking any existing UI component:

```text
c:\project\ApisGuard\
├── firebase.json                             # Firebase Hosting (frontend/dist) + RTDB rules config
├── database.rules.json                       # Firebase Realtime Database security rules
├── .firebaserc                               # Active Firebase project alias
│
├── frontend/
│   ├── .env.example                          # Template for VITE_FIREBASE_* keys (committed)
│   ├── .env                                  # Your real Firebase config keys (git-ignored)
│   └── src/
│       └── services/
│           └── firebase.ts                   # initializeApp(), getAuth(), getDatabase() helpers
│
└── firmware/
    └── ApisGuard_Firebase/
        ├── ApisGuard_Firebase.ino            # Dual-core ESP32 sketch using WiFiClientSecure -> RTDB
        └── secrets.h                         # Wi-Fi SSID/password + Firebase URL/token (git-ignored)
```

---

## 3. Component Ownership Quick Reference

| Want to Change... | Edit This File |
| :--- | :--- |
| Colors, paper textures, Light/Dark themes | [`frontend/src/index.css`](../frontend/src/index.css) |
| Hand-drawn pen border wobble/thickness | [`frontend/src/components/InkFrame.tsx`](../frontend/src/components/InkFrame.tsx) |
| Top nav, mobile tabs, Settings/Threshold form | [`frontend/src/components/Navbar.tsx`](../frontend/src/components/Navbar.tsx) |
| Map tile style, geofence circle, or fence editor | [`frontend/src/components/MapContainer.tsx`](../frontend/src/components/MapContainer.tsx) & [`HiveGoogleMap.tsx`](../frontend/src/components/HiveGoogleMap.tsx) |
| Default safe thresholds & mock preview data | [`frontend/src/data/hiveDefaults.ts`](../frontend/src/data/hiveDefaults.ts) |
| Connect real Firebase RTDB data streams | [`frontend/src/hooks/useLiveTelemetry.ts`](../frontend/src/hooks/useLiveTelemetry.ts), [`useActuatorControl.ts`](../frontend/src/hooks/useActuatorControl.ts), [`useHistoricalData.ts`](../frontend/src/hooks/useHistoricalData.ts) |
