#EXOSHOCK - Drowsiness Detection System

This document outlines the working mechanism, system architecture, and electrical wiring required for the distributed Drowsiness Detection System.

## 1. System Working Mechanism

The system operates using a hybrid edge-computing model to save power and provide real-time alerts.

1. **Idle State**: The Raspberry Pi runs a lightweight Python script polling the Arduino. The AI camera is turned **OFF** to conserve CPU and power.
2. **Trigger (Sit Down)**: When a user sits on the chair, the Force Sensitive Resistor (FSR) detects the pressure change. The Arduino sends a `STATE:SIT` command to the Raspberry Pi over USB Serial.
3. **AI Activation**: The Raspberry Pi initializes the MediaPipe AI camera stream. It actively tracks facial landmarks, calculating Eye Aspect Ratio (EAR).
4. **Drowsiness Alert**: If the AI detects drowsiness (EAR falls below a threshold for a set number of frames), the Pi sends a `BUZZ_START` command to the Arduino.
5. **Idle Timer Alert**: If the user remains seated for 10 minutes but no facial movement triggers an event, the Pi forces an idle `BUZZ_START` to ensure the user is still responsive.
6. **Trigger (Stand Up)**: When the user stands, the FSR pressure drops. The Arduino sends `STATE:STAND`. The Pi terminates the AI camera stream, saving resources.

---



## 2. Circuit Diagram & Connections

> [!CAUTION]
> Do **NOT** connect the 3V DC Motor directly to the Arduino's digital pin. The motor draws more current than the pin can safely provide, which will destroy the microcontroller. You must use the transistor circuit detailed below.

### Schematic Overview

```mermaid
graph TD
    A[Arduino Uno] -->|Pin A0| B[FSR Voltage Divider]
    A -->|Pin 9| C[1k Resistor]
    C -->|Base| D[NPN Transistor]
    D -->|Collector| E[3V DC Motor]
    E -.->|Parallel| F[Flyback Diode]
    D -->|Emitter| G[GND]
    A -->|USB Serial| H[Raspberry Pi]
    H -->|USB| I[Webcam]
```

### Detailed Wiring

**A. Force Sensitive Resistor (FSR) Circuit:**
1. Connect one leg of the FSR to **5V** on the Arduino.
2. Connect the other leg of the FSR to Analog Pin **A0**.
3. Also connect the **A0** leg to a **10kΩ Resistor**, and connect the other end of that resistor to **GND** (This forms a voltage divider).

**B. Motor Driver Circuit (Transistor):**
1. Connect Digital Pin **9** of the Arduino to a **1kΩ Resistor**.
2. Connect the other end of the 1kΩ Resistor to the **Base** (B) pin of the NPN Transistor.
3. Connect the **Emitter** (E) pin of the Transistor to **GND**.
4. Connect the **Collector** (C) pin of the Transistor to the **Negative (-)** terminal of the 3V DC Motor.
5. Connect the **Positive (+)** terminal of the 3V DC Motor to the **5V** pin on the Arduino (or an external 3V/5V battery pack if drawing too much current).
6. **Crucial**: Place the **Flyback Diode** parallel to the Motor. Connect the Anode (non-striped side) to the Transistor Collector, and the Cathode (striped side) to the 5V supply. This protects the Arduino from reverse voltage spikes when the motor stops.

**C. Communication:**
1. Connect the Arduino Uno to the Raspberry Pi or PC using a standard USB-A to USB-B cable.

---

## 4. Software Setup & Running

### Installation
```bash
pip install -r requirements.txt
```

### Running with Arduino Hardware
On Raspberry Pi / Linux:
```bash
python rpi_main.py
```
On Windows:
```powershell
python rpi_main.py --port COM3
```
*(Port will also auto-detect connected Arduino/USB-Serial devices if available).*

### Running in Simulation / Test Mode (No Hardware Required)
Test camera, face tracking, eye closure, and buzzer alerts on your PC:
```bash
python rpi_main.py --mock
```
- Press **'q'** in the camera window to quit.
- Press **'s'** to simulate sitting down / standing up.

