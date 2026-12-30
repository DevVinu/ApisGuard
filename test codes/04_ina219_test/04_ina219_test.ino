// ApisGuard Test 04: INA219 Current & Voltage Sensor (I2C 0x40)
// Required library (Arduino Library Manager):
//   "Adafruit INA219" by Adafruit (also installs "Adafruit BusIO")
//
// Wiring:
//   INA219 VCC  -> 3.3V Rail (ESP32 3V3)
//   INA219 GND  -> COMMON GND Rail
//   INA219 SDA  -> ESP32 D21 (GPIO 21)
//   INA219 SCL  -> ESP32 D22 (GPIO 22)
//   Screw Term:
//     VIN+  <- 4S Battery (+) (after inline power switch)
//     VIN-  -> LM2596S Buck Converter IN+
//   (Never wire Battery (-) to VIN-! Battery (-) goes to COMMON GND.)
//
// Serial Monitor: 115200 baud

#include <Wire.h>
#include <Adafruit_INA219.h>

#define I2C_SDA 21
#define I2C_SCL 22

Adafruit_INA219 ina219(0x40);

void setup() {
  Serial.begin(115200);
  delay(500);

  Wire.begin(I2C_SDA, I2C_SCL);

  Serial.println("\n=== ApisGuard Test 04: INA219 (0x40) ===");
  if (!ina219.begin()) {
    Serial.println("[ERROR] INA219 not found at 0x40!");
    Serial.println("Check VCC(3.3V), GND, SDA(D21), SCL(D22).");
    while (1) delay(1000);
  }
  Serial.println("INA219 detected OK! Reading every 2 seconds...\n");
}

void loop() {
  float busVoltageV   = ina219.getBusVoltage_V();
  float shuntVoltage  = ina219.getShuntVoltage_mV();
  float current_mA    = ina219.getCurrent_mA();
  float power_mW      = ina219.getPower_mW();
  float loadVoltageV  = busVoltageV + (shuntVoltage / 1000.0f);

  // Rough 4S LiFePO4 (4x 3.3V) % estimate (10.8V = 0%, 14.4V = 100%)
  float pct = constrain(((loadVoltageV - 10.8f) / (14.4f - 10.8f)) * 100.0f, 0.0f, 100.0f);

  Serial.printf("Bus: %.2f V  |  Load: %.2f V (%.0f%%)  |  Current: %.1f mA  |  Power: %.1f mW\n",
                busVoltageV, loadVoltageV, pct, current_mA, power_mW);

  delay(2000);
}
