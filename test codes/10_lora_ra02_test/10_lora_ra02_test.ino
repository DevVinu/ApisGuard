// ApisGuard Test 10: LoRa Ra-02 (SX1278, 433 MHz) Transceiver
// Required library (Arduino Library Manager):
//   "LoRa" by Sandeep Mistry
//
// CRITICAL SAFETY:
//   1. Power STRICTLY from 3.3V (5V WILL PERMANENTLY DESTROY Ra-02!).
//   2. ALWAYS attach the 433 MHz antenna BEFORE powering on!
//
// Wiring (Custom SPI - zero conflicts with your other sensors):
//   Ra-02 VCC  -> 3.3V Rail (add a 100 uF cap across VCC/GND if available)
//   Ra-02 GND  -> COMMON GND Rail
//   Ra-02 SCK  -> ESP32 D18 (GPIO 18)
//   Ra-02 MISO -> ESP32 D34 (GPIO 34, input-only)
//   Ra-02 MOSI -> ESP32 D13 (GPIO 13)
//   Ra-02 NSS  -> ESP32 D5  (GPIO 5)
//   Ra-02 RST  -> ESP32 D14 (GPIO 14)
//   Ra-02 DIO0 -> ESP32 D35 (GPIO 35, input-only)
//
// Serial Monitor: 115200 baud
//   Set IS_TRANSMITTER = true  on Hive ESP32
//   Set IS_TRANSMITTER = false on Receiver Gateway ESP32

#include <SPI.h>
#include <LoRa.h>

#define LORA_SCK   18
#define LORA_MISO  34
#define LORA_MOSI  13
#define LORA_SS    5
#define LORA_RST   14
#define LORA_DIO0  35
#define LORA_FREQ  433E6  // 433 MHz for Ra-02 SX1278

#define IS_TRANSMITTER true

unsigned long packetCount = 0;
unsigned long lastSendMs  = 0;

void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println("\n=== ApisGuard Test 10: LoRa Ra-02 (433 MHz) ===");
  Serial.printf("Mode: %s\n", IS_TRANSMITTER ? "TRANSMITTER (Hive)" : "RECEIVER (Gateway)");

  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);

  if (!LoRa.begin(LORA_FREQ)) {
    Serial.println("[ERROR] LoRa Ra-02 init failed!");
    Serial.println("Check: 3.3V power, GND, SCK(18), MISO(34), MOSI(13), NSS(5), RST(14), DIO0(35).");
    while (1) delay(1000);
  }

  LoRa.setSyncWord(0xA5); // Both hive & gateway must match
  Serial.println("LoRa Ra-02 init OK!\n");
}

void loop() {
  if (IS_TRANSMITTER) {
    if (millis() - lastSendMs >= 2000) {
      lastSendMs = millis();
      packetCount++;

      String payload = "APISGUARD_PING #" + String(packetCount);
      LoRa.beginPacket();
      LoRa.print(payload);
      LoRa.endPacket();

      Serial.printf("[TX] Sent: %s\n", payload.c_str());
    }
  } else {
    int packetSize = LoRa.parsePacket();
    if (packetSize) {
      String msg = "";
      while (LoRa.available()) {
        msg += (char)LoRa.read();
      }
      Serial.printf("[RX] Got: \"%s\"  |  RSSI: %d dBm  |  SNR: %.1f dB\n",
                    msg.c_str(), LoRa.packetRssi(), LoRa.packetSnr());
    }
  }
}
