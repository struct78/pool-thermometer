#include "credentials.h"
#include <OneWire.h> 
#include <DallasTemperature.h>
#include <WiFiNINA.h>
#include <ArduinoHttpClient.h>

#define MIN_RSSI -80
#define MAX_RSSI -50
#define NUM_BARS 7

OneWire oneWire(2); 
DallasTemperature sensors(&oneWire);
WiFiSSLClient client;

unsigned long lastMeasurement = 0;
unsigned long rebootInterval = 43200000; // 12 hours
unsigned long measureInterval = 60000; // 1 minute

// This code reboots the Arduino
void(* reboot) (void) = 0;

void setup() {
  Serial.begin(9600);
  sensors.begin();
  connectWiFi();
}

void loop() {
  // We reboot every 12 hours to avoid running out of memory
  if (millis() > rebootInterval) {
    Serial.println(F("12 hours passed, rebooting..."));
    reboot();
  }

  if (WiFi.status() != WL_CONNECTED && millis() - lastMeasurement > measureInterval) {
    Serial.println(F("Disconnecting wifi and connecting again"));
    WiFi.disconnect();
    connectWiFi();
    lastMeasurement = millis();
  }

  if (millis() - lastMeasurement > measureInterval || lastMeasurement == 0) {
    Serial.println(F("Publishing message"));
    lastMeasurement = millis();
    publishMessage();      
  }

  while (client.available()) {
    char c = client.read();
    Serial.write(c);
  }

  if (!client.connected()) {
    client.flush();
  }
}

void connectWiFi() {
  Serial.print(F("Connecting to "));
  Serial.print(WIFI_SSID);
  Serial.println(F(""));

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.print(F("Signal strength: "));
  Serial.println(rssiBars());

  int connectionAttempts = 0;

  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.print(F("."));
    connectionAttempts++;

    if (connectionAttempts > 10) {
      Serial.println(F("Rebooting..."));
      Serial.println(F(""));
      reboot();
    }
  }

  Serial.println('\n');
  Serial.println(F("Connection established!"));
  Serial.print(F("IP address:"));
  Serial.println(WiFi.localIP());
}

int rssiBars() {
  auto rssi = WiFi.RSSI();
  if (rssi <= MIN_RSSI) {
    return 0;
  } else if (rssi >= MAX_RSSI) {
    return NUM_BARS;
  } else {
    float inputRange = (MAX_RSSI - MIN_RSSI);
    float outputRange = (NUM_BARS - 1);
    return (int)( ((float)(rssi - MIN_RSSI) * outputRange / inputRange) + 0.5 );
  }
}

void publishMessage() {
  sensors.requestTemperatures();
  
  String postData = "{\"temperature\": " + String(sensors.getTempCByIndex(0)) + "}";
  int contentLength = postData.length();

  Serial.println(postData);

  if (client.connected()) {
    client.stop();
  }

  if (client.connectSSL(API_GATEWAY_ENDPOINT, API_GATEWAY_PORT)) {
    client.print(F("POST "));
    client.print(API_GATEWAY_PATH);
    client.println(" HTTP/1.1");
    client.print(F("Host: "));
    client.println(API_GATEWAY_ENDPOINT);
    client.println(F("User-Agent: Pool/1.0"));
    client.println(F("Content-Type: application/json"));
    client.print(F("x-api-key: "));
    client.println(API_KEY);
    client.println(F("Connection: close"));
    client.print(F("Content-Length: "));
    client.println(contentLength);
    client.println();
    client.print(postData);

    unsigned long startedAt = millis();
    while (!client.available() && client.connected() && millis() - startedAt < 10000) {
      delay(50);
    }

    while (client.available()) {
      char c = client.read();
      Serial.write(c);
    }

    client.stop();
  } else {
    Serial.println(F("Could not send data"));
  }
}

