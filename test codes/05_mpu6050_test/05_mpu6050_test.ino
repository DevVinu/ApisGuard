// ApisGuard Test 05: MPU-6050 Tilt / Theft IMU (I2C 0x68)
// Required libraries: NONE (uses built-in Wire.h - works on genuine & clone chips!)
//
// Wiring (shares I2C D21/D22 with INA219):
//   MPU-6050 VCC -> 3.3V Rail (ESP32 3V3)
//   MPU-6050 GND -> COMMON GND Rail
//   MPU-6050 SDA -> ESP32 D21 (GPIO 21)
//   MPU-6050 SCL -> ESP32 D22 (GPIO 22)
//   XDA, XCL, AD0, INT -> Leave unconnected (keeps address 0x68)
//
// Serial Monitor: 115200 baud

#include <Wire.h>
#include <math.h>

#define I2C_SDA   21
#define I2C_SCL   22
#define MPU_ADDR  0x68

void setup() {
  Serial.begin(115200);
  delay(500);

  Wire.begin(I2C_SDA, I2C_SCL);

  // Wake up MPU-6050 (clear sleep bit in PWR_MGMT_1 register 0x6B)
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x6B);
  Wire.write(0x00);
  byte err = Wire.endTransmission(true);

  Serial.println("\n=== ApisGuard Test 05: MPU-6050 (0x68) ===");
  if (err != 0) {
    Serial.println("[ERROR] MPU-6050 not found at 0x68!");
    Serial.println("Check VCC(3.3V), GND, SDA(D21), SCL(D22).");
    while (1) delay(1000);
  }
  Serial.println("MPU-6050 detected OK! Tilt the board to test alerts...\n");
}

void loop() {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x3B); // ACCEL_XOUT_H
  if (Wire.endTransmission(false) != 0) {
    Serial.println("[ERROR] Read failed!");
    delay(500);
    return;
  }

  Wire.requestFrom((uint16_t)MPU_ADDR, (uint8_t)6, true);
  if (Wire.available() < 6) {
    Serial.println("[ERROR] Incomplete data!");
    delay(500);
    return;
  }

  int16_t axRaw = (Wire.read() << 8) | Wire.read();
  int16_t ayRaw = (Wire.read() << 8) | Wire.read();
  int16_t azRaw = (Wire.read() << 8) | Wire.read();

  // Default +/-2g sensitivity: 16384 LSB/g
  float ax = axRaw / 16384.0f;
  float ay = ayRaw / 16384.0f;
  float az = azRaw / 16384.0f;

  float roll  = atan2(ay, az) * 180.0f / PI;
  float pitch = atan2(-ax, sqrt(ay * ay + az * az)) * 180.0f / PI;
  float tilt  = max(fabs(roll), fabs(pitch));

  const char* status = "SAFE";
  if (tilt >= 35.0f)      status = "FALL ALERT!";
  else if (tilt >= 10.0f) status = "TAMPER ALERT!";

  Serial.printf("Roll: %6.1f deg  |  Pitch: %6.1f deg  |  Tilt: %5.1f deg  |  %s\n",
                roll, pitch, tilt, status);

  delay(500);
}
