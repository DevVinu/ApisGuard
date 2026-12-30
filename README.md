# ApisGuard — Smart IoT Beehive Monitoring System

An IoT beehive monitoring, anti-theft GPS geofencing, 2D thermal heat mapping, automated syrup feeding, **LoRa offline fallback**, **AI (YOLO) insect detection with ESP32-CAM + microSD**, and **mist sprayer deterrent** system powered by **ESP32**, **Firebase Auth & Realtime Database**, and a **React + TypeScript** Looseleaf Paper-and-Ink web dashboard.

---

## Documentation Index

All project documentation has been consolidated into **2 master guides**:

| Document | Description |
| :--- | :--- |
| **[Hardware, Components, Tronic.lk Prices & Board Layout](./docs/HARDWARE_AND_COMPONENTS.md)** | Complete BOM with verified **Tronic.lk (LKR)** prices, `4× 3.3V` battery notes, **LoRa `Ra-02`**, **ESP32-CAM (`OV3660`) + 32 GB SD**, **Mist Pump/Atomizer**, zero-conflict GPIO pinouts, **`PY 8×12 cm` (`43 × 29` hole, `2.54 mm` pitch) perfboard layout**, soldering order, and bench-test checklist. |
| **[System Architecture, Firebase & Project Guide](./docs/SYSTEM_GUIDE.md)** | Project overview, Wi-Fi / LoRa / AI (YOLO) architecture diagram, Firebase Auth & RTDB setup/schema, thresholds, repository structure, firmware libraries, and deployment roadmap. |

---

## Quick Start (Web Dashboard)

The React dashboard is wired to **Firebase Auth & Realtime Database** (`apisguard-a1f8a`). Make sure **Email/Password Auth** is enabled and [`database.rules.json`](./database.rules.json) is published in Firebase Console, then run:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser and register or sign in.
