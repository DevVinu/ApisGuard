// ApisGuard Test 06: HX711 + 5 kg Load Cell
// Required library (Arduino Library Manager):
//   "HX711 Arduino Library" by Bogdan Necula
//
// Wiring (keep HX711 VCC strictly on 3.3V!):
//   HX711 VCC       -> 3.3V Rail (ESP32 3V3)
//   HX711 GND       -> COMMON GND Rail
//   HX711 DT / DOUT -> ESP32 D25 (GPIO 25)
//   HX711 SCK / CLK -> ESP32 D26 (GPIO 26)
//
// Load Cell Wire Colors:
//   Red   -> E+
//   Black -> E-
//   White -> A-
//   Green -> A+
//   (Leave B- and B+ empty)
//
// Serial Monitor: 115200 baud

#include <HX711.h>

#define HX711_DT  25
#define HX711_SCK 26

// Starter factor (typical 5 kg load cell is ~400-450 counts/gram;
// update after placing a known weight: factor = rawDelta / knownKg)
float CALIBRATION_FACTOR = 420000.0f;

HX711 scale;
long zeroOffset = 0;

void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println("\n=== ApisGuard Test 06: HX711 Load Cell ===");
  scale.begin(HX711_DT, HX711_SCK);

  if (!scale.wait_ready_timeout(2000)) {
    Serial.println("[ERROR] HX711 not responding! Check VCC(3.3V), GND, DT(D25), SCK(D26).");
    while (1) delay(1000);
  }

  Serial.println("Keep the load cell EMPTY while taring...");
  delay(1500);
  zeroOffset = scale.read_average(15);
  Serial.printf("Tare done! Zero offset = %ld\n", zeroOffset);
  Serial.println("Now press gently or place a known weight (e.g. 500 g / 1 kg).\n");
}

void loop() {
  if (!scale.is_ready()) {
    delay(200);
    return;
  }

  long raw   = scale.read_average(5);
  long delta = raw - zeroOffset;
  float kg   = delta / CALIBRATION_FACTOR;

  Serial.printf("Raw: %8ld  |  Delta: %8ld  |  Est. Weight: %6.3f kg  (%.1f g)\n",
                raw, delta, kg, kg * 1000.0f);

  delay(500);
}
