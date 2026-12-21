# ApisGuard — Smart IoT Beehive Monitoring System

An IoT beehive monitoring, anti-theft GPS geofencing, 2D thermal heat mapping, and automated sugar syrup feeding system powered by **ESP32**, **Firebase Realtime Database**, and a **React + TypeScript** Looseleaf Paper-and-Ink web dashboard.

---

## Documentation Index

| Document | Description |
| :--- | :--- |
| **[Project Overview](./docs/PROJECT_OVERVIEW.md)** | Executive summary, core capabilities, Looseleaf UI overview, alert thresholds, and roadmap. |
| **[System Architecture](./docs/ARCHITECTURE.md)** | Firebase Realtime Database architecture, Spark vs. Blaze plans, RTDB JSON schema, sequence flows, and dual-core ESP32 model. |
| **[Circuit Structure](./docs/CIRCUIT_STRUCTURE.md)** | Complete BOM, 4S/INA219/5V power stage diagram, verified ESP32 DEVKIT V1 GPIO pinout, wiring notes, and bench-test checklist. |
| **[Prototype Board Layout](./docs/PROTOTYPE_BOARD_LAYOUT.md)** | Physical perfboard layout separating on-board modules from pluggable wired hive sensors (`J1`–`J8`), noise isolation, and soldering order. |
| **[File Structure](./docs/FILE_STRUCTURE.md)** | Complete directory map of `frontend/`, `docs/`, and upcoming Firebase & `firmware/` files. |
| **[Firebase Setup & Data Guide](./docs/FIREBASE_SETUP_AND_DATA_GUIDE.md)** | Step-by-step Firebase Console setup, required credentials, RTDB security rules, and React/ESP32 read & write examples. |
| **[Development Checklist](./docs/DEVELOPMENT_CHECKLIST.md)** | `.env` & `secrets.h` templates, Arduino libraries, end-to-end verification tests, Firebase Hosting deploy, and troubleshooting. |

---

## Quick Start (Web UI Preview)

The React dashboard currently runs in standalone **UI Preview Mode** with realistic mock beehive telemetry so every page, map, chart, 2D heat map, control, log, and auth screen works out of the box:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
