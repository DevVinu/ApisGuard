# ApisGuard — System Architecture, Firebase & Project Guide

Master software, cloud, and project guide combining the system overview, **Wi-Fi + LoRa + AI (YOLO) architecture**, **Firebase Auth & Realtime Database** schema/setup, repository structure, and verification/deployment checklist.

*(For all electronics, Tronic.lk prices, 4× 3.3V battery specs, GPIO pinouts, and the compact `7 × 9 cm` perfboard layout, see [HARDWARE_AND_COMPONENTS.md](./HARDWARE_AND_COMPONENTS.md).)*

---

## 1. Core Capabilities

| # | Capability | Hardware / Tech | Summary |
| :-: | :--- | :--- | :--- |
| 1 | **Hive Climate** | `DHT22` | Internal temp (`°C`) & humidity (`%`) vs. custom safe ranges (`30–36 °C`, `45–75%`). |
| 2 | **2D Thermal Heat Map** | `3x DS18B20` | `Top` / `Middle` / `Bottom` vertical profile & 24h heat matrix. |
| 3 | **Weight & Harvest** | `HX711` + `5 kg Load Cell` | Live weight, 24h delta, **Harvest Ready** (`>= 4.20 kg`), **Rapid Loss** (`>= 0.50 kg`). |
| 4 | **Bee Foraging Counter** | `2x IR` Sensors | Hardware-interrupt directional `beesIn` / `beesOut` pair. |
| 5 | **Theft & Fall Detection** | `MPU6050` IMU | Tamper warning (`>= 10°`) and hive fall critical alert (`>= 35°`). |
| 6 | **GPS & Geofence** | `NEO-6M` + Leaflet | Live map & editable safe-zone radius (default `50 m`). |
| 7 | **Battery Health** | `INA219` + `4× 3.3V` (`4S LiFePO4`) | Live `V`, `mA`, `%` (`14.6 V` full → `11.2 V` cutoff, low alert `<= 20%`). |
| 8 | **Entrance Gate Control** | `MG996` Servo | `OPEN` (`0°`), `GUARD_MODE` (`70°`), `CLOSED` (`90°`). |
| 9 | **Auto Syrup Feeder** | `Type 3` Pump + Relay `CH1` | Timed `5 s` feed on rapid weight loss (`AUTO`) or manual trigger. |
| 10 | **Offline LoRa Fallback** | `2× LoRa Ra-02` (433 MHz) | Local hive → receiver gateway link when no Wi-Fi is available near the apiary. |
| 11 | **AI Insect Detection** | `ESP32-CAM OV3660` + `32 GB SD` + **YOLO** | Captures entrance frames to microSD and detects invading pests (hornets/wasps/moths). |
| 12 | **Mist Pump Deterrent** | Mist Pump / Atomizer + Relay `CH2` | Fires a short `3–5 s` water mist burst (with cooldown) on insect detection. |

---

## 2. End-to-End Architecture (Wi-Fi / Firebase + LoRa + AI YOLO)

```mermaid
flowchart LR
    subgraph Hive["Beehive Node (ESP32 + ESP32-CAM)"]
        ESP["Main ESP32 (Dual-Core)<br/>Core 1: Sensors/IR/Relays<br/>Core 0: Wi-Fi / LoRa"]
        CAM["ESP32-CAM OV3660<br/>+ 32GB microSD"]
        Mist["Mist Sprayer (D15)<br/>& Gate/Syrup (D27/D23)"]
        CAM -->|"Alert Trigger (GPIO 36)"| ESP
        ESP --> Mist
    end

    subgraph Offline["No-Wi-Fi Local Mode"]
        GW["LoRa Ra-02 Receiver<br/>(Beekeeper ESP32 Gateway)"]
        YOLO["Local YOLO Host<br/>(Laptop / Raspberry Pi)"]
        ESP -.->|"433 MHz LoRa"| GW
        CAM -.->|"Local Wi-Fi Frame"| YOLO
        YOLO -.->|"Insect Detected"| ESP
    end

    subgraph Cloud["Firebase Cloud (project: apisguard-a1f8a)"]
        Auth["Firebase Auth<br/>(Email / Password)"]
        RTDB[("Realtime Database<br/>/telemetry · /actuators<br/>/alerts · /logs · /settings")]
        Hosting["Firebase Hosting<br/>(frontend/dist)"]
    end

    subgraph Client["Beekeeper Web Dashboard"]
        Web["React 18 + TypeScript SPA<br/>Looseleaf Paper-and-Ink UI"]
    end

    ESP -->|"Wi-Fi HTTPS PUT/POST/GET"| RTDB
    GW -.->|"Sync when online / Local AP"| Web
    Web <--> Auth
    Web <-->|"onValue / update / push"| RTDB
    Hosting --> Web
```

- **Firebase Plan:** Designed to run **100% free on the Spark Plan** (direct RTDB sync from React & ESP32). Cloud Functions on the Blaze Plan are optional.
- **Dual-Core ESP32 Execution:** Core 1 runs IR interrupts (`GPIO 32/33`), non-blocking sensors, and **local `millis()` 5-second hard shutoffs** for both Syrup (`D23`) and Mist (`D15`) pumps; Core 0 handles HTTPS TLS or LoRa packet radio without dropping bee counts.

---

## 3. Firebase Setup & Current Integration Status

Firebase Auth and Realtime Database are **already wired into `frontend/`** for project **`apisguard-a1f8a`** (`frontend/.env` is git-ignored; never commit real keys).

### Quick Firebase Console Checklist
1. **Authentication:** *Build → Authentication → Sign-in method → Email/Password* → toggle **Enable** ON → **Save**. (Users can register directly via the dashboard's **Register** tab.)
2. **Realtime Database Rules:** Paste [`database.rules.json`](../database.rules.json) into *Build → Realtime Database → Rules* and click **Publish**:
   - Requires `auth != null` for reads/writes.
   - Adds `.indexOn` indexes for `telemetry/history` (`timestamp`, `recordedAt`), `alerts` (`isResolved`, `createdAt`), and `logs` (`timestamp`, `category`).
3. **Starter RTDB JSON Paths:**
   - `/telemetry/latest` — Latest live sensor, GPS, motion, and battery snapshot (`PUT` every `3 s` from ESP32).
   - `/telemetry/history/{pushId}` — Chart history points (`POST` every `30–60 s`).
   - `/actuators/entranceGate` — `{ position, angle, updatedAt }`.
   - `/actuators/syrupDispenser` — `{ isDispensing, mode, durationSec, dispenseUntil, lastDispensedAt }`.
   - `/actuators/mistSprayer` *(planned)* — `{ isSpraying, mode, durationSec, lastSprayedAt }`.
   - `/alerts/{pushId}` — `{ alertType, severity, message, isResolved, createdAt }`.
   - `/logs/{pushId}` — `{ timestamp, category, message, status }`.
   - `/settings` — Live thresholds, heat-map bands, and geofence coordinates/radius.

### Test Telemetry from Windows PowerShell (No ESP32 Required)
```powershell
$dbUrl = "https://apisguard-a1f8a-default-rtdb.firebaseio.com"
$token = "<YOUR_AUTH_ID_TOKEN_OR_SECRET>"

$body = @{
  timestamp = [int][double]::Parse((Get-Date -UFormat %s))
  metrics = @{
    temperature = 35.1; humidity = 57.5
    thermalProbes = @{ top = 35.8; middle = 35.0; bottom = 33.4 }
    weightKg = 3.92; dailyWeightDeltaKg = 0.28; harvestReady = $false
    beesIn = 158; beesOut = 149
    motion = @{ tiltDeg = 0.3; theftAlert = $false; fallDetected = $false }
  }
  location = @{ latitude = 6.927110; longitude = 79.861260; altitudeMeters = 14.5; satellites = 10; isGeofenceSafe = $true }
  device = @{ batteryPct = 91; batteryVoltage = 13.10; batteryCurrentMa = 210; wifiRssi = -64; online = $true }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Method Put -Uri "$dbUrl/telemetry/latest.json?auth=$token" -ContentType "application/json" -Body $body
```

---

## 4. Default Alert & Safety Thresholds

| Setting Key | Default | Alert / Action |
| :--- | :---: | :--- |
| `minTempThreshold` / `maxTempThreshold` | `30.0 °C` / `36.0 °C` | `LOW_TEMP` / `HIGH_TEMP` |
| `minHumidityThreshold` / `maxHumidityThreshold` | `45%` / `75%` | `LOW_HUMIDITY` / `HIGH_HUMIDITY` |
| `heatMapMinTemp` / `IdealLow` / `IdealHigh` / `Hot` | `31.5 / 34.5 / 35.6 / 36.2 °C` | 2D Heat Map color bands |
| `rapidWeightLossKg` / `harvestWeightKg` | `0.50 kg` / `4.20 kg` | Auto syrup feed / `HARVEST_READY` |
| `tamperTiltDeg` / `fallTiltDeg` | `10°` / `35°` | `THEFT_TAMPER` / `HIVE_FALL` |
| `geofenceRadiusMeters` / `lowBatteryPct` | `50 m` / `20%` | `GEOFENCE_BREACH` / `LOW_BATTERY` |

---

## 5. Repository Structure

```text
c:\project\ApisGuard\
├── README.md                          # Entry point & quick start
├── database.rules.json                # Firebase RTDB security rules & indexes
├── .gitignore                         # Ignores node_modules/, dist/, .env, secrets.h
│
├── docs/
│   ├── HARDWARE_AND_COMPONENTS.md     # Master hardware, Tronic.lk BOM, LoRa, AI/CAM, Mist & 7x9cm layout
│   └── SYSTEM_GUIDE.md                # This file — overview, architecture, Firebase & checklist
│
└── frontend/                          # React 18 + TypeScript + Vite + Tailwind CSS + Firebase Web SDK
    ├── .env                           # Real Firebase config keys (git-ignored)
    ├── .env.example                   # Safe template for VITE_FIREBASE_* keys
    ├── package.json                   # Scripts: dev, build, preview
    └── src/
        ├── App.tsx                    # Firebase Auth state, RTDB settings sync, 4-page Router
        ├── services/firebase.ts       # initializeApp(), auth, db
        ├── types/                     # telemetry.ts (string IDs), actuator.ts
        ├── data/hiveDefaults.ts       # Default thresholds & fallback mock structures
        ├── hooks/                     # useLiveTelemetry, useActuatorControl, useHistoricalData, useTheme
        ├── pages/                     # OverviewPage, ControlsPage, ChartsPage, LogsPage, AuthPage
        └── components/                # InkFrame, Navbar, Map, KPI Cards, Charts, 2D Heat Map, Controls
```

---

## 6. ESP32 Firmware Libraries & Deployment Checklist

### Required Arduino / PlatformIO Libraries
- **ESP32 Board Package** (Espressif) — `WiFi.h`, `WiFiClientSecure.h`, `HTTPClient.h`, `Wire.h`, `SPI.h`
- **ArduinoJson (v7)** — JSON serialization/parsing
- **LoRa** (by Sandeep Mistry) — `Ra-02 SX1278` 433 MHz packet radio
- **DHT sensor library** + **Adafruit Unified Sensor** — `DHT22`
- **OneWire** + **DallasTemperature** — `3x DS18B20`
- **Adafruit INA219** — `4× 3.3V` battery voltage/current
- **TinyGPSPlus** — `NEO-6M` GPS decoding
- **ESP32Servo** — Entrance gate servo PWM
- **HX711** (by Bogdan Necula) — `5 kg` load cell

### Roadmap & Verification Status
- [x] **Phase 1: Web UI Design** — Looseleaf Paper-and-Ink dashboard complete.
- [x] **Phase 2: Firebase RTDB & Auth Integration** — SDK installed, hooks/AuthPage/App wired, `npm run build` passes.
- [ ] **Phase 3: Main ESP32 Firmware** — Wi-Fi HTTPS RTDB + LoRa fallback + dual-relay safety timers.
- [ ] **Phase 4: ESP32-CAM + YOLO AI Insect Detection** — Snapshot to 32 GB microSD + pest detection trigger for Mist Pump.
- [ ] **Phase 5: Hardware Assembly & Calibration** — Build `7 × 9 cm` perfboard, calibrate `HX711`, range-test LoRa.
- [ ] **Phase 6: Firebase Hosting Deploy** — `npm install -g firebase-tools` → `firebase login` → `firebase init hosting` (public: `frontend/dist`, SPA rewrite: Yes) → `npm run build` → `firebase deploy --only hosting`.
