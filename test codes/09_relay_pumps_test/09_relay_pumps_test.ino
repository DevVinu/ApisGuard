// ApisGuard Test 09: 2-Channel 5V Relay Module (Syrup & Mist Pumps)
// Required libraries: NONE (built-in ESP32 Arduino core)
//
// Control Side (keep JD-VCC / VCC jumper cap ON):
//   Relay VCC -> 5.00V Rail (LM2596S OUT+)
//   Relay GND -> COMMON GND Rail
//   Relay IN1 -> ESP32 D2 (GPIO 2)   [change to 5 if using D5 instead]
//   Relay IN2 -> ESP32 D15 (GPIO 15)
//
// Pump Side (IMPORTANT: feed COM from regulated 5.00V, NEVER raw 12.8V battery!):
//   5.00V Rail -> CH1 COM  |  CH1 NO -> Syrup Pump (+) [Red]  |  Pump (-) -> GND
//   5.00V Rail -> CH2 COM  |  CH2 NO -> Mist Pump (+)  [Red]  |  Pump (-) -> GND
//   (Leave NC empty on both channels!)
//
// Note: Most blue relay modules are Active-LOW (LOW = ON, HIGH = OFF).
//
// Serial Monitor: 115200 baud
//   Type: 1 = Test Syrup Pump (3s)  |  2 = Test Mist Pump (3s)  |  0 = ALL OFF

#define SYRUP_RELAY_PIN 2   // D2  (CH1 / IN1) - change to 5 if wired to D5
#define MIST_RELAY_PIN  15  // D15 (CH2 / IN2)

const bool RELAY_ON  = LOW;
const bool RELAY_OFF = HIGH;
const unsigned long TEST_DURATION_MS = 3000; // safe 3s burst (hard max 5s)

unsigned long activeUntilMs = 0;
int activeChannel = 0;

void allOff() {
  digitalWrite(SYRUP_RELAY_PIN, RELAY_OFF);
  digitalWrite(MIST_RELAY_PIN, RELAY_OFF);
  activeChannel = 0;
  activeUntilMs = 0;
  Serial.println("[SAFE] All relays OFF.");
}

void triggerPump(int ch, int pin, const char* name) {
  allOff();
  delay(100);
  digitalWrite(pin, RELAY_ON);
  activeChannel = ch;
  activeUntilMs = millis() + TEST_DURATION_MS;
  Serial.printf("[ON] CH%d %s running for %lu ms...\n", ch, name, TEST_DURATION_MS);
}

void setup() {
  // Set HIGH before pinMode so Active-LOW relays stay OFF at boot
  digitalWrite(SYRUP_RELAY_PIN, RELAY_OFF);
  digitalWrite(MIST_RELAY_PIN, RELAY_OFF);
  pinMode(SYRUP_RELAY_PIN, OUTPUT);
  pinMode(MIST_RELAY_PIN, OUTPUT);

  Serial.begin(115200);
  delay(500);

  Serial.println("\n=== ApisGuard Test 09: 2-Ch Relay (Syrup & Mist Pumps) ===");
  Serial.printf("CH1 Syrup: GPIO %d  |  CH2 Mist: GPIO %d (Active-LOW)\n",
                SYRUP_RELAY_PIN, MIST_RELAY_PIN);
  Serial.println("Commands:  1 = Syrup (3s)  |  2 = Mist (3s)  |  0 = ALL OFF\n");
}

void loop() {
  // Automatic safety shutoff
  if (activeChannel != 0 && millis() >= activeUntilMs) {
    allOff();
  }

  if (Serial.available() > 0) {
    char cmd = Serial.read();
    if (cmd == '1') {
      triggerPump(1, SYRUP_RELAY_PIN, "Syrup Pump");
    } else if (cmd == '2') {
      triggerPump(2, MIST_RELAY_PIN, "Mist Pump");
    } else if (cmd == '0') {
      allOff();
    }
  }
}
