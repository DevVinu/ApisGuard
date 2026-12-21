# ApisGuard — Firebase Realtime Database Setup & Data Guide

Step-by-step guide to creating your **Firebase Realtime Database**, collecting the exact credentials needed to wire the React web app and ESP32, setting security rules, and reading/writing live hive data.

---

## 1. Checklist: What to Give Me After Creating Your Firebase Project

Once you complete Steps 2–4 below, send me these items (or place them in `frontend/.env`):

1. **Firebase Web App Config** (found in *Project Settings -> General -> Your apps -> SDK setup and configuration*):
   - `apiKey`
   - `authDomain`
   - `databaseURL` *(very important — looks like `https://<your-project>-default-rtdb.asia-southeast1.firebasedatabase.app`)*
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
2. **Your Preferred Firebase Plan**:
   - **Spark (100% Free, no credit card)** — Direct RTDB access from React & ESP32 *(recommended to start)*, OR
   - **Blaze (Pay-as-you-go)** — Adds Cloud Functions for 24/7 server-side alert evaluation.
3. **Database Auth Method for ESP32** *(choose one)*:
   - **Option 1 (Recommended, modern)**: Create a dedicated Firebase Auth email/password account for the ESP32 (e.g., `esp32-hive01@apisguard.io`) so the ESP32 signs in via Firebase Auth REST API and uses a short-lived `idToken`.
   - **Option 2 (Quickest for prototype)**: Use a **Database Secret** (*Project Settings -> Service accounts -> Database secrets*) as `?auth=<SECRET>` on ESP32 REST URLs. *(Keep this secret strictly in `firmware/secrets.h`, never in React frontend code or public Git!)*
4. **Your Home Base GPS Coordinates** *(optional, can also be edited on the map later)*:
   - Default `homeLatitude`, `homeLongitude`, and `geofenceRadiusMeters` (default `50 m`).

> **Security Tip:** Never commit `frontend/.env` or `firmware/secrets.h` to a public GitHub repository. Both are excluded in `.gitignore`.

---

## 2. Step-by-Step Firebase Console Setup

### Step A — Create the Firebase Project
1. Open [Firebase Console](https://console.firebase.google.com/) and sign in with your Google account.
2. Click **Create a project** -> name it **`apisguard`** (or `apisguard-iot`).
3. You can disable Google Analytics (not required) and click **Create project**.

### Step B — Enable Firebase Authentication
1. In the left sidebar, open **Build -> Authentication**.
2. Click **Get started**.
3. Under **Sign-in method**, click **Email/Password**, toggle **Enable** ON, and click **Save**.
4. *(Optional)* Go to **Users -> Add user** to pre-create your beekeeper login (and a separate `esp32-hive01@...` user if using Option 1 for ESP32 auth).

### Step C — Create the Realtime Database
1. In the left sidebar, open **Build -> Realtime Database**.
2. Click **Create Database**.
3. Choose the region closest to you (e.g., **Singapore `asia-southeast1`** for Sri Lanka / South Asia, or **United States `us-central1`**).
4. Start in **Locked mode** (we will apply clean rules right below) and click **Enable**.
5. Copy the **Database URL** shown at the top of the Data tab (e.g. `https://apisguard-xxxx-default-rtdb.asia-southeast1.firebasedatabase.app`).

### Step D — Register Your React Web App
1. Click the **Gear Icon -> Project settings -> General**.
2. Scroll down to **Your apps** and click the **Web (`</>`)** icon.
3. App nickname: **`ApisGuard Web`** (you can check *Also set up Firebase Hosting* now or later).
4. Click **Register app** and copy the `firebaseConfig` object.

---

## 3. Initial Database Seed JSON

In Firebase Console -> **Realtime Database -> Data**, click the **three-dot menu (`⋮`) -> Import JSON** and import this starter seed so `settings` and `actuators` exist immediately:

```json
{
  "actuators": {
    "entranceGate": {
      "position": "OPEN",
      "angle": 0,
      "updatedAt": 0
    },
    "syrupDispenser": {
      "isDispensing": false,
      "mode": "AUTO",
      "durationSec": 5,
      "dispenseUntil": 0,
      "lastDispensedAt": null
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

## 4. Realtime Database Security Rules

Open **Realtime Database -> Rules**, paste the following rules, and click **Publish**:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null",
    "telemetry": {
      "history": {
        ".indexOn": ["timestamp", "recordedAt"]
      }
    },
    "alerts": {
      ".indexOn": ["isResolved", "createdAt"]
    },
    "logs": {
      ".indexOn": ["timestamp", "category"]
    }
  }
}
```

- Adding `.indexOn` ensures `orderByChild('timestamp')` queries for charts stay fast and warning-free.
- Only signed-in Firebase Auth users (your React beekeeper login and/or authenticated ESP32 account) can read or write data.

---

## 5. How to Get & Write Data in React (`frontend/`)

Install the Firebase Web SDK inside `frontend/`:

```powershell
cd c:\project\ApisGuard\frontend
npm install firebase
```

### 5.1 Initialize Firebase (`frontend/src/services/firebase.ts`)
```ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
```

### 5.2 Subscribe to Live Telemetry (`GET` in real time)
```ts
import { onValue, ref } from 'firebase/database';
import { db } from '../services/firebase';
import type { LiveTelemetry } from '../types/telemetry';

const latestRef = ref(db, 'telemetry/latest');
const unsubscribe = onValue(latestRef, (snapshot) => {
  const data = snapshot.val() as LiveTelemetry | null;
  if (data) {
    setTelemetry(data);
  }
});
// Call unsubscribe() in useEffect cleanup
```

### 5.3 Query Historical Readings for Charts (`GET` last N points)
```ts
import { limitToLast, onValue, orderByChild, query, ref } from 'firebase/database';
import { db } from '../services/firebase';

const historyQuery = query(
  ref(db, 'telemetry/history'),
  orderByChild('timestamp'),
  limitToLast(20)
);

const unsubscribe = onValue(historyQuery, (snapshot) => {
  const points: HistoricalPoint[] = [];
  snapshot.forEach((child) => {
    points.push(child.val());
  });
  setHistory(points);
});
```

### 5.4 Send Actuator Commands & Append Logs (`UPDATE` + `PUSH`)
```ts
import { push, ref, update } from 'firebase/database';
import { db } from '../services/firebase';

// Move Entrance Gate Servo
await update(ref(db, 'actuators/entranceGate'), {
  position: 'GUARD_MODE',
  angle: 70,
  updatedAt: Math.floor(Date.now() / 1000),
});

// Log the action
await push(ref(db, 'logs'), {
  timestamp: new Date().toISOString(),
  category: 'actuator',
  message: 'Entrance gate moved to GUARD_MODE (70°)',
  status: 'sent',
});
```

### 5.5 Save Custom Thresholds & Geofence (`UPDATE`)
```ts
import { ref, update } from 'firebase/database';
import { db } from '../services/firebase';

await update(ref(db, 'settings'), {
  geofenceRadiusMeters: 75,
  maxTempThreshold: 36.5,
});
```

---

## 6. How to Send & Receive Data from ESP32 (HTTPS REST API)

Firebase RTDB exposes a built-in HTTPS REST API—no heavy third-party Firebase library is required on the ESP32 (`WiFiClientSecure` + `HTTPClient` + `ArduinoJson` are enough!).

### 6.1 Key REST Endpoints

Replace `<DB_URL>` with your Realtime Database URL (without trailing slash) and `<TOKEN>` with either a Firebase Auth `idToken` or Database Secret:

| Action | HTTP Method | URL |
| :--- | :---: | :--- |
| **Update latest snapshot** | `PUT` | `<DB_URL>/telemetry/latest.json?auth=<TOKEN>` |
| **Append chart history point** | `POST` | `<DB_URL>/telemetry/history.json?auth=<TOKEN>` |
| **Poll actuator commands** | `GET` | `<DB_URL>/actuators.json?auth=<TOKEN>` |
| **Reset `isDispensing` after 5s** | `PATCH` | `<DB_URL>/actuators/syrupDispenser.json?auth=<TOKEN>` |
| **Read latest thresholds** | `GET` | `<DB_URL>/settings.json?auth=<TOKEN>` |

### 6.2 ESP32 HTTPS Example Snippet
```cpp
#include <WiFiClientSecure.h>
#include <HTTPClient.h>

WiFiClientSecure secureClient;

void setupFirebaseClient() {
  // For quick setup; replace with Google Trust Services Root CA for strict TLS pinning
  secureClient.setInsecure();
}

void pushLatestTelemetry(const String& jsonPayload) {
  HTTPClient http;
  String url = String(FIREBASE_DB_URL) + "/telemetry/latest.json?auth=" + FIREBASE_AUTH_TOKEN;
  http.begin(secureClient, url);
  http.addHeader("Content-Type", "application/json");
  int code = http.PUT(jsonPayload);
  http.end();
}

String fetchActuatorsJson() {
  HTTPClient http;
  String url = String(FIREBASE_DB_URL) + "/actuators.json?auth=" + FIREBASE_AUTH_TOKEN;
  http.begin(secureClient, url);
  int code = http.GET();
  String body = (code == 200) ? http.getString() : "";
  http.end();
  return body;
}
```

> **Tip:** To avoid filling Firebase storage too fast, `PUT /telemetry/latest.json` every **3 seconds** for smooth live KPIs, and `POST /telemetry/history.json` every **30–60 seconds** (or on significant sensor change) for historical charts.

---

## 7. Quick Test from Windows PowerShell (No ESP32 Required)

Once your Firebase RTDB is created, test writing a live telemetry packet from PowerShell and watch your React dashboard update instantaneously:

```powershell
$dbUrl = "https://<YOUR-PROJECT>-default-rtdb.<REGION>.firebasedatabase.app"
$token = "<YOUR_AUTH_TOKEN_OR_SECRET>"

$body = @{
  timestamp = [int][double]::Parse((Get-Date -UFormat %s))
  metrics = @{
    temperature = 35.1
    humidity = 57.5
    thermalProbes = @{ top = 35.8; middle = 35.0; bottom = 33.4 }
    weightKg = 3.92
    dailyWeightDeltaKg = 0.28
    harvestReady = $false
    beesIn = 158
    beesOut = 149
    motion = @{ tiltDeg = 0.3; theftAlert = $false; fallDetected = $false }
  }
  location = @{
    latitude = 6.927110
    longitude = 79.861260
    altitudeMeters = 14.5
    satellites = 10
    isGeofenceSafe = $true
  }
  device = @{
    batteryPct = 91
    batteryVoltage = 12.38
    batteryCurrentMa = 210
    wifiRssi = -64
    online = $true
  }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Method Put -Uri "$dbUrl/telemetry/latest.json?auth=$token" -ContentType "application/json" -Body $body
```
