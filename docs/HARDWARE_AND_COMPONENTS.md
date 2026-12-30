# ApisGuard — Complete Hardware, Components, Tronic.lk Prices & Board Layout

Master hardware reference for **ApisGuard**, including all sensors, actuators, **LoRa offline fallback**, **ESP32-CAM + microSD AI (YOLO) insect detection**, **Mist Pump deterrent**, **4× 3.3V battery pack**, verified **Tronic.lk (Sri Lanka) prices**, zero-conflict GPIO pinouts, and the **`PY 8×12 cm` (`43 × 29` holes, `2.54 mm` pitch) prototype board layout**.

---

## 1. Power System Note: 4× 3.3V Battery Pack (`4S LiFePO4`)

You are using **4× 3.3V cells in series** (`4S`, typically **LiFePO4**):

| Parameter | 4× 3.3V (`4S LiFePO4`) | Notes for ApisGuard |
| :--- | :---: | :--- |
| **Nominal Voltage** | `~12.8 V – 13.2 V` | Much flatter discharge curve than Li-ion (`3.7V/cell`). |
| **Full Charge Voltage** | `~14.4 V – 14.6 V` | Safe within `INA219` (`0–26 V`) and `LM2596` Buck (`3–40 V`). |
| **Safe Low Cutoff** | `~10.8 V – 11.2 V` | Trigger `LOW_BATTERY` alert (`<= 20%`) around `11.6 V – 11.8 V`. |
| **Regulated System Rail** | **`5.00 V ± 0.05 V`** | Tune the `LM2596` Buck Converter with a multimeter **before** attaching any ESP32! |

> **WARNING:** Never connect the `4S` battery directly to the ESP32 `VIN`, Servo, Pumps, or `ESP32-CAM`. Everything runs from the **regulated `5.00 V` Buck rail** (with a **`1000 µF` electrolytic capacitor** across `5V` and `GND` for anti-brownout protection), and low-power sensors run from the **`3.3V` rail**. Tie all grounds into one **Common GND**.

---

## 2. Complete Bill of Materials (BOM) & Tronic.lk Prices

Prices below are **verified from `tronic.lk` listings** (LKR) as of December 2026. Stock status and pricing can change—confirm before ordering.

### A. Core Controller & Existing Hive Sensors / Actuators

| Qty | Component | Tronic.lk Item / Spec | Unit Price (LKR) | Stock Status | Purpose in ApisGuard |
| :-: | :--- | :--- | :---: | :---: | :--- |
| 1 | **Main MCU** | NodeMCU ESP32 Dev Board (Type-C 30-pin / MicroUSB 38-pin) | `1,350` / `1,400` | In Stock | Main hive controller (Wi-Fi + LoRa + sensors + relays) |
| 1 | **Climate Sensor** | `DHT22 / AM2302` Temp & Humidity Module | `450` | In Stock | Internal hive temperature (`°C`) & humidity (`%`) |
| 3 | **Thermal Probes** | `DS18B20` Waterproof Probe (1 m cable) | `320` × 3 = `960` | In Stock | Top / Middle / Bottom vertical 2D thermal heat map |
| 1 | **Pull-Up Resistor** | `4.7 kΩ` (or `4.44 kΩ` measured) | *~10* | Common part | Required 1-Wire pull-up between `D19` & `3.3V` |
| 2 | **Bee Counter** | IR Obstacle Avoidance Module (`KY-032` / `LM393` preset) | `320` × 2 = `640` *(preset `70` OOS)* | In Stock (`KY-032`) | Outer & Inner directional bee foraging counter |
| 1 | **Tilt / Theft IMU** | `MPU-6050` 6-Axis Accelerometer & Gyroscope | `750` | In Stock | Hive tilt, tamper (`>= 10°`), and fall (`>= 35°`) detection |
| 1 | **Battery Monitor** | `INA219` I2C Current/Voltage Sensor (`0–26V, 3.2A`) | `350` | In Stock | Monitors `4S` pack voltage (`V`), draw (`mA`), and `%` |
| 1 | **GPS Module** | Mini Ublox `NEO-6M` GPS w/ Antenna (`MD0327`) | `1,100` | In Stock | Live GPS coordinates & anti-theft geofence |
| 1 | **Weight Amplifier** | `HX711` Dual-Channel 24-bit ADC Module | `160` | In Stock | Amplifies millivolt load cell signal |
| 1 | **Load Cell** | `5 kg` Parallel Beam Load Cell (`MD0487`) | `440` | Out of Stock | Hive weight, rapid weight loss, & harvest readiness |
| 1 | **Entrance Gate** | `MG996` Servo Motor (Plastic / Metal Wheel Full Set) | `1,150` / `1,350` | In Stock | Gate presets: `0°` Open / `70°` Guard / `90°` Closed |
| 1 | **Syrup Pump** | Ultra-Quiet Submersible Pump (`120L/H, 3–6VDC` Type 3) | `160` | In Stock | Automated/manual emergency sugar syrup feeding |
| 1 | **Buck Converter** | `LM2596S` 3–40V → 1.5–35V 4A Step-Down Module | `250` *(with display: `690`)* | In Stock | Steps `4× 3.3V` down to regulated `5.00 V` |
| 1 | **Relay Module** | `5V` 2-Channel (or 4-Channel) Relay w/ Optocoupler | *~400* (`4-ch`: `560`) | In Stock (`4-ch`) | Switches **Syrup Pump** (`CH1`) & **Mist Pump** (`CH2`) |
| 1 | **Anti-Brownout Cap** | `1000 µF` Electrolytic Capacitor (`25V`) | *~30–50* | Common part | Smooths servo/pump current spikes on `5V` rail |

### B. New Feature Components (LoRa Fallback + AI Insect Detection + Mist Deterrent)

| Qty | Component | Tronic.lk Item / Spec | Unit Price (LKR) | Stock Status | Purpose in ApisGuard |
| :-: | :--- | :--- | :---: | :---: | :--- |
| 2 | **LoRa Transceiver** | `LoRa Ra-02 SX1278` 433 MHz (`MD0532`) | `1,750` × 2 = `3,500` | In Stock | **1 on hive** + **1 on local gateway** for no-Wi-Fi fallback |
| 2 | **433 MHz Antenna** | RF 433 MHz Whip Antenna 2–3 dBi (`MD0164`) | `280` × 2 = `560` | In Stock | Long-range LoRa link *(never power Ra-02 without antenna!)* |
| 1 | **Gateway ESP32** | NodeMCU ESP32 Dev Board (Type-C 30-pin) | `1,350` | In Stock | Local LoRa receiver → Wi-Fi/USB bridge to web dashboard |
| 1 | **AI Camera Board** | `ESP32-CAM` with **OV3660 (3MP)** *(OV2640 discontinued)* | `2,750` *(OV5640 5MP: `4,700`)* | In Stock | Captures entrance images for YOLO pest/insect detection |
| 1 | **USB-to-TTL Flasher** | `FT232RL` USB to TTL Adapter (`MD0128`) | `400` | In Stock | Required to upload firmware to `ESP32-CAM` |
| 1 | **SD Storage** | Kingston / SanDisk **32 GB Class 10 microSD** | `~1,900 – 2,000` | In Stock | Stores captured pest/insect images in `ESP32-CAM` slot |
| 1 | **Mist Deterrent** | **Option 1 (Atomizer):** Type-C Ultrasonic Mist Maker (`MD0853`)<br/>**Option 2 (Pump):** Submersible Pump (`3–6VDC`) + fine mist nozzle | `550`<br/>`160` + *nozzle* | In Stock | Sprays fine water mist when YOLO detects invading insects |

> **Estimated Total (Tronic.lk parts):**
> - **Base hive kit (existing features):** ~`Rs. 8,300 – 8,700` *(excluding 4× 3.3V batteries, wires, perfboard, box)*
> - **New upgrades (2× LoRa + antennas + gateway ESP32 + ESP32-CAM OV3660 + FT232RL + 32GB SD + mist maker):** ~`Rs. 10,960 – 11,060`
> - **Complete ApisGuard v2 hardware:** ~**`Rs. 19,200 – 19,800`** *(excluding batteries, enclosure, & perfboard)*

---

## 3. How Each New Feature Works

### 3.1 LoRa 433 MHz Offline Fallback (No Wi-Fi Needed)
When the beehive is out of Wi-Fi range (remote apiary / farm):
- **Normal Mode (Wi-Fi available):** Hive ESP32 pushes JSON straight to **Firebase Realtime Database** over HTTPS; beekeeper monitors from **anywhere over the internet**.
- **Offline / Nearby Mode (No Wi-Fi):** Hive ESP32 automatically switches to **LoRa `Ra-02 SX1278` (433 MHz)** and broadcasts compact telemetry packets every `5–10 s` (and immediate packets on theft/fall/geofence/insect alerts).
- **Beekeeper Local Receiver Gateway:** A second **ESP32 + LoRa `Ra-02`** stays with the beekeeper (powered via USB/phone power bank). It receives LoRa packets and either:
  1. Hosts a local **Wi-Fi AP web dashboard / WebSocket stream** when the beekeeper is near the hive (zero internet required), **OR**
  2. Forwards queued packets to **Firebase RTDB** once the receiver reconnects to phone hotspot / home Wi-Fi.
- **Safety:** Always attach the **433 MHz antenna** before powering on `Ra-02`, and power it strictly from **`3.3V`** (not `5V`!).

### 3.2 AI Insect Detection (YOLO + ESP32-CAM + microSD)
Because the `ESP32-CAM` lacks enough RAM/CPU to run full YOLOv8/v5 directly at high accuracy, use the clean **Edge-Capture + YOLO-Host** architecture:
1. **`ESP32-CAM (OV3660)`** mounts facing the **hive entrance landing board** (in a small weather-shielded hood).
2. On motion / periodic interval (e.g., every `1–3 s` during daylight):
   - Saves a JPEG snapshot to the **32 GB microSD card** (`/captures/YYYYMMDD_HHMMSS.jpg`).
   - Streams or posts the frame over local Wi-Fi to your **YOLO detection service** (Python laptop / Raspberry Pi / PC running a lightweight `YOLOv8n` / `YOLO11n` model trained on **hornets, wasps, wax moths, and ants**).
3. When YOLO flags an **invading insect** above confidence threshold (e.g., `conf >= 0.55`):
   - Tags/saves the image path to microSD (`/alerts/...`) and logs an `INSECT_DETECTED` alert to Firebase (if online).
   - Pulls the **AI Alert trigger pin (`GPIO 36 / VP`)** HIGH (or sends a command over UART/Wi-Fi/Firebase) to the **Main Hive ESP32**.
4. **Optional Mist Pump Action:** Main ESP32 activates the **Mist Pump / Atomizer (`GPIO 15`)** for a short **3–5 second burst** to scare away the invading insects (with a **30 s cooldown** so bees aren't soaked!).

### 3.3 Mist Pump / Sprayer Deterrent
- **Why a separate relay channel (`CH2` on `GPIO 15`)?** The **Syrup Pump (`CH1` on `GPIO 23`)** feeds bees sugar water; the **Mist Sprayer (`CH2` on `GPIO 15`)** sprays clean water mist at the entrance **only** when invading insects are detected.
- **Choice of hardware:**
  - **Submersible Pump + Fine Mist Nozzle:** Best for directing a directional spray jet at hornets/wasps hovering outside the entrance.
  - **Ultrasonic Mist Maker (`MD0853`, Rs. 550):** Best for a gentle, silent fog cloud—keep its disc clean with filtered/rain water and never run dry!
- **Hardware/firmware safety:** Always enforce a local **`millis()` 5-second hard shutoff** and **cooldown timer** on `GPIO 15` so a lost Wi-Fi link or stuck signal can never drain the water tank or flood the entrance.

---

## 4. Power & Signal Architecture Diagram

```mermaid
flowchart TB
    subgraph Power["Power Stage (4× 3.3V Pack)"]
        Batt["4× 3.3V Battery Pack<br/>(4S LiFePO4: 12.8V nom / 14.6V max)"]
        Switch["Inline Main Switch"]
        INA["INA219 (I2C 0x40)<br/>In-Series: VIN+ → VIN-"]
        Buck["LM2596S Buck Converter<br/>Tuned to EXACTLY 5.00V"]
        Cap["1000 µF / 25V Cap<br/>(Anti-Brownout)"]
        Batt --> Switch --> INA --> Buck --> Cap
    end

    subgraph Rails["Common GND Split Rails"]
        Rail5V["5.00V Rail"]
        Rail3V3["3.3V Rail (from ESP32 3V3)"]
    end

    Cap --> Rail5V
    Rail5V --> ESP["Main ESP32 Dev Board<br/>(VIN & GND)"]
    Rail5V --> CAM["ESP32-CAM (OV3660)<br/>+ 32GB microSD (5V pin)"]
    Rail5V --> Servo["Gate Servo (D27)"]
    Rail5V --> Relay["2-Ch 5V Relay<br/>CH1: Syrup (D23) · CH2: Mist (D15)"]
    Rail5V --> GPS["NEO-6M GPS (D16/D17)"]
    ESP --> Rail3V3

    Rail3V3 --> Sensors["3.3V Sensors:<br/>DHT22 (D4) · 3x DS18B20 (D19)<br/>2x IR (D32/D33) · HX711 (D25/D26)<br/>MPU6050 (D21/D22) · INA219 VCC"]
    Rail3V3 --> LoRa["LoRa Ra-02 SX1278 (433 MHz)<br/>SPI: 18/34/13/5 · RST:14 · DIO0:35"]
    CAM -->|"Insect Alert Trigger (or Wi-Fi)"| ESP
```

---

## 5. Complete Zero-Conflict GPIO Pinout Table

### 5.1 Main Hive ESP32 Dev Board (30-pin or 38-pin)

| ESP32 Pin | GPIO | Peripheral | Bus / Signal | Notes |
| :--- | :---: | :--- | :--- | :--- |
| **`D4`** | `GPIO 4` | `DHT22` (`DATA`) | Digital | Read every `6 s` |
| **`D5`** | `GPIO 5` | `LoRa Ra-02` (`NSS / CS`) | SPI Chip Select | Keep wire short (`< 10 cm`) |
| **`D13`** | `GPIO 13` | `LoRa Ra-02` (`MOSI`) | Custom SPI | Pass to `SPI.begin(18, 34, 13, 5)` |
| **`D14`** | `GPIO 14` | `LoRa Ra-02` (`RST`) | Digital Output | LoRa hardware reset |
| **`D15`** | `GPIO 15` | **Mist Pump / Atomizer Relay (`CH2`)** | Digital Output | Active-LOW relay; `5 s` hard max + cooldown |
| **`D16`** | `GPIO 16` | `NEO-6M GPS` (`TX`) | `UART2 RX2` | Cross-wire: GPS `TX` → ESP32 `RX2` (`9600` baud) |
| **`D17`** | `GPIO 17` | `NEO-6M GPS` (`RX`) | `UART2 TX2` | Cross-wire: GPS `RX` → ESP32 `TX2` |
| **`D18`** | `GPIO 18` | `LoRa Ra-02` (`SCK`) | Custom SPI Clock | Standard VSPI clock pin |
| **`D19`** | `GPIO 19` | `3x DS18B20` (`DATA`) | 1-Wire Bus | **`4.7 kΩ` pull-up to `3.3V` required** |
| **`D21`** | `GPIO 21` | `MPU6050` + `INA219` (`SDA`) | Shared `I2C SDA` | Addresses `0x68` & `0x40` |
| **`D22`** | `GPIO 22` | `MPU6050` + `INA219` (`SCL`) | Shared `I2C SCL` | Keep `< 15 cm` |
| **`D23`** | `GPIO 23` | **Syrup Pump Relay (`CH1`)** | Digital Output | Active-LOW relay; `5 s` hard max |
| **`D25`** | `GPIO 25` | `HX711` (`DT`) | Digital Input | 5 kg Load Cell data |
| **`D26`** | `GPIO 26` | `HX711` (`SCK`) | Digital Output | 5 kg Load Cell clock |
| **`D27`** | `GPIO 27` | **Gate Servo (`SIG`)** | PWM Output | `0°` Open / `70°` Guard / `90°` Closed |
| **`D32`** | `GPIO 32` | Outer IR Sensor (`OUT`) | Interrupt (`FALLING`) | Hive entrance (outside) |
| **`D33`** | `GPIO 33` | Inner IR Sensor (`OUT`) | Interrupt (`FALLING`) | Hive entrance (inside) |
| **`D34`** | `GPIO 34` | `LoRa Ra-02` (`MISO`) | Custom SPI Input | Input-only pin (no boot strapping conflict) |
| **`D35`** | `GPIO 35` | `LoRa Ra-02` (`DIO0`) | Interrupt Input | Input-only packet-ready IRQ |
| **`VP`** | `GPIO 36` | `AI Insect Alert` (from YOLO / CAM) | Digital Input | Input-only trigger to fire Mist Pump (`D15`) |

> **DS18B20 Bench-Discovered ROM Addresses (update if replacing probes):**
> - **Top (Honey Super):** `{ 0x28, 0x92, 0x22, 0xCA, 0x00, 0x00, 0x00, 0x98 }`
> - **Middle (Brood Core):** `{ 0x28, 0x64, 0x1F, 0xC1, 0x00, 0x00, 0x00, 0xA4 }`
> - **Bottom (Floor/Entrance):** `{ 0x28, 0x28, 0x39, 0xC9, 0x00, 0x00, 0x00, 0xD4 }`

### 5.2 ESP32-CAM (`OV3660`) & FT232RL Flashing Notes
- Power `ESP32-CAM` from the regulated **`5.00 V` rail** (`5V` and `GND` pins — *not* `3.3V`, which causes camera brownouts).
- Use the **`FT232RL` (`MD0128`)** set to `3.3V` logic: `TX → U0R`, `RX → U0T`, `GND → GND`, and jumper `IO0 → GND` **only while uploading firmware**.
- Insert the **32 GB microSD card (FAT32 formatted)** into the onboard slot; the ESP32-CAM uses its built-in SDMMC pins automatically.
- **Load Cell Wire Colors (`HX711`):** Red → `E+`, Black → `E-`, White → `A-`, Green → `A+`.

---

## 6. Prototype Board Layout (`PY 8×12 cm` / `R01–R43 × A–C2` Silkscreen)

Your green **`PY-8*12CM 2.54MM`** double-sided perfboard labels:
- **Rows `01` → `43`** down the long edge (portrait orientation)
- **Columns `A` → `Z`, then `A2`, `B2`, `C2`** across the short edge (`29` columns total; `A2/B2/C2` refer to the repeated `A, B, C` columns past `Z`).

> **Damaged Area Keep-Out (from board photo):** Avoid soldering headers, power rails, or sensitive signal traces directly over the two dark charred spots around **`R20–21 (Col R–T)`** and **`R26–27 (Col L–P)`**. Check adjacent pads with a multimeter for shorts before powering on.

> **Relay Fit Note:** A standard `50 × 38 mm` (`20 × 15` holes) **2-Channel 5V Relay Module** should be mounted **off-board** on standoffs via **`J2`** (`5V · GND · D23 · D15`) to keep high-current switching noise away from the load cell and LoRa radio.

### Actual Built Silkscreen Hole Map (Matches Your Soldered Board)

Orientation matches your **built board photo** (`R43` at **top** → `R01` at **bottom**, `Col A` on **left** → `Z/A2/B2/C2` on **right**):

```text
     A      I     M    P           A2 C2
R43  +-----------------------------------+
     | +--------+ |                     |  R35–R43: NEO-6M GPS (A–J)
     | | NEO-6M | | <-- L-shaped hdrs   |           + headers (L–Q)
     | |  GPS   | |     (LoRa / future) |
R33  | +-+----+ + +--------+            |  R33–R34: GPS 4-pin hdr
     |                                  |
R29  |                           [3-pin]|  R26–R29: External 3-pin hdr
R27  |            [XX BURNT XX]  (2×10k)|  (R26–27 L–P: KEEP-OUT!)
     |                                  |  2× 10kΩ parallel (~5kΩ) pull-up
R21  |                 [XX BURNT XX]    |  (R20–21 R–T: KEEP-OUT!)
R19  |                           [4-pin]|  R17–R20: External 4-pin hdr
     |                                  |
R18  | +--------+ +---+ +-------------+ |  R09–R18: INA219 (A–I)
     | | INA219 | |hdr| |    ESP32    | |  R01–R17: ESP32 DevKit V1
     | | (I2C)  | +---+ |  (30-pin)   | |           (P–C2, USB-C DOWN)
R09  | +--------+       |             | |
R08  | [Spare Hdrs]     |             | |  R02–R08: HX711 / MPU-6050 area
R01  |            [J1]  +-------------+ |  R01: White 2-pin JST (J1)
     +---------------------[USB-C]------+
```

### Actual Placement Summary (from Photo)

| Component | Position on Board | Notes |
| :--- | :---: | :--- |
| **`NEO-6M` GPS** | Top-left (`R35–R43, Col A–J`) | Antenna facing up; 4-pin header at `R33–R34` |
| **Spare / Expansion Headers** | Top-center (`R32–R41, Col L–Q`) | L-shaped female header bank (LoRa / future modules) |
| **External 3-pin Header** | Right edge (`R26–R29, Col B2–C2`) | Near `2× 10 kΩ` parallel (`~5.0 kΩ`) DS18B20 pull-up |
| **External 4-pin Header** | Right edge (`R17–R20, Col B2–C2`) | Off-board jumper-wire sensor exit (`DHT22` / `IR`) |
| **Damaged Keep-Out #1** | Mid-left (`R26–27, Col L–P`) | Left unused — clean! |
| **Damaged Keep-Out #2** | Mid-right (`R20–21, Col R–T`) | Left unused — clean! |
| **`INA219` Battery Sensor** | Mid-left (`R09–R18, Col A–I`) | Header right beside it (`Col J–K`) |
| **Spare Sensor Headers** | Bottom-left (`R02–R08, Col B–I`) | Ready for `HX711` / `MPU-6050` |
| **`J1` White 2-pin JST** | Bottom-center (`R01–R02, Col N–O`) | Battery / power input connector |
| **Main `ESP32 DevKit V1`** | Bottom-right (`R01–R17, Col P–C2`) | Vertical, **USB-C pointing DOWN** past `R01` |

### Compact Connector Reference
| Bank | Pins | Goes To (Outside Control Box) |
| :---: | :--- | :--- |
| **`H1` (6-pin)** | `3.3V · D4 · D19 · D32 · D33 · GND` | Shared exit for `DHT22`, `3x DS18B20` (with `4.7 kΩ` on `D19–3.3V`), and `2x IR` |
| **`J6` (4-pin)** | `E+ · E- · A- · A+` | `5 kg Load Cell` (twisted wires, kept short right above `HX711`) |
| **`J1` (2-pin)** | `+VBAT · GND` | `4× 3.3V` battery pack + inline power switch |
| **`J2` (4-pin)** | `5V · GND · D23 · D15` | Off-board `2-Ch 5V Relay Module` (`CH1` Syrup Pump, `CH2` Mist Pump) |
| **`J7` (3-pin)** | `5V · D27 · GND` | Entrance Gate Servo (`MG996`) |
| **`J10` (3-pin)** | `5V · VP(36) · GND` | `ESP32-CAM` power + optional insect-alert trigger line |

*(Syrup Pump `J8` and Mist Pump `J9` screw straight into the off-board Relay `COM`/`NO` terminals!)*

---

## 7. Soldering Order & Bench-Test Checklist

### Safe Build Sequence
1. **Dry-fit everything** on the **`43 × 29` hole** perfboard without solder first.
2. **Solder female headers** for ESP32, `MPU6050`, `INA219`, `HX711`, `NEO-6M`, `LoRa Ra-02`, and compact perimeter connectors (`H1`, `J6`, `J1`, `J2`, `J7`, `J10`).
3. **Lay the 3 back-side copper rails**: `20 AWG` thick wire for `GND` & `5.00V`; `22–24 AWG` for `3.3V`.
4. **Test Power Stage FIRST (no ESP32 plugged in!)**:
   - Wire `J1` → `INA219` (`VIN+`/`VIN-`) → `LM2596S` → `1000 µF` Cap → `5.00V` & `GND` rails.
   - Verify **`5.00 V ± 0.05 V`** with a multimeter and confirm zero short between `5V`/`GND` and `3.3V`/`GND`.
5. **Solder `4.7 kΩ` pull-up & signal wires** (`24–26 AWG`), keeping I2C short and Load Cell wires away from the Relay.
6. **Plug in modules one at a time** (always power OFF before plugging/unplugging).

### Bench-Test Checklist
- [ ] `LM2596S` output reads **`5.00 V ± 0.05 V`** under load before attaching ESP32 or ESP32-CAM.
- [ ] I2C Scanner detects **`0x40` (`INA219`)** and **`0x68` (`MPU6050`)**.
- [ ] `DHT22` (`D4`) and all `3x DS18B20` (`D19`) report valid non-NaN temperatures.
- [ ] `NEO-6M` gets outdoor satellite fix (`satellites >= 4`).
- [ ] `IR` sensors trigger `beesIn` (`D32 → D33`) and `beesOut` (`D33 → D32`) cleanly at `~2 cm`.
- [ ] `HX711` calibrated with known `1.00 kg` weight (`CALIBRATION_FACTOR` & `scaleTareOffset` recorded).
- [ ] **LoRa `Ra-02`** (with **433 MHz antennas attached**) exchanges test packets between Hive ESP32 and Receiver Gateway ESP32.
- [ ] **`ESP32-CAM` (`OV3660`)** writes test JPEGs to **32 GB microSD** and reaches the YOLO host.
- [ ] Gate Servo (`D27`), Syrup Pump (`D23`), and Mist Pump (`D15`) fire with **zero ESP32 brownout resets** and **5 s hard shutoff**.
