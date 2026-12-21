# ApisGuard — Circuit Structure & Hardware Wiring Guide

Complete hardware Bill of Materials (BOM), power regulation architecture, verified **DOIT ESP32 DEVKIT V1** GPIO pinout, and electrical safety guidelines for the ApisGuard smart beehive node.

> **Building on a perfboard / prototype board?** See [PROTOTYPE_BOARD_LAYOUT.md](./PROTOTYPE_BOARD_LAYOUT.md) for the physical top-view board layout, on-board vs. wired connector split (`J1`–`J8`), and safe soldering sequence.

---

## 1. Power & Signal Architecture Diagram

```mermaid
flowchart TB
    subgraph Power["Power Stage"]
        Batt["4S Battery Pack<br/>(~14.8V–16.8V)"]
        Switch["Inline Main Power Switch<br/>(Positive + Line)"]
        INA["INA219 Sensor (I2C 0x40)<br/>In-Series: VIN+ -> VIN-"]
        Buck["DC-DC Buck Converter<br/>Tuned to EXACTLY 5.00V"]
        Cap["1000 µF Electrolytic Cap<br/>Across 5V & GND (Anti-Brownout)"]

        Batt -->|"+V"| Switch -->|"VIN+"| INA -->|"VIN-"| Buck --> Cap
    end

    subgraph Rails["Split Power Rails (Common GND)"]
        Rail5V["5.00V Rail"]
        Rail3V3["3.3V Rail (from ESP32 3V3 pin)"]
    end

    Cap --> Rail5V
    Rail5V --> ESP["DOIT ESP32 DEVKIT V1<br/>(VIN & GND)"]
    ESP -->|"Regulated 3.3V"| Rail3V3

    subgraph HighCurrent["5V Peripherals (Heavy Load)"]
        Servo["Entrance Gate Servo<br/>(MG996R / Standard) — D27"]
        Pump["Type 3 Submersible Pump<br/>via Relay / MOSFET — D23"]
        GPS["NEO-6M GPS Module<br/>UART2 — D16/D17"]
    end

    subgraph LowPower["3.3V Sensors"]
        DHT["DHT22 Climate — D4"]
        DS["3x DS18B20 Probes — D19<br/>(4.7kΩ Pull-up to 3.3V)"]
        IMU["MPU6050 IMU (0x68) — D21/D22"]
        HX["HX711 + 5kg Load Cell — D25/D26"]
        IR["2x IR Obstacle Sensors — D32/D33"]
    end

    Rail5V --> Servo
    Rail5V --> Pump
    Rail5V --> GPS

    Rail3V3 --> DHT
    Rail3V3 --> DS
    Rail3V3 --> IMU
    Rail3V3 --> INA
    Rail3V3 --> HX
    Rail3V3 --> IR
```

> **CRITICAL WARNING:** Tune the Buck Converter output to **5.00 V** with a multimeter **before** connecting the ESP32 or any sensor. Always tie all ground rails (`Battery -`, `Buck OUT-`, `ESP32 GND`, `INA219 GND`, sensors, and actuators) together into one **Common GND**.

---

## 2. Complete Bill of Materials (BOM)

| Qty | Component | Model / Spec | Supply | Interface | Purpose |
| :-: | :--- | :--- | :---: | :--- | :--- |
| 1 | **Microcontroller** | DOIT ESP32 DEVKIT V1 (30/38-pin) | `5.0V` (`VIN`) | Wi-Fi / HTTPS | Main edge controller |
| 1 | **Temp & Humidity** | `DHT22` (AM2302 3-pin module) | `3.3V` | 1-Wire Digital | Hive temp (`°C`) & humidity (`%`) |
| 3 | **Thermal Probes** | `DS18B20` Waterproof Stainless | `3.3V` | Shared 1-Wire | Top / Middle / Bottom 2D heat map |
| 1 | **Pull-Up Resistor** | `4.7 kΩ` (or `4.44 kΩ` measured) | — | Between `D19` & `3.3V` | Required for 1-Wire `DS18B20` bus |
| 2 | **Bee Counter** | `LM393` IR Obstacle Avoidance | `3.3V` | Hardware Interrupts | Outer & Inner directional bee flow |
| 1 | **Tilt / Theft IMU** | `MPU6050` (GY-521, addr `0x68`) | `3.3V` | Shared I2C | Hive tilt, tamper & fall detection |
| 1 | **Battery Monitor** | `INA219` (addr `0x40`) | `3.3V` (logic) | Shared I2C | Live battery `V`, `mA`, and `%` |
| 1 | **GPS Module** | `NEO-6M` + Ceramic Antenna | `5.0V` | Hardware UART2 | Live Lat/Lng, altitude & geofence |
| 1 | **Weight Scale** | `HX711` Amp + `5 kg` Load Cell | `3.3V` | 2-Pin Digital | Hive weight, rapid drop & harvest |
| 1 | **Entrance Gate** | `MG996R` / Standard Servo | `5.0V` | PWM | `0°` Open / `70°` Guard / `90°` Closed |
| 1 | **Syrup Pump** | `Type 3` Ultra-Quiet Submersible | `5.0V` | Relay / MOSFET | Timed emergency sugar syrup feeding |
| 1 | **Power Stage** | `4S` Battery + Switch + Buck + `1000 µF` Cap | `5.0V` out | Power Bus | Clean 5V rail & brownout protection |

---

## 3. Verified ESP32 DEVKIT V1 GPIO Pinout Table

These pin assignments match the bench-tested ApisGuard firmware and avoid ESP32 strapping/boot-conflict pins:

| ESP32 Pin | GPIO | Connected Peripheral | Signal / Bus | Notes |
| :--- | :---: | :--- | :--- | :--- |
| **`D4`** | `GPIO 4` | `DHT22` (`DATA`) | Digital | Read every `6 s` to avoid blocking IR interrupts |
| **`D16`** | `GPIO 16` | `NEO-6M GPS` (`TX`) | `UART2 RX2` | Cross-wire: GPS `TX` -> ESP32 `RX2` (`9600` baud) |
| **`D17`** | `GPIO 17` | `NEO-6M GPS` (`RX`) | `UART2 TX2` | Cross-wire: GPS `RX` -> ESP32 `TX2` |
| **`D19`** | `GPIO 19` | `3x DS18B20` (`DATA` yellow) | 1-Wire Bus | **Must connect `4.7 kΩ` resistor from `D19` to `3.3V`** |
| **`D21`** | `GPIO 21` | `MPU6050` + `INA219` (`SDA`) | Shared `I2C SDA` | Both modules share `D21` (`0x68` & `0x40`) |
| **`D22`** | `GPIO 22` | `MPU6050` + `INA219` (`SCL`) | Shared `I2C SCL` | Both modules share `D22` |
| **`D23`** | `GPIO 23` | `Type 3 Pump` Relay / MOSFET | Digital Output | Active-LOW relay (`LOW` = ON, `HIGH` = OFF) |
| **`D25`** | `GPIO 25` | `HX711` (`DT` / `DOUT`) | Digital Input | 5 kg Load Cell data pin |
| **`D26`** | `GPIO 26` | `HX711` (`SCK` / `PD_SCK`) | Digital Output | 5 kg Load Cell clock pin |
| **`D27`** | `GPIO 27` | Entrance Gate Servo (`SIG`) | PWM Output | `0°` = Open, `70°` = Guard, `90°` = Closed |
| **`D32`** | `GPIO 32` | IR Sensor 1 — **Outer** (`OUT`) | Interrupt (`FALLING`) | Placed closer to outside entrance |
| **`D33`** | `GPIO 33` | IR Sensor 2 — **Inner** (`OUT`) | Interrupt (`FALLING`) | Placed closer to inside hive tunnel |

---

## 4. Detailed Subsystem Wiring Notes

### 4.1 3x DS18B20 Waterproof Probes (`GPIO 19`)
All three probes wire in parallel on one bus:
- **Red (`VCC`)** -> `3.3V` rail
- **Black (`GND`)** -> `GND` rail
- **Yellow/White (`DATA`)** -> `GPIO 19` + **`4.7 kΩ` pull-up resistor to `3.3V`**

Each DS18B20 has a unique 64-bit ROM address so the firmware always knows which physical probe is **Top**, **Middle**, and **Bottom** even if wires are swapped. Bench-discovered addresses (update if you replace probes):
- **Top (Honey Super / Roof)**: `{ 0x28, 0x92, 0x22, 0xCA, 0x00, 0x00, 0x00, 0x98 }`
- **Middle (Brood Core)**: `{ 0x28, 0x64, 0x1F, 0xC1, 0x00, 0x00, 0x00, 0xA4 }`
- **Bottom (Entrance / Floor)**: `{ 0x28, 0x28, 0x39, 0xC9, 0x00, 0x00, 0x00, 0xD4 }`

### 4.2 HX711 + 5 kg Load Cell (`GPIO 25` & `GPIO 26`)
- Load cell -> HX711 board:
  - **Red** -> `E+`
  - **Black** -> `E-`
  - **White** -> `A-`
  - **Green** -> `A+`
- HX711 -> ESP32:
  - `VCC` -> `3.3V`, `GND` -> `GND`, `DT` -> `GPIO 25`, `SCK` -> `GPIO 26`
- Mount the load cell bar with spacers so the arrow on the beam points downward and only the free end deflects under hive weight.

### 4.3 2x IR Bee Traffic Sensors (`GPIO 32` & `GPIO 33`)
- Mount both IR modules side by side along the entrance tunnel (`~1.5–2.0 cm` apart):
  - **Outer -> Inner** within `1.2 s` increments `beesIn`.
  - **Inner -> Outer** within `1.2 s` increments `beesOut`.
- Power both from `3.3V` (not `5V`) so the `OUT` logic high never exceeds the ESP32's `3.3V` GPIO limit.

### 4.4 Shared I2C Bus (`MPU6050` + `INA219`)
- Verify no address clash: `MPU6050` defaults to `0x68` (`AD0` floating or tied to `GND`), `INA219` defaults to `0x40` (`A0`/`A1` open).
- Keep I2C jumper wires short (`< 20 cm`) to prevent clock noise.
- For `INA219` current sensing: wire **Switch Output -> `INA219 VIN+`** and **`INA219 VIN-` -> Buck Converter `IN+`**. Never power the ESP32 through `INA219 VCC`—`VCC` is only `3.3V` logic power for the chip.

### 4.5 Entrance Gate Servo & Type 3 Syrup Pump
- **Never power the servo or water pump from the ESP32 `3V3` pin.** Both draw startup current spikes (`300–900 mA`) that will trigger ESP32 brownout resets.
- Power both from the **`5.00V` Buck rail** right next to the **`1000 µF` capacitor**.
- **Pump safety**: Always keep a hardware/firmware 5-second max runtime guard on `GPIO 23` so a Wi-Fi disconnect can never flood the hive with sugar syrup.

---

## 5. Hardware Bench-Test Checklist

- [ ] Measure Buck Converter output with multimeter (`5.00 V ± 0.05 V`) before attaching ESP32.
- [ ] Run an I2C Scanner sketch: verify `0x40` (`INA219`) and `0x68` (`MPU6050`) both respond.
- [ ] Test `DHT22` (`D4`) and `3x DS18B20` (`D19`) in Serial Monitor—confirm all 4 temperatures read non-NaN.
- [ ] Test `NEO-6M` outdoors/near a window until `satellites >= 4` and valid lat/lng lock appears.
- [ ] Wave a narrow object across Outer (`D32`) -> Inner (`D33`) and confirm `beesIn` increments; reverse for `beesOut`.
- [ ] Calibrate `HX711` with a known weight (e.g., `1.00 kg` water bottle) and record `CALIBRATION_FACTOR` + `scaleTareOffset`.
- [ ] Trigger Gate Servo (`0°`, `70°`, `90°`) and Pump (`5 s` pulse) under battery power to confirm zero ESP32 brownout resets.
