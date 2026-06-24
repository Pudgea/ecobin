/*
 * ESP32 — контроллер ограждения контейнерной площадки.
 * Реализует тот же HTTP-контракт, что и симулятор:
 *   POST /api/gate/open  { "seconds": 5 }  -> открывает сервопривод/реле на N секунд
 *   GET  /api/gate/status                  -> текущее состояние
 *
 * Подключение: реле/сервопривод на GPIO 26.
 * Библиотеки: WiFi.h, WebServer.h, ArduinoJson.
 */
#include <WiFi.h>
#include <WebServer.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "your-ssid";
const char* WIFI_PASS = "your-password";
const char* DEVICE_ID = "gate-01";
const int GATE_PIN = 26;

WebServer server(80);

bool gateOpen = false;
unsigned long closeAt = 0;
unsigned long totalOpens = 0;

void openGate(int seconds) {
  digitalWrite(GATE_PIN, HIGH);   // подать сигнал на реле/привод
  gateOpen = true;
  totalOpens++;
  closeAt = millis() + (unsigned long)seconds * 1000UL;
  Serial.printf("[%s] Ограждение открыто на %d сек.\n", DEVICE_ID, seconds);
}

void handleOpen() {
  StaticJsonDocument<128> body;
  deserializeJson(body, server.arg("plain"));
  int seconds = body["seconds"] | 5;
  if (seconds < 1) seconds = 1;
  if (seconds > 30) seconds = 30;

  openGate(seconds);

  StaticJsonDocument<192> res;
  res["ok"] = true;
  res["deviceId"] = DEVICE_ID;
  res["seconds"] = seconds;
  res["message"] = "Ограждение открыто";
  String out;
  serializeJson(res, out);
  server.send(200, "application/json", out);
}

void handleStatus() {
  StaticJsonDocument<192> res;
  res["deviceId"] = DEVICE_ID;
  res["isOpen"] = gateOpen;
  res["totalOpens"] = totalOpens;
  String out;
  serializeJson(res, out);
  server.send(200, "application/json", out);
}

void setup() {
  Serial.begin(115200);
  pinMode(GATE_PIN, OUTPUT);
  digitalWrite(GATE_PIN, LOW);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.printf("\nWiFi подключён, IP: %s\n", WiFi.localIP().toString().c_str());

  server.on("/api/gate/open", HTTP_POST, handleOpen);
  server.on("/api/gate/status", HTTP_GET, handleStatus);
  server.begin();
}

void loop() {
  server.handleClient();
  if (gateOpen && millis() >= closeAt) {
    digitalWrite(GATE_PIN, LOW);
    gateOpen = false;
    Serial.printf("[%s] Ограждение закрыто.\n", DEVICE_ID);
  }
}
