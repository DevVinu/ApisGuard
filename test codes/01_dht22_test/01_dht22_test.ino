// ApisGuard Test 01: DHT22 (AM2302) Temperature & Humidity Sensor
// Required library (Arduino Library Manager):
//   "DHT sensor library" by Adafruit (also installs "Adafruit Unified Sensor")
//
// Wiring:
//   DHT22 VCC / +   -> 3.3V Rail (ESP32 3V3)
//   DHT22 DAT / OUT -> ESP32 D4 (GPIO 4)
//   DHT22 GND / -   -> COMMON GND Rail
//
// Serial Monitor: 115200 baud

#include <DHT.h>

#define DHT_PIN  4
#define DHT_TYPE DHT22

DHT dht(DHT_PIN, DHT_TYPE);

void setup() {
  Serial.begin(115200);
  delay(500);
  dht.begin();
  Serial.println("\n=== ApisGuard Test 01: DHT22 ===");
  Serial.println("Reading every 2 seconds...\n");
}

void loop() {
  delay(2000);

  float humidity = dht.readHumidity();
  float tempC    = dht.readTemperature();

  if (isnan(humidity) || isnan(tempC)) {
    Serial.println("[ERROR] Failed to read from DHT22! Check VCC(3.3V), GND, and DAT(D4).");
    return;
  }

  Serial.printf("Temp: %.1f C  |  Humidity: %.1f %%\n", tempC, humidity);
}
