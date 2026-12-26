# IOT Pool Temperature Sensor

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=struct78_iot-pool-temperature-sensor&metric=alert_status&token=c19464f3e3829c4002e9b4fe9e740a7b943e53d2)](https://sonarcloud.io/summary/new_code?id=struct78_iot-pool-temperature-sensor) [![Bugs](https://sonarcloud.io/api/project_badges/measure?project=struct78_iot-pool-temperature-sensor&metric=bugs&token=c19464f3e3829c4002e9b4fe9e740a7b943e53d2)](https://sonarcloud.io/summary/new_code?id=struct78_iot-pool-temperature-sensor) [![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=struct78_iot-pool-temperature-sensor&metric=code_smells&token=c19464f3e3829c4002e9b4fe9e740a7b943e53d2)](https://sonarcloud.io/summary/new_code?id=struct78_iot-pool-temperature-sensor) [![Coverage](https://sonarcloud.io/api/project_badges/measure?project=struct78_iot-pool-temperature-sensor&metric=coverage&token=c19464f3e3829c4002e9b4fe9e740a7b943e53d2)](https://sonarcloud.io/summary/new_code?id=struct78_iot-pool-temperature-sensor) [![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=struct78_iot-pool-temperature-sensor&metric=reliability_rating&token=c19464f3e3829c4002e9b4fe9e740a7b943e53d2)](https://sonarcloud.io/summary/new_code?id=struct78_iot-pool-temperature-sensor) [![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=struct78_iot-pool-temperature-sensor&metric=security_rating&token=c19464f3e3829c4002e9b4fe9e740a7b943e53d2)](https://sonarcloud.io/summary/new_code?id=struct78_iot-pool-temperature-sensor) [![Technical Debt](https://sonarcloud.io/api/project_badges/measure?project=struct78_iot-pool-temperature-sensor&metric=sqale_index&token=c19464f3e3829c4002e9b4fe9e740a7b943e53d2)](https://sonarcloud.io/summary/new_code?id=struct78_iot-pool-temperature-sensor) [![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=struct78_iot-pool-temperature-sensor&metric=sqale_rating&token=c19464f3e3829c4002e9b4fe9e740a7b943e53d2)](https://sonarcloud.io/summary/new_code?id=struct78_iot-pool-temperature-sensor) [![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=struct78_iot-pool-temperature-sensor&metric=vulnerabilities&token=c19464f3e3829c4002e9b4fe9e740a7b943e53d2)](https://sonarcloud.io/summary/new_code?id=struct78_iot-pool-temperature-sensor)

This project was inspired by my children, who kept asking to go outside to check if the pool was warm or not. Which prompted some questions:

1. How warm is warm enough for everyone?
2. How cold does the pool get in winter?
3. Why are you asking me? Check the website! [canwegointhepool.com](https://canwegointhepool.com)

#### Oh hell no

![Cold](https://raw.githubusercontent.com/struct78/iot-pool-temperature-sensor/master/app/public/cold.png)

#### You can go in, I'm just going to watch

![Not bad](https://raw.githubusercontent.com/struct78/iot-pool-temperature-sensor/master/app/public/not-bad.png)

#### Woohoo! Let's go!

![Perfect](https://raw.githubusercontent.com/struct78/iot-pool-temperature-sensor/master/app/public/perfect.png)

## How to install

Clone this repository.

## Infrastructure (Railway)

The platform now runs on Railway:

- Railway service for the API
- Railway Postgres for temperature history
- API key protected write endpoint for Arduino data

This repository now uses Railway Infrastructure as Code in `.railway/railway.ts`.
See `railway.md` for monorepo setup and cutover steps from deprecated `railway.json`.

### Deploy API service

Install dependencies:

```bash
cd infrastructure
pnpm install
```

The service is configured by `infrastructure/railway.json` and exposes:

- `GET /app/read`
- `POST /arduino/write`
- `GET /ws` (WebSocket upgrade)
- `GET /health`

For monorepo Railway setup (root directory per service), see `railway.md`.

### Provision database schema

Run the SQL in `infrastructure/sql/init.sql` on your Railway Postgres instance.

### Required Railway variables

- `DATABASE_URL`
- `WRITE_API_KEY`
- `CORS_ORIGIN` (optional)
- `PORT` (optional)

## App

The web app is a simple Next.js site that pulls the latest temperature from the Railway API.

To install dependencies:

```bash
cd app
pnpm install
```

Set up environment variables:

```bash
cd app
cp .env.example .env
```

Update:

```bash
NEXT_PUBLIC_API_BASE_URL="https://your-railway-service.up.railway.app"
NEXT_PUBLIC_API_WS_URL="wss://your-railway-service.up.railway.app/ws"
```

To run:

```bash
pnpm dev
```

To build:

```bash
pnpm build
```

## Arduino

The code for the Arduino project is also included. You will need the following items for it to work:

| Item                                                                                                                                                            | Price     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| [Arduino Uno Wifi Rev2](https://core-electronics.com.au/arduino-uno-wifi-rev2.html)                                                                             | AUD$96.90 |
| [ProtoShield + Mini Breadboard for Arduino](https://core-electronics.com.au/protoshield-mini-breadboard-for-arduino.html)                                       | AUD$8.25  |
| [Temperature Sensor - Waterproof (DS18B20)](https://core-electronics.com.au/temperature-sensor-waterproof-ds18b20.html)                                         | AUD$21.13 |
| [Flanged Weatherproof Enclosure With PG-7 Cable Glands](https://core-electronics.com.au/flanged-weatherproof-enclosure-with-pg-7-cable-glands.html)             | AUD$28.10 |
| [5mm Pitch 2-Pin Screw Terminal Block](https://core-electronics.com.au/2-pin-screw-terminal-block-5mm-pitch.html)                                               | AUD$0.44  |
| [POLOLU-2443 - Screw Terminal Block: 3-Pin, 5 mm Pitch, Top Entry](https://core-electronics.com.au/screw-terminal-block-3-pin-5-mm-pitch-top-entry-4-pack.html) | AUD$3.44  |
| [Jumper wires](https://core-electronics.com.au/jumbo-jumper-wire-kit-for-solderless-breadboard-350-pcs.html)                                                    | AUD$27.50 |

---

Total Spend: AUD $185.76

### How to run

First create a `credentials.h` file.

```bash
cd arduino/iot-pool-temperature-sensor
cp credentials.h.example credentials.h
```

Update the credentials:

```c++
const char WIFI_SSID[] = "network";
const char WIFI_PASSWORD[] = "password";
const char API_GATEWAY_ENDPOINT[] = "your-railway-service.up.railway.app";
const char API_GATEWAY_PATH[] = "/arduino/write";
const int API_GATEWAY_PORT = 443;
const char API_KEY[] = "replace-with-write-api-key";
```

Connect the Arduino to your computer via USB and then deploy via the Arduino IDE.

### Diagram

I've created a simple [Fritzing](https://fritzing.org) diagram which explains how to wire everything up: [Download Fritzing Diagram](https://raw.githubusercontent.com/struct78/iot-pool-temperature-sensor/master/arduino/diagram.fzz)

![IOT Pool Temperature Sensor Fritzing Diagram](https://raw.githubusercontent.com/struct78/iot-pool-temperature-sensor/master/arduino/diagram.svg)

## Known Issues

There is a [known issue](https://github.com/arduino-libraries/WiFiNINA/issues/200) with the Arduino WiFi Rev2 and the WiFiNiNA library, whereby if you have multiple APs (wifi booster, range extenders, etc) with the same SSID, the board will often connect to the most distant AP. i.e. it is not smart enough to connect to the closest/strongest one, which leads to periodic drop outs.
