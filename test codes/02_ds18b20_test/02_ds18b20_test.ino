// ApisGuard Test 02: 3x DS18B20 Waterproof Temperature Probes (1-Wire Bus)
// Required libraries (Arduino Library Manager):
//   1. "OneWire" by Jim Studt / Paul Stoffregen
//   2. "DallasTemperature" by Miles Burton
//
// Wiring (all 3 probes in parallel):
//   Red (VCC)          -> 3.3V Rail (ESP32 3V3)
//   Yellow/White (DAT) -> ESP32 D19 (GPIO 19)
//   Black (GND)        -> COMMON GND Rail
//   Pull-up resistor   -> 4.7 kOhm (or two 10 kOhm in parallel = ~5 kOhm)
//                         between 3.3V and D19!
//
// Serial Monitor: 115200 baud

#include <OneWire.h>
#include <DallasTemperature.h>

#define ONE_WIRE_BUS 19

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);

int deviceCount = 0;

void printAddress(DeviceAddress addr) {
  for (uint8_t i = 0; i < 8; i++) {
    Serial.printf("0x%02X", addr[i]);
    if (i < 7) Serial.print(", ");
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);

  sensors.begin();
  deviceCount = sensors.getDeviceCount();

  Serial.println("\n=== ApisGuard Test 02: DS18B20 Probes ===");
  Serial.printf("Found %d probe(s) on D19 (GPIO 19)\n\n", deviceCount);

  if (deviceCount == 0) {
    Serial.println("[ERROR] No probes found! Check 3.3V, GND, D19, and the ~4.7-5 kOhm pull-up resistor.");
    return;
  }

  for (int i = 0; i < deviceCount; i++) {
    DeviceAddress addr;
    if (sensors.getAddress(addr, i)) {
      Serial.printf("Probe %d ROM: { ", i + 1);
      printAddress(addr);
      Serial.println(" }");
    }
  }
  Serial.println();
}

void loop() {
  if (deviceCount == 0) {
    delay(2000);
    return;
  }

  sensors.requestTemperatures();

  for (int i = 0; i < deviceCount; i++) {
    float tempC = sensors.getTempCByIndex(i);
    if (tempC == DEVICE_DISCONNECTED_C) {
      Serial.printf("Probe %d: [ERROR] Disconnected  |  ", i + 1);
    } else {
      Serial.printf("Probe %d: %.2f C  |  ", i + 1, tempC);
    }
  }
  Serial.println();
  delay(2000);
}
