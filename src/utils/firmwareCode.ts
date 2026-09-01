/**
 * Production C++ / Arduino Firmware for ESP32 Smart Wearable Glasses
 * Features MPU6050 I2C reading, BLE GATT Server, Vibration Motor PWM, Buzzer alerts, and Battery ADC.
 */

export const ESP32_FIRMWARE_SOURCE = `/*
 * ==============================================================================
 * RESEARCH PROTOTYPE: ESP32 SMART WEARABLE GLASSES FOR DRIVER FATIGUE DETECTION
 * 
 * Hardware:
 *  - ESP32-WROOM-32 / ESP32-PICO
 *  - MPU6050 6-Axis IMU (I2C: SDA=GPIO21, SCL=GPIO22)
 *  - Vibration Haptic Motor (GPIO18 via N-MOSFET / PWM)
 *  - Piezo Buzzer (GPIO19 via PWM)
 *  - LiPo 3.7V Battery Voltage Divider (ADC GPIO34)
 * ==============================================================================
 */

#include <Wire.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

#define SERVICE_UUID        "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CHAR_RX_UUID        "beb5483e-36e1-4688-b7f5-ea07361b26a8" // Notify IMU
#define CHAR_TX_UUID        "8b47e24b-3259-4d6b-b2b7-a396e987c6b5" // Write Commands

#define PIN_VIBRATION       18
#define PIN_BUZZER          19
#define PIN_BATTERY_ADC     34
#define MPU6050_ADDR        0x68

BLEServer* pServer = NULL;
BLECharacteristic* pRxCharacteristic = NULL;
BLECharacteristic* pTxCharacteristic = NULL;
bool deviceConnected = false;
bool oldDeviceConnected = false;

// Alert states
bool vibrationActive = false;
bool buzzerActive = false;
unsigned long alertStartTime = 0;
unsigned long alertDuration = 0;

// MPU6050 Raw Variables
int16_t raw_ax, raw_ay, raw_az;
int16_t raw_gx, raw_gy, raw_gz;

class ServerCallbacks: public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) {
      deviceConnected = true;
    };
    void onDisconnect(BLEServer* pServer) {
      deviceConnected = false;
    }
};

class CommandCallbacks: public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pCharacteristic) {
      String rxValue = pCharacteristic->getValue();
      if (rxValue.length() > 0) {
        String cmd = rxValue;
        cmd.trim();
        Serial.print("BLE RX Command: ");
        Serial.println(cmd);

        if (cmd == "ALERT_WARNING") {
          // Short vibration pulse
          triggerAlert(true, false, 500);
        } else if (cmd == "ALERT_HIGH_RISK") {
          // Vibration + Buzzer intermittent
          triggerAlert(true, true, 1800);
        } else if (cmd == "ALERT_EMERGENCY") {
          // Continuous maximum siren + haptic
          triggerAlert(true, true, 5000);
        } else if (cmd == "VIBRATION_ON") {
          digitalWrite(PIN_VIBRATION, HIGH);
          vibrationActive = true;
        } else if (cmd == "VIBRATION_OFF") {
          digitalWrite(PIN_VIBRATION, LOW);
          vibrationActive = false;
        } else if (cmd == "BUZZER_ON") {
          tone(PIN_BUZZER, 2400);
          buzzerActive = true;
        } else if (cmd == "BUZZER_OFF") {
          noTone(PIN_BUZZER);
          buzzerActive = false;
        }
      }
    }
};

void triggerAlert(bool vib, bool buzz, unsigned long durationMs) {
  vibrationActive = vib;
  buzzerActive = buzz;
  alertStartTime = millis();
  alertDuration = durationMs;

  if (vibrationActive) digitalWrite(PIN_VIBRATION, HIGH);
  if (buzzerActive) tone(PIN_BUZZER, 2600);
}

void initMPU6050() {
  Wire.begin(21, 22);
  Wire.beginTransmission(MPU6050_ADDR);
  Wire.write(0x6B); // PWR_MGMT_1 register
  Wire.write(0);    // Wake up MPU6050
  Wire.endTransmission(true);
}

void readMPU6050(float &ax, float &ay, float &az, float &gx, float &gy, float &gz) {
  Wire.beginTransmission(MPU6050_ADDR);
  Wire.write(0x3B); // Starting register for accelerometer readings
  Wire.endTransmission(false);
  Wire.requestFrom((uint8_t)MPU6050_ADDR, (size_t)14, true);

  raw_ax = (Wire.read() << 8) | Wire.read();
  raw_ay = (Wire.read() << 8) | Wire.read();
  raw_az = (Wire.read() << 8) | Wire.read();
  Wire.read(); Wire.read(); // Skip temperature
  raw_gx = (Wire.read() << 8) | Wire.read();
  raw_gy = (Wire.read() << 8) | Wire.read();
  raw_gz = (Wire.read() << 8) | Wire.read();

  // Convert to g and deg/sec
  ax = (float)raw_ax / 16384.0;
  ay = (float)raw_ay / 16384.0;
  az = (float)raw_az / 16384.0;
  gx = (float)raw_gx / 131.0;
  gy = (float)raw_gy / 131.0;
  gz = (float)raw_gz / 131.0;
}

int readBatteryPercent() {
  int raw = analogRead(PIN_BATTERY_ADC);
  float voltage = (raw / 4095.0) * 3.3 * 2.0; // Voltage divider factor 2
  int pct = (int)((voltage - 3.2) / (4.2 - 3.2) * 100);
  return constrain(pct, 0, 100);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_VIBRATION, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_BATTERY_ADC, INPUT);
  digitalWrite(PIN_VIBRATION, LOW);

  initMPU6050();

  // Initialize BLE Server
  BLEDevice::init("SMART_GLASSES_AI_V1");
  pServer = BLEDevice::createServer();
  pServer->setCallbacks(new ServerCallbacks());

  BLEService *pService = pServer->createService(SERVICE_UUID);

  pRxCharacteristic = pService->createCharacteristic(
                        CHAR_RX_UUID,
                        BLECharacteristic::PROPERTY_READ   |
                        BLECharacteristic::PROPERTY_NOTIFY
                      );
  pRxCharacteristic->addDescriptor(new BLE2902());

  pTxCharacteristic = pService->createCharacteristic(
                        CHAR_TX_UUID,
                        BLECharacteristic::PROPERTY_WRITE
                      );
  pTxCharacteristic->setCallbacks(new CommandCallbacks());

  pService->start();
  BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->setScanResponse(true);
  pAdvertising->setMinPreferred(0x06);
  BLEDevice::startAdvertising();
  Serial.println("ESP32 Smart Glasses BLE Online. Advertising as SMART_GLASSES_AI_V1");
}

void loop() {
  // Handle Alert Timeouts
  if (alertDuration > 0 && millis() - alertStartTime > alertDuration) {
    digitalWrite(PIN_VIBRATION, LOW);
    noTone(PIN_BUZZER);
    vibrationActive = false;
    buzzerActive = false;
    alertDuration = 0;
  }

  // Read IMU and stream over BLE at 20Hz (every 50ms)
  static unsigned long lastStreamTime = 0;
  if (millis() - lastStreamTime >= 50) {
    lastStreamTime = millis();

    float ax, ay, az, gx, gy, gz;
    readMPU6050(ax, ay, az, gx, gy, gz);
    int batPct = readBatteryPercent();

    if (deviceConnected) {
      char packet[64];
      snprintf(packet, sizeof(packet), "%.2f,%.2f,%.2f,%.1f,%.1f,%.1f,%d,%d,%d",
               ax, ay, az, gx, gy, gz, batPct, vibrationActive ? 1 : 0, buzzerActive ? 1 : 0);
      pRxCharacteristic->setValue(packet);
      pRxCharacteristic->notify();
    }
  }

  // Handle BLE disconnect / reconnect advertising
  if (!deviceConnected && oldDeviceConnected) {
    delay(500);
    pServer->startAdvertising();
    Serial.println("Restarted advertising");
    oldDeviceConnected = deviceConnected;
  }
  if (deviceConnected && !oldDeviceConnected) {
    oldDeviceConnected = deviceConnected;
  }
}
`;
