# ApisGuard — Prototype Board (Perfboard) Physical Layout Design

Practical physical layout and connector guide for assembling **ApisGuard** on a **prototype board (perfboard / Veroboard)** so that core electronics stay fixed safely inside a weatherproof control box while hive-mounted sensors and actuators connect via pluggable wire harnesses.

---

## 1. Board Split: On-Board vs. Wired to Beehive

### Fixed ON the Prototype Board (Mounted Inside Control Box)
Mount every module using **female pin headers** (never solder the ESP32 or sensor boards directly to the perfboard) so any part can be unplugged for testing or replacement:

| Module | Why On-Board? | Mounting Notes |
| :--- | :--- | :--- |
| **DOIT ESP32 DEVKIT V1** | Main controller | Use two `15-pin` (or `19-pin`) female headers; USB port facing board edge for easy reprogramming |
| **DC-DC Buck Converter (5.00V)** | Power regulation | Keep in the **Power Zone** (bottom-left); glue/screw down firmly |
| **1000 µF Electrolytic Cap** | Anti-brownout buffer | Solder right across the `5V` and `GND` rails between Buck output and Servo/Pump |
| **INA219 Sensor (`0x40`)** | Measures battery `V` & `mA` | Place right next to Battery Input (`J1`) and Buck Converter; keep `VIN+`/`VIN-` traces short & thick |
| **MPU6050 IMU (`0x68`)** | Detects hive tilt / theft / fall | Mount **flat and rigid** on the board, and bolt the control box firmly to the hive body so hive tilt = IMU tilt |
| **NEO-6M GPS Module** | Anti-theft GPS tracking | Mount at top-right corner with ceramic patch antenna facing **UP**, away from metal/batteries |
| **HX711 Amplifier Board** | Amplifies 5 kg Load Cell | Keep on-board near `J6` screw terminal so analog `A+`/`A-` wires stay short |
| **5V Relay Module (or MOSFET)** | Switches Type 3 Syrup Pump | Keep in **High-Current Zone** (bottom-right), away from `HX711` and `I2C` |
| **4.7 kΩ Resistor** | DS18B20 1-Wire pull-up | Solder permanently between `D19` and `3.3V` rail right beside `J3` |

### Connected via Pluggable Wires (Mounted on the Beehive)
Place **KF301 Screw Terminals (5.08 mm)** or **JST-XH (2.54 mm) Connectors** along the outer edges of the prototype board so you can unplug the control box from the hive anytime:

| Connector | Type | Pins | Goes To (On Beehive) |
| :---: | :--- | :--- | :--- |
| **`J1`** | 2-pin Screw Terminal | `+VBAT`, `GND` | 4S Battery Pack + Inline Main Power Switch |
| **`J2`** | 3-pin JST-XH / Screw | `3.3V`, `D4`, `GND` | **DHT22** inside hive brood chamber |
| **`J3`** | 3-pin Screw Terminal *(or 3x 3-pin headers in parallel)* | `3.3V`, `D19`, `GND` | **3x DS18B20 Probes** (`Top`, `Mid`, `Bot` vertical levels) |
| **`J4`** | 3-pin JST-XH / Screw | `3.3V`, `D32`, `GND` | **Outer IR Sensor** at hive entrance tunnel |
| **`J5`** | 3-pin JST-XH / Screw | `3.3V`, `D33`, `GND` | **Inner IR Sensor** at hive entrance tunnel |
| **`J6`** | 4-pin Screw Terminal | `E+`, `E-`, `A-`, `A+` | **5 kg Load Cell** mounted under hive base |
| **`J7`** | 3-pin Male Header / JST-XH | `5V`, `D27`, `GND` | **Entrance Gate Servo** at hive entrance |
| **`J8`** | 2-pin Screw Terminal | `PUMP+` (5V switched), `GND` | **Type 3 Submersible Pump** in sugar syrup tank |

---

## 2. Recommended Board Size & Zone Map

Use a **`10 × 15 cm` (or `9 × 15 cm`) double-sided FR4 prototype board** (2.54 mm pitch). Organizing the board into **4 physical zones** prevents high-current motor noise from corrupting your load cell, I2C bus, or GPS signal:

```mermaid
flowchart TB
    subgraph TopEdge["TOP EDGE — Low-Noise Hive Sensor Connectors (3.3V)"]
        J2["J2: DHT22 (3-pin)<br/>3.3V · D4 · GND"]
        J3["J3: 3x DS18B20 Bus (3-pin + 4.7kΩ)<br/>3.3V · D19 · GND"]
        J45["J4 & J5: 2x IR Sensors (2x 3-pin)<br/>3.3V · D32/D33 · GND"]
        J6["J6: 5kg Load Cell (4-pin)<br/>E+ · E- · A- · A+"]
    end

    subgraph MidBoard["CENTER — Controller & On-Board Low-Power Modules"]
        MPU["MPU6050 IMU<br/>(Flat, Rigid, I2C D21/D22)"]
        ESP["DOIT ESP32 DEVKIT V1<br/>(On Female Headers, USB facing Left)"]
        HX["HX711 Board<br/>(D25 DT, D26 SCK)"]
        GPS["NEO-6M GPS<br/>(Top-Right, Antenna UP,<br/>UART2 D16/D17)"]
    end

    subgraph BusBars["HORIZONTAL COPPER BUS RAILS (Back Side)"]
        Rail3["3.3V Rail (from ESP32 3V3) — Feeds Top/Mid Sensors"]
        RailG["Common GND Rail (Thick Tinned Wire) — Star Ground"]
        Rail5["5.00V Rail (from Buck + 1000µF Cap) — Feeds ESP32 VIN, GPS, Servo, Pump"]
    end

    subgraph BottomZone["BOTTOM EDGE — Power Stage & High-Current Actuators (5V)"]
        J1["J1: 4S Battery + Switch (2-pin)"]
        INA["INA219 (0x40)<br/>In-Series VIN+/VIN-"]
        Buck["Buck Converter (5.00V)<br/>+ 1000µF Cap"]
        Relay["5V Relay / MOSFET<br/>(Control: D23)"]
        J7["J7: Gate Servo (3-pin)<br/>5V · D27 · GND"]
        J8["J8: Syrup Pump (2-pin)<br/>Switched 5V · GND"]
    end

    TopEdge --- MidBoard
    MidBoard --- BusBars
    BusBars --- BottomZone
```

---

## 3. Top-View Prototype Board Placement Diagram (`10 × 15 cm`)

Use this visual blueprint when placing components on your perfboard before soldering:

```text
+------------------------------------------------------------------------------+
|  [ J2: DHT22 ]   [ J3: 3x DS18B20 ]   [ J4: IR-Out ] [ J5: IR-In ] [J6:Load] |
|  (3V3 D4 GND)    (3V3 D19 GND) +4.7k  (3V3 D32 GND)  (3V3 D33 GND) (E+E-A-A+)|
|------------------------------------------------------------------------------|
|  =========================  3.3V BUS RAIL (Thin)  =========================  |
|                                                                              |
|  +-----------+    +--------------------------+    +---------+   +---------+  |
|  |  MPU6050  |    |                          |    |  HX711  |   | NEO-6M  |  |
|  | (Flat &   |    |    DOIT ESP32 DEVKIT V1  |    |   Amp   |   |   GPS   |  |
|  |  Rigid!)  | <= |  (Mounted on 2x Female   |    | D25/D26 |   | Antenna |  |
|  |  D21/D22  |USB |       Pin Headers)       |    |         |   | Face UP |  |
|  +-----------+    +--------------------------+    +---------+   | D16/D17 |  |
|                                                                 +---------+  |
|  =========================  COMMON GND RAIL (Thick) =======================  |
|  =========================   5.00V BUS RAIL (Thick) =======================  |
|                                                                              |
|  +---------+   +--------+   +--------------+  +---+   +-------------------+  |
|  | J1: BATT|-->| INA219 |-->| BUCK (5.00V) |--|Cap|   |  5V Relay Module  |  |
|  | + / GND |   |VIN+/ - |   |  IN -> OUT   |  |1mF|   |  IN=D23 (Act-LOW) |  |
|  +---------+   +--------+   +--------------+  +---+   +---------+---------+  |
|                                                         |       |            |
|                                            [ J7: SERVO ]     [ J8: PUMP ]    |
|                                            (5V D27 GND)      (5V-SW  GND)    |
+------------------------------------------------------------------------------+
   ^ USB access slot on left wall of enclosure
```

### Key Placement Rules
1. **ESP32 USB Port Facing Left Edge**: Align the Micro-USB/USB-C port close to the left side of the board so you can plug in a laptop cable to upload code or read Serial Monitor without unmounting the board.
2. **Short I2C Lines (`D21`/`D22`)**: Place `MPU6050` right next to the ESP32 and route `SDA`/`SCL` neatly down to `INA219` (staying under `10–15 cm` total bus length).
3. **4.7 kΩ Pull-Up Right Next to `J3`**: Solder the `4.7 kΩ` resistor directly between `J3`'s `DATA` (`D19`) pad and the `3.3V` rail. That way all 3 waterproof DS18B20 cables plug into the exact same 3 pins in parallel.
4. **Capacitor Right at the 5V Split**: Place the **`1000 µF` (16V or 25V) electrolytic capacitor** immediately after the Buck Converter `OUT+`/`OUT-` before the `5V` rail splits to ESP32 `VIN`, `J7` (Servo), and `J8` (Pump). *(Double-check polarity: striped `-` leg goes to `GND`!)*
5. **Load Cell Wire Isolation**: Put `HX711` right below `J6` (top-right) so the tiny millivolt signals from the 5 kg load cell stay as far as possible from the switching Buck Converter and Relay at the bottom.

---

## 4. External Cable Harness Guide (Board -> Beehive)

| Connector | Sensor / Actuator | Recommended Cable | Max Length | Practical Beehive Tip |
| :---: | :--- | :--- | :---: | :--- |
| **`J2`** | `DHT22` | 3-wire `22–24 AWG` twisted/ribbon | `~1.5 m` | Protect sensor in a small mesh screen so bees don't seal it with propolis! |
| **`J3`** | `3x DS18B20` Probes | Built-in waterproof 3-core cables (Red/Black/Yellow) | `~1.5–2 m` | Label each probe cable with tape (`TOP`, `MID`, `BOT`) matching its ROM address in firmware. Combine all 3 Reds -> `3.3V`, all 3 Blacks -> `GND`, all 3 Yellows -> `D19` using a 3-way screw terminal or Wago lever nut. |
| **`J4`/`J5`** | `2x IR Sensors` | 3-wire `24 AWG` per sensor (or 4-wire shared `3.3V`/`GND` + `D32` + `D33`) | `~1.0 m` | Adjust the blue potentiometer on each IR board until LED triggers cleanly at `~2 cm` (bee width) without sunlight false triggers. |
| **`J6`** | `5 kg Load Cell` | Built-in 4-wire cable (`Red/Black/White/Green`) | Keep short (`< 1 m`) | Twist the 4 wires gently together to reject electrical noise. |
| **`J7`** | `Entrance Gate Servo` | `20–22 AWG` 3-wire servo extension | `~1.0 m` | Use thicker `20–22 AWG` wire for `5V`/`GND` so voltage doesn't drop under servo load. |
| **`J8`** | `Type 3 Syrup Pump` | `20–22 AWG` 2-wire cable | `~1.5 m` | Keep cable waterproofed near syrup container; verify pump polarity before sealing. |

> **Strain Relief Tip:** Drill two small holes near the edge of the perfboard beside each connector (or on the enclosure wall) and zip-tie the outgoing cables. If someone tugs a sensor wire on the beehive, the zip-tie takes the tension instead of tearing your solder pads.

---

## 5. Step-by-Step Soldering Order (Safe Build Sequence)

Follow this order to avoid frying the ESP32 or debugging messy solder bridges:

1. **Dry-Fit Everything First**: Lay out all headers, screw terminals, Buck, Relay, and modules on the perfboard **without solder** to confirm spacing and mounting-hole clearance.
2. **Solder All Sockets & Connectors**: Solder the ESP32 female headers, module headers (`MPU6050`, `INA219`, `HX711`, `NEO-6M`), and perimeter terminals (`J1`–`J8`).
3. **Lay the 3 Main Copper Power Rails (Back Side)**:
   - Use **thick tinned copper wire (`20 AWG` solid core)** for the **`GND` rail** and **`5.00V` rail**.
   - Use standard `22–24 AWG` wire for the **`3.3V` rail**.
4. **Solder Power Stage First & Test Voltage (NO ESP32 PLUGGED IN!)**:
   - Wire `J1` -> `INA219` (`VIN+`/`VIN-`) -> Buck `IN+`/`IN-` -> Buck `OUT+`/`OUT-` -> `1000 µF` Cap -> `5.00V` & `GND` rails.
   - Power on with 4S battery and check with a multimeter:
     - `5.00V` rail reads **`5.00 V ± 0.05 V`**.
     - Check continuity: **no short** between `5V` & `GND`, or `3.3V` & `GND`.
5. **Solder the `4.7 kΩ` Pull-Up & Signal Wires**:
   - Solder the `4.7 kΩ` resistor between `D19` and `3.3V`.
   - Route signal wires (`D4`, `D16/D17`, `D19`, `D21/D22`, `D23`, `D25/D26`, `D27`, `D32/D33`) cleanly using color-coded insulated solid-core wire (`24–26 AWG`).
6. **Plug In Modules One by One**:
   - Turn power **OFF** -> plug in **ESP32 only** -> power ON -> check `3.3V` rail reads `3.30 V`.
   - Power OFF -> plug in `INA219` + `MPU6050` -> run I2C scanner (`0x40` & `0x68`).
   - Power OFF -> plug in `HX711`, `NEO-6M`, and connect external hive cables (`J2`–`J8`) one at a time while checking Serial Monitor.
