// ApisGuard Test 03: 2x IR Obstacle Avoidance Sensors (Directional Bee Counter)
// Required libraries: NONE (built-in ESP32 Arduino core)
//
// Wiring (keep both strictly on 3.3V!):
//   Outer IR VCC / +  -> 3.3V Rail (ESP32 3V3)
//   Outer IR GND / -  -> COMMON GND Rail
//   Outer IR OUT      -> ESP32 D32 (GPIO 32)
//
//   Inner IR VCC / +  -> 3.3V Rail (ESP32 3V3)
//   Inner IR GND / -  -> COMMON GND Rail
//   Inner IR OUT      -> ESP32 D33 (GPIO 33)
//
// Note: Most IR modules are Active-LOW (OUT = LOW when object is detected).
//       Leave the EN jumper cap ON if using 4-pin KY-032 modules.
//
// Serial Monitor: 115200 baud

#define IR_OUTER_PIN 32
#define IR_INNER_PIN 33

const unsigned long PAIR_WINDOW_MS = 1200; // max time between outer & inner trigger
const unsigned long DEBOUNCE_MS    = 150;

int beesIn  = 0;
int beesOut = 0;

bool lastOuter = HIGH;
bool lastInner = HIGH;
unsigned long lastOuterMs = 0;
unsigned long lastInnerMs = 0;

void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(IR_OUTER_PIN, INPUT);
  pinMode(IR_INNER_PIN, INPUT);

  Serial.println("\n=== ApisGuard Test 03: 2x IR Bee Counters ===");
  Serial.println("Wave a finger OUTER(D32) -> INNER(D33) for IN");
  Serial.println("Wave a finger INNER(D33) -> OUTER(D32) for OUT\n");
}

void loop() {
  unsigned long now = millis();
  bool outer = digitalRead(IR_OUTER_PIN);
  bool inner = digitalRead(IR_INNER_PIN);

  // Detect falling edge (LOW = obstacle detected)
  if (outer == LOW && lastOuter == HIGH && (now - lastOuterMs > DEBOUNCE_MS)) {
    lastOuterMs = now;
    Serial.println("[TRIGGER] Outer IR (D32)");
    if (lastInnerMs > 0 && (now - lastInnerMs) <= PAIR_WINDOW_MS) {
      beesOut++;
      lastInnerMs = 0;
      lastOuterMs = 0;
      Serial.printf("  -> BEE OUT!  (IN: %d | OUT: %d)\n", beesIn, beesOut);
    }
  }

  if (inner == LOW && lastInner == HIGH && (now - lastInnerMs > DEBOUNCE_MS)) {
    lastInnerMs = now;
    Serial.println("[TRIGGER] Inner IR (D33)");
    if (lastOuterMs > 0 && (now - lastOuterMs) <= PAIR_WINDOW_MS) {
      beesIn++;
      lastOuterMs = 0;
      lastInnerMs = 0;
      Serial.printf("  -> BEE IN!   (IN: %d | OUT: %d)\n", beesIn, beesOut);
    }
  }

  lastOuter = outer;
  lastInner = inner;
  delay(10);
}
