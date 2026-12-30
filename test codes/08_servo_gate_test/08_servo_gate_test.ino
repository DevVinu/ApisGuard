// ApisGuard Test 08: MG996 Entrance Gate Servo
// Required library (Arduino Library Manager):
//   "ESP32Servo" by Kevin Harrington / John K. Bennett
//
// Wiring:
//   Servo Red (VCC)          -> 5.00V Rail (LM2596S OUT+ with 1000 uF cap!)
//   Servo Brown/Black (GND)  -> COMMON GND Rail
//   Servo Orange/Yellow (SIG)-> ESP32 D27 (GPIO 27)
//
// Serial Monitor: 115200 baud
//   Type 0, 70, or 90 (or any angle 0-180) and press Enter to test!

#include <ESP32Servo.h>

#define SERVO_PIN 27

Servo gateServo;

void moveGate(int angle, const char* label) {
  angle = constrain(angle, 0, 180);
  gateServo.write(angle);
  Serial.printf("Gate -> %s (%d deg)\n", label, angle);
}

void setup() {
  Serial.begin(115200);
  delay(500);

  gateServo.setPeriodHertz(50);
  gateServo.attach(SERVO_PIN, 500, 2400);

  Serial.println("\n=== ApisGuard Test 08: MG996 Gate Servo (D27) ===");
  Serial.println("Auto-testing presets: OPEN (0) -> GUARD (70) -> CLOSED (90)\n");

  moveGate(0, "OPEN");
  delay(2000);
  moveGate(70, "GUARD_MODE");
  delay(2000);
  moveGate(90, "CLOSED");
  delay(2000);
  moveGate(0, "OPEN");

  Serial.println("\nAuto-test done! Send an angle (0-180) in Serial Monitor to test manually.");
}

void loop() {
  if (Serial.available() > 0) {
    int angle = Serial.parseInt();
    while (Serial.available() > 0) Serial.read(); // clear newline
    moveGate(angle, "MANUAL");
  }
}
