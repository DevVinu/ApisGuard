# ApisGuard — Complete Project Checklist & Reference

Everything else you need to take **ApisGuard** from the finished React UI design all the way to a live **Firebase + ESP32** deployment.

---

## 1. Environment Variables Template

### Frontend (`frontend/.env`)
Create `frontend/.env` (never commit this file to Git) once you register your Firebase Web App:

```dotenv
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.asia-southeast1.firebasedatabase.app
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef123456
```

### ESP32 Firmware (`firmware/ApisGuard_Firebase/secrets.h`)
Keep credentials out of `.ino` files by placing them in a git-ignored `secrets.h`:

```cpp
#pragma once

#define WIFI_SSID           "YOUR_WIFI_NAME"
#define WIFI_PASSWORD       "YOUR_WIFI_PASSWORD"
#define FIREBASE_DB_URL     "https://your_project-default-rtdb.asia-southeast1.firebasedatabase.app"
#define FIREBASE_AUTH_TOKEN "YOUR_FIREBASE_TOKEN_OR_SECRET"
```

---

## 2. Required Arduino IDE / PlatformIO Libraries (ESP32)

Install these libraries before compiling the ESP32 sketch:

| Library | Used For |
| :--- | :--- |
| **ESP32 Board Package** (Espressif Systems) | `WiFi.h`, `WiFiClientSecure.h`, `HTTPClient.h`, `Wire.h` |
| **ArduinoJson** (by Benoit Blanchon, v7) | Building telemetry JSON & parsing `/actuators.json` |
| **DHT sensor library** (Adafruit) + **Adafruit Unified Sensor** | `DHT22` temperature & humidity |
| **OneWire** + **DallasTemperature** | `3x DS18B20` thermal probes on `D19` |
| **Adafruit INA219** | Battery voltage (`V`), current (`mA`), capacity (`%`) |
| **TinyGPSPlus** (by Mikal Hart) | `NEO-6M` GPS NMEA decoding on `UART2` |
| **ESP32Servo** (by Kevin Harrington) | Entrance gate PWM servo on `D27` |
| **HX711** (by Bogdan Necula) | 5 kg load cell amplifier on `D25` / `D26` |

---

## 3. End-to-End Verification Checklist

### A. UI Design Verification (Works Today — No Backend Needed)
- [x] `npm run build` (`tsc --noEmit && vite build`) passes with zero errors.
- [ ] Open `http://localhost:5173` and verify **Dark** and **Light** Looseleaf themes via **Settings**.
- [ ] Test **Overview (`/`)**: Leaflet map loads, Satellite/Map toggle works, **Edit Fence** slider & click-to-move updates safe zone badge.
- [ ] Test **Controls (`/controls`)**: Clicking `Open` / `Guard` / `Closed` updates gate angle; toggling `Auto-Feed` and clicking `Dispense Syrup` updates state & logs.
- [ ] Test **Charts (`/charts`)**: Switch between **Temp & Humidity**, **2D Heat Map** (test *Edit Heat Thresholds* & cell hover), and **Weight Flow**; test granularity selector (`Seconds`–`Yearly`) and **Download Report (CSV)**.
- [ ] Test **Logs (`/logs`)**: Filter by `all` / `actuator` / `alert` / `system`, dismiss alert banner, test `Clear Logs`.
- [ ] Test **Auth Screen**: Click **Settings -> Log Out** to verify Sign In / Register screen, then sign back in.
- [ ] Test **Mobile Viewport (`< 768px`)**: Confirm sticky bottom 4-tab nav bar and 2x2 KPI grid render cleanly.

### B. Firebase Integration Verification (Next Phase)
- [ ] Firebase Authentication Email/Password login & registration work end-to-end.
- [ ] Writing to `/telemetry/latest` updates Overview KPIs & Map within `< 1 s`.
- [ ] Changing thresholds in Settings persists across page refreshes (stored in `/settings`).
- [ ] Changing Entrance Gate or Syrup Dispenser writes to `/actuators` and `/logs`.
- [ ] Realtime Database rules reject unauthenticated reads/writes.

### C. Hardware + Cloud End-to-End Verification
- [ ] ESP32 connects to Wi-Fi and pushes HTTPS telemetry every `3 s` without dropping IR bee counts.
- [ ] Moving the hive (or spoofing GPS > `50 m` from home) triggers `GEOFENCE BREACH`.
- [ ] Tilting the hive `>= 10°` shows `TAMPER`; `>= 35°` shows `FALL`.
- [ ] Triggering `Dispense Syrup` runs pump for `5 s` and **always shuts off locally** even if Wi-Fi drops mid-dispense.

---

## 4. Deploying the Web Dashboard to Firebase Hosting

Once Firebase is wired up, deploy to free HTTPS hosting in 4 commands:

```powershell
# 1. Install Firebase CLI (one-time)
npm install -g firebase-tools

# 2. Sign in & initialize hosting in the project root
firebase login
cd c:\project\ApisGuard
firebase init hosting
# Choose: Existing project -> apisguard
# Public directory: frontend/dist
# Configure as single-page app (rewrite all URLs to /index.html): Yes

# 3. Build production React bundle
cd c:\project\ApisGuard\frontend
npm run build

# 4. Deploy live!
cd c:\project\ApisGuard
firebase deploy --only hosting
```

---

## 5. Common Troubleshooting Guide

| Issue | Likely Cause | Fix |
| :--- | :--- | :--- |
| **ESP32 reboots when Servo or Pump turns on** | Voltage dip / brownout on 5V rail | Verify Buck output is `5.00 V`, add/check `1000 µF` cap across `5V` & `GND`, never power actuators from ESP32 `3V3`. |
| **DS18B20 reads `-127.0 °C`** | Missing pull-up resistor or loose `D19` wire | Ensure a `4.7 kΩ` resistor connects `GPIO 19` to `3.3V` and verify probe ROM addresses. |
| **ESP32 HTTPS returns `-1` or `401`** | TLS cert issue or expired/wrong Firebase token | Confirm `secureClient.setInsecure()` is called before `http.begin()`, check `databaseURL` ends with `.firebasedatabase.app` (no trailing slash), and verify `?auth=` token. |
| **React app gets `PERMISSION_DENIED`** | RTDB rules require sign-in before reading | Ensure `useLiveTelemetry` / `useActuatorControl` only attach `onValue()` listeners after `onAuthStateChanged` confirms a logged-in user. |
| **HX711 weight drifts over time** | Loose mechanical mounting or missing tare | Rigidly mount load cell with spacers, recalibrate with known `1 kg` weight, and save `scaleTareOffset`. |
| **GPS shows `0` satellites indoors** | Weak satellite signal inside buildings | Move NEO-6M ceramic antenna near a window or outdoors (cold fix takes `30–90 s`). |
