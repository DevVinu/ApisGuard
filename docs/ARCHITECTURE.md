# ApisGuard — System Architecture (Firebase Realtime Database)

This document describes the end-to-end cloud, edge, and web architecture for **ApisGuard** powered by **Firebase Realtime Database (RTDB)**, **Firebase Authentication**, and **Firebase Hosting**.

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart LR
    subgraph Edge["Edge Layer — Beehive (ESP32 DEVKIT V1)"]
        Sensors["Sensors<br/>DHT22 · 3x DS18B20 · 2x IR<br/>MPU6050 · INA219 · NEO-6M · HX711"]
        Core1["Core 1: Sensor & ISR Loop<br/>Non-blocking sampling + IR interrupts"]
        Core0["Core 0: Network Task<br/>WiFiClientSecure HTTPS REST"]
        Actuators["Actuators<br/>Gate Servo (D27)<br/>Type 3 Syrup Pump (D23)"]

        Sensors --> Core1
        Core1 -->|"Telemetry JSON (every 3s)"| Core0
        Core0 -->|"Actuator state (poll 1.5s)"| Core1
        Core1 --> Actuators
    end

    subgraph Firebase["Google Firebase Cloud"]
        Auth["Firebase Authentication<br/>(Email / Password)"]
        RTDB[("Firebase Realtime Database<br/>/telemetry · /actuators<br/>/alerts · /logs · /settings")]
        Hosting["Firebase Hosting<br/>Static React SPA (HTTPS)"]
        Functions["Optional: Cloud Functions<br/>(Blaze Plan Server Rules)"]

        Functions <--> RTDB
    end

    subgraph Client["Beekeeper Client (Mobile & Desktop Browser)"]
        WebApp["React + TypeScript SPA<br/>Firebase Web SDK (onValue / update / push)"]
    end

    Core0 -->|"HTTPS PUT/POST /telemetry/*.json"| RTDB
    Core0 -->|"HTTPS GET /actuators.json"| RTDB
    WebApp <-->|"Sign In / ID Token"| Auth
    WebApp <-->|"Real-time WebSocket Sync (onValue)"| RTDB
    Hosting -->|"Serves frontend/dist"| WebApp
```

---

## 2. Firebase Plan Options (Free Spark vs. Blaze)

ApisGuard is designed to work **100% free** on the **Firebase Spark Plan** (no credit card required), with an optional upgrade path to **Cloud Functions** on the **Blaze Plan**:

| Layer | Option A: Free Spark Plan *(Recommended to Start)* | Option B: Blaze Plan (With Cloud Functions) |
| :--- | :--- | :--- |
| **Telemetry Ingest** | ESP32 sends HTTPS `PUT` to `/telemetry/latest.json` and `POST` to `/telemetry/history.json` directly | ESP32 posts to an HTTPS Cloud Function, which validates & writes to RTDB |
| **Actuator Control** | React writes `/actuators` directly; ESP32 polls `/actuators.json` every `1.5s` | React writes `/actuators`; Cloud Function logs command & sets `dispenseUntil` |
| **Alert & Auto-Feed Rules** | Evaluated on ESP32 (safety-critical pump shutoff + tilt/temp) and/or in React dashboard while open | Evaluated 24/7 in Cloud Functions triggered by `onValueCreated('/telemetry/history/{id}')` |
| **Syrup Pump Safety Shutoff** | **Always enforced locally on ESP32** (`millis()` 5-second hard shutoff regardless of Wi-Fi) | Enforced both via `dispenseUntil` timestamp and ESP32 local `millis()` safety timer |
| **Hosting & Auth** | Free Firebase Hosting + Firebase Auth | Free tier + pay-as-you-go overages |

---

## 3. Firebase Realtime Database JSON Schema

All hive data lives under a single clean JSON tree in Firebase Realtime Database:

```json
{
  "telemetry": {
    "latest": {
      "timestamp": 1794762000,
      "metrics": {
        "temperature": 34.8,
        "humidity": 58.2,
        "thermalProbes": {
          "top": 35.6,
          "middle": 34.9,
          "bottom": 33.2
        },
        "weightKg": 3.85,
        "dailyWeightDeltaKg": 0.24,
        "harvestReady": false,
        "beesIn": 142,
        "beesOut": 136,
        "motion": {
          "tiltDeg": 0.4,
          "theftAlert": false,
          "fallDetected": false
        }
      },
      "location": {
        "latitude": 6.927079,
        "longitude": 79.861244,
        "altitudeMeters": 14.5,
        "satellites": 9,
        "isGeofenceSafe": true
      },
      "device": {
        "batteryPct": 92,
        "batteryVoltage": 12.42,
        "batteryCurrentMa": 215,
        "wifiRssi": -65,
        "online": true
      }
    },
    "history": {
      "-OGx9Abc123": {
        "recordedAt": "2026-12-21T05:30:00.000Z",
        "timestamp": 1794762000,
        "temperature": 34.8,
        "humidity": 58.2,
        "tempTop": 35.6,
        "tempMiddle": 34.9,
        "tempBottom": 33.2,
        "weightKg": 3.85,
        "beesIn": 142,
        "beesOut": 136
      }
    }
  },
  "actuators": {
    "entranceGate": {
      "position": "OPEN",
      "angle": 0,
      "updatedAt": 1794762000
    },
    "syrupDispenser": {
      "isDispensing": false,
      "mode": "AUTO",
      "durationSec": 5,
      "dispenseUntil": 0,
      "lastDispensedAt": "2026-12-21T04:48:00.000Z"
    }
  },
  "alerts": {
    "-OGx9Alert1": {
      "alertType": "HIGH_TEMP",
      "severity": "warning",
      "message": "Upper honey super probe peaked at 36.2 °C",
      "isResolved": false,
      "createdAt": "2026-12-21T05:18:00.000Z"
    }
  },
  "logs": {
    "-OGx9Log1": {
      "timestamp": "2026-12-21T05:20:00.000Z",
      "category": "actuator",
      "message": "Entrance gate moved to GUARD_MODE (70°)",
      "status": "acknowledged"
    }
  },
  "settings": {
    "homeLatitude": 6.927079,
    "homeLongitude": 79.861244,
    "geofenceRadiusMeters": 50,
    "maxTempThreshold": 36.0,
    "minTempThreshold": 30.0,
    "minHumidityThreshold": 45.0,
    "maxHumidityThreshold": 75.0,
    "heatMapMinTemp": 31.5,
    "heatMapIdealLowTemp": 34.5,
    "heatMapIdealHighTemp": 35.6,
    "heatMapHotTemp": 36.2,
    "rapidWeightLossKg": 0.5,
    "harvestWeightKg": 4.2,
    "scaleTareOffset": 0,
    "minBeeTraffic": 10,
    "tamperTiltDeg": 10.0,
    "fallTiltDeg": 35.0,
    "lowBatteryPct": 20
  }
}
```

---

## 4. Real-Time Data Flow Sequence

```mermaid
sequenceDiagram
    participant ESP as ESP32 (Hive 01)
    participant RTDB as Firebase RTDB
    participant UI as React Dashboard

    Note over UI,RTDB: 1. Initial Load & Subscriptions
    UI->>RTDB: onValue("/telemetry/latest")
    UI->>RTDB: onValue("/actuators")
    UI->>RTDB: onValue("/alerts") & onValue("/logs")
    UI->>RTDB: onValue("/settings")

    Note over ESP,RTDB: 2. Telemetry Stream (every 3s)
    ESP->>RTDB: HTTPS PUT /telemetry/latest.json
    ESP->>RTDB: HTTPS POST /telemetry/history.json
    RTDB-->>UI: Instant WebSocket push -> KPI Cards, Map & Charts update

    Note over UI,ESP: 3. Remote Actuator Control
    UI->>RTDB: update("/actuators/entranceGate", { position: "GUARD_MODE", angle: 70 })
    UI->>RTDB: push("/logs", { category: "actuator", message: "..." })
    ESP->>RTDB: HTTPS GET /actuators.json (every 1.5s)
    RTDB-->>ESP: { entranceGate: { angle: 70 }, syrupDispenser: { isDispensing: false } }
    ESP->>ESP: Move Servo to 70°
```

---

## 5. Dual-Core ESP32 Execution Model

To prevent slow HTTPS TLS handshakes from dropping fast bee IR beam pulses, the ESP32 firmware splits responsibilities across both CPU cores:

- **Core 1 (Real-Time Sensor & ISR Core)**:
  - Runs `FALLING`-edge hardware interrupts (`IRAM_ATTR`) on `GPIO 32` & `GPIO 33` with `4 ms` debounce and `1.2 s` transit pairing.
  - Performs non-blocking `DS18B20` conversions (`setWaitForConversion(false)`), periodic `DHT22` reads (every `6 s`), `MPU6050` tilt math, `INA219` voltage/current reads, `HX711` load cell averaging, and `NEO-6M` NMEA parsing.
  - Enforces a local `millis()` hard shutoff timer on the syrup pump (`D23`).
- **Core 0 (FreeRTOS Network Task)**:
  - Holds `WiFiClientSecure` connections for Firebase HTTPS REST (`PUT /telemetry/latest.json`, `POST /telemetry/history.json`, `GET /actuators.json`).
  - Exchanges JSON strings and actuator targets with Core 1 via `portMUX_TYPE` critical sections.

---

## 6. Frontend Data Layer Abstraction

Because the current UI in `frontend/` cleanly isolates state inside custom hooks, wiring Firebase requires zero layout changes:

| Hook | Current (UI-Only Mock) | With Firebase RTDB |
| :--- | :--- | :--- |
| `src/hooks/useLiveTelemetry.ts` | Returns `MOCK_TELEMETRY` & `MOCK_ALERTS` | Subscribes to `ref(db, 'telemetry/latest')` & `ref(db, 'alerts')` via `onValue()` |
| `src/hooks/useActuatorControl.ts` | Local React state + `setTimeout` | Subscribes to `ref(db, 'actuators')` & `ref(db, 'logs')`; calls `update()` & `push()` |
| `src/hooks/useHistoricalData.ts` | Generates 20 mock points per range | Queries `query(ref(db, 'telemetry/history'), orderByChild('timestamp'), limitToLast(200))` and buckets by range |
| `src/App.tsx` & `src/pages/AuthPage.tsx` | Local `DEMO_USER` state | Uses `onAuthStateChanged()`, `signInWithEmailAndPassword()`, `createUserWithEmailAndPassword()`, `signOut()` |
