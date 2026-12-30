// ApisGuard Test 11: nRF24L01+ (2.4 GHz) Wireless Transceiver
// Required library (Arduino Library Manager):
//   "RF24" by TMRh20
//
// CRITICAL:
//   1. Power STRICTLY from 3.3V (5V WILL DESTROY nRF24L01+!).
//   2. Solder a 10 uF - 100 uF capacitor directly across VCC (+) and GND (-)
//      right at the nRF24L01+ module pins for reliable packet delivery!
//
// Wiring (same SPI pins on BOTH Hive ESP32 & Receiver ESP32):
//   nRF24 VCC  -> 3.3V Rail (ESP32 3V3)
//   nRF24 GND  -> COMMON GND Rail
//   nRF24 CE   -> ESP32 D14 (GPIO 14)
//   nRF24 CSN  -> ESP32 D5  (GPIO 5)
//   nRF24 SCK  -> ESP32 D18 (GPIO 18)
//   nRF24 MOSI -> ESP32 D13 (GPIO 13)
//   nRF24 MISO -> ESP32 D34 (GPIO 34, input-only)
//   nRF24 IRQ  -> Leave unconnected
//
// Serial Monitor: 115200 baud
//   Set IS_TRANSMITTER = true  on Hive ESP32
//   Set IS_TRANSMITTER = false on Receiver ESP32

#include <SPI.h>
#include <RF24.h>

#define NRF_SCK   18
#define NRF_MISO  34
#define NRF_MOSI  13
#define NRF_CSN   5
#define NRF_CE    14

#define IS_TRANSMITTER true

RF24 radio(NRF_CE, NRF_CSN);
const byte ADDRESS[6] = "APIS1";

unsigned long packetCount = 0;
unsigned long lastSendMs  = 0;

void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println("\n=== ApisGuard Test 11: nRF24L01+ (2.4 GHz) ===");
  Serial.printf("Mode: %s\n", IS_TRANSMITTER ? "TRANSMITTER (Hive)" : "RECEIVER (Gateway)");

  SPI.begin(NRF_SCK, NRF_MISO, NRF_MOSI, NRF_CSN);

  if (!radio.begin()) {
    Serial.println("[ERROR] nRF24L01+ not responding!");
    Serial.println("Check: 3.3V, GND, CE(14), CSN(5), SCK(18), MOSI(13), MISO(34).");
    while (1) delay(1000);
  }

  radio.setPALevel(RF24_PA_LOW);   // Use RF24_PA_MAX for long-range PA+LNA modules
  radio.setDataRate(RF24_250KBPS); // Best range & reliability
  radio.setChannel(108);           // Above most home Wi-Fi channels

  if (IS_TRANSMITTER) {
    radio.openWritingPipe(ADDRESS);
    radio.stopListening();
  } else {
    radio.openReadingPipe(1, ADDRESS);
    radio.startListening();
  }

  Serial.println("nRF24L01+ init OK!\n");
}

void loop() {
  if (IS_TRANSMITTER) {
    if (millis() - lastSendMs >= 2000) {
      lastSendMs = millis();
      packetCount++;

      char payload[32];
      snprintf(payload, sizeof(payload), "APISGUARD #%lu", packetCount);
      bool ok = radio.write(&payload, sizeof(payload));
      Serial.printf("[TX] %s -> %s\n", payload, ok ? "ACK OK" : "NO ACK");
    }
  } else {
    if (radio.available()) {
      char payload[32] = "";
      radio.read(&payload, sizeof(payload));
      Serial.printf("[RX] Got: \"%s\"\n", payload);
    }
  }
}
