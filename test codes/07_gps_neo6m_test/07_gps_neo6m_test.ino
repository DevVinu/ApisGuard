// ApisGuard Test 07: NEO-6M GPS Module (UART2)
// Required library (Arduino Library Manager):
//   "TinyGPSPlus" by Mikal Hart
//
// Wiring (standard TX/RX cross-over):
//   NEO-6M VCC -> 5.00V Rail (LM2596S OUT+)
//   NEO-6M GND -> COMMON GND Rail
//   NEO-6M TX  -> ESP32 RX2 (GPIO 16)
//   NEO-6M RX  -> ESP32 TX2 (GPIO 17)
//   (If your GPS is soldered to D23 instead of TX2/RX2, change GPS_RX_PIN/GPS_TX_PIN below.)
//
// Serial Monitor: 115200 baud

#include <TinyGPSPlus.h>

#define GPS_RX_PIN 16  // RX2 <- GPS TX
#define GPS_TX_PIN 17  // TX2 -> GPS RX
#define GPS_BAUD   9600

HardwareSerial gpsSerial(2);
TinyGPSPlus gps;

unsigned long lastPrintMs = 0;

void setup() {
  Serial.begin(115200);
  delay(500);

  gpsSerial.begin(GPS_BAUD, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);

  Serial.println("\n=== ApisGuard Test 07: NEO-6M GPS ===");
  Serial.printf("Listening on UART2 (RX=%d, TX=%d) at %d baud...\n",
                GPS_RX_PIN, GPS_TX_PIN, GPS_BAUD);
  Serial.println("Tip: Even indoors, 'Chars' should increase if TX/RX wiring is OK!\n");
}

void loop() {
  while (gpsSerial.available() > 0) {
    gps.encode(gpsSerial.read());
  }

  if (millis() - lastPrintMs >= 2000) {
    lastPrintMs = millis();

    Serial.printf("Chars: %6lu  |  Sats: %2d  |  ",
                  gps.charsProcessed(),
                  gps.satellites.isValid() ? gps.satellites.value() : 0);

    if (gps.location.isValid()) {
      Serial.printf("Lat: %.6f  |  Lng: %.6f  |  Alt: %.1f m\n",
                    gps.location.lat(),
                    gps.location.lng(),
                    gps.altitude.isValid() ? gps.altitude.meters() : 0.0f);
    } else if (gps.charsProcessed() < 10) {
      Serial.println("[ERROR] No data! Check 5V, GND, and swap TX/RX pins.");
    } else {
      Serial.println("Wiring OK — waiting for outdoor satellite fix...");
    }
  }
}
