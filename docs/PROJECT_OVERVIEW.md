# ApisGuard — Project Overview

**Smart IoT Beehive Monitoring, Anti-Theft & Automated Feeding System**  
**Stack:** `ESP32 DEVKIT V1` + **Firebase Realtime Database & Auth** + **React (TypeScript + Tailwind CSS)**

---

## 1. Executive Summary

**ApisGuard** is a single-hive smart beekeeping platform that monitors internal colony health, tracks real-time GPS location with geofencing, detects physical theft or hive falls, predicts honey harvest readiness, and automates protective entrance control and emergency sugar syrup feeding.

By using **Firebase Realtime Database (RTDB)**, **Firebase Authentication**, and **Firebase Hosting**, ApisGuard eliminates the need to maintain a Linux VPS, MySQL server, or MQTT broker—delivering sub-second live updates straight from the hive's ESP32 to any desktop or mobile browser.

---

## 2. Core Features & Capabilities

| # | Capability | Hardware / Technology | What It Does |
| :-: | :--- | :--- | :--- |
| 1 | **Hive Climate Monitoring** | `DHT22` | Tracks internal hive temperature (`°C`) and relative humidity (`%`) against custom safe ranges (`30–36 °C`, `45–75%`). |
| 2 | **3-Level 2D Thermal Heat Map** | `3x DS18B20` Waterproof Probes | Samples `Top` (Honey Super), `Middle` (Brood Core), and `Bottom` (Entrance/Floor) temperatures to render a live vertical profile and 24-hour 2D heat matrix. |
| 3 | **Hive Weight & Harvest Detection** | `HX711` + `5 kg` Load Cell | Measures hive weight (`0–5 kg`), daily weight delta, **Harvest Ready** (`>= 4.20 kg`), and **Rapid Weight Loss** (`>= 0.50 kg` drop). |
| 4 | **Bee Foraging Traffic Counter** | `2x IR` Obstacle Sensors (`LM393`) | Hardware-interrupt directional beam pair counting bees entering (`beesIn`) and exiting (`beesOut`) in microseconds. |
| 5 | **Theft & Fall Detection** | `MPU6050` 6-Axis IMU | Monitors hive tilt angle (`°`) to trigger tamper warnings (`>= 10°`) and hive fall critical alerts (`>= 35°`). |
| 6 | **Live GPS & Anti-Theft Geofence** | `NEO-6M` GPS + Leaflet Map | Streams live coordinates, altitude, and satellite fix onto a Carto Voyager / Esri Satellite map with an interactive editable safe-zone radius (default `50 m`). |
| 7 | **Battery & Power Health** | `INA219` I2C Current/Voltage Sensor | Tracks battery voltage (`V`), current draw (`mA`), and remaining capacity (`%`) with low-battery alerting (`<= 20%`). |
| 8 | **Remote Entrance Gate Control** | Servo Motor (`MG996R` / Standard) | 3 remote presets: `OPEN` (`0°` Foraging), `GUARD_MODE` (`70°` Wasp block), `CLOSED` (`90°` Lockdown). |
| 9 | **Automated & Manual Syrup Feeder** | `Type 3` Ultra-Quiet Submersible Pump | Automatically dispenses timed sugar syrup (`5 s`) during rapid weight loss in `AUTO` mode, or on demand from the dashboard. |
| 10 | **Historical Trends & CSV Export** | Firebase RTDB + Recharts | Plots Temp & Humidity, 2D Heat Map, and Weight Flow grouped by `Seconds` through `Yearly`, with one-click CSV report export. |

---

## 3. Web Dashboard Design (Looseleaf Paper-and-Ink UI)

The web app in [`frontend/`](../frontend) is built with **React 18 + TypeScript + Vite + Tailwind CSS** using a custom hand-drawn paper aesthetic:

- **Typography**: Bundled **Kevin Sans** (`KevinSans-Regular.woff2`, `KevinSans-Bold.woff2`).
- **Hand-Drawn Ink Borders**: Deterministic seeded SVG outlines via `InkFrame.tsx`.
- **Switchable Themes**:
  - **Dark Sketchpad** (default): Slate desk (`#181a1f`) + Charcoal paper (`#22252c`).
  - **Light Craft Desk**: Sage desk (`#a8c8bb`) + Warm cream paper (`#f8f5ee`).
- **4 Categorized Pages** (sticky top navbar on desktop + fixed bottom tab bar on mobile):
  1. **Overview (`/`)**: Active alert banners, live GPS & editable geofence map, 4 KPI cards (`Climate`, `Weight`, `Bee Traffic`, `Motion`), and 3 quick-status tiles.
  2. **Controls (`/controls`)**: Entrance Gate 3-state selector and Sugar Syrup Auto/Manual + Dispense controls.
  3. **Charts (`/charts`)**: 24h probe/temp/weight summary cards, tabbed **Temp & Humidity**, **2D Heat Map** (with editable color zone thresholds), **Weight Flow**, time granularity picker, and CSV export.
  4. **Logs (`/logs`)**: Active alerts + filterable activity log (`all`, `actuator`, `alert`, `system`).
  5. **Auth Screen**: Hand-drawn Sign In / Register screen wired to **Firebase Authentication** (Email/Password).

---

## 4. Automated Alert & Safety Thresholds (Defaults)

All thresholds are configurable live from the dashboard's **Settings & Thresholds** menu and stored in Firebase RTDB under `/settings`:

| Setting Key | Default | Alert / Action Triggered |
| :--- | :---: | :--- |
| `minTempThreshold` / `maxTempThreshold` | `30.0 °C` / `36.0 °C` | `LOW_TEMP` / `HIGH_TEMP` alert |
| `minHumidityThreshold` / `maxHumidityThreshold` | `45%` / `75%` | `LOW_HUMIDITY` / `HIGH_HUMIDITY` alert |
| `heatMapMinTemp` / `IdealLow` / `IdealHigh` / `Hot` | `31.5` / `34.5` / `35.6` / `36.2 °C` | 2D Thermal Heat Map color bands |
| `rapidWeightLossKg` | `0.50 kg` | `RAPID_WEIGHT_LOSS` alert + auto syrup feed (`AUTO` mode) |
| `harvestWeightKg` | `4.20 kg` | `HARVEST_READY` info notification |
| `minBeeTraffic` | `10` flights | Low foraging activity badge |
| `tamperTiltDeg` / `fallTiltDeg` | `10°` / `35°` | `THEFT_TAMPER` / `HIVE_FALL` critical alert |
| `geofenceRadiusMeters` | `50 m` | `GEOFENCE_BREACH` critical alert |
| `lowBatteryPct` | `20%` | `LOW_BATTERY` warning alert |

---

## 5. Project Roadmap

| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase 1: Web UI Design** | Standalone React + Looseleaf UI with mock telemetry, charts, 2D heat map, map, controls, logs, and auth screen | **Complete** |
| **Phase 2: Firebase RTDB & Auth** | Connect React hooks & `AuthPage` to Firebase Realtime Database and Firebase Auth | **Next** |
| **Phase 3: ESP32 Firebase Firmware** | Update `ESP32` sketch to use `WiFiClientSecure` HTTPS REST against Firebase RTDB | Planned |
| **Phase 4: Hardware Assembly & Calibration** | Calibrate `HX711` 5 kg load cell, test `MPU6050`/`INA219` I2C bus, verify pump safety timer | Planned |
| **Phase 5: Deployment** | Deploy built React SPA to **Firebase Hosting** (`https://<project-id>.web.app`) | Planned |
