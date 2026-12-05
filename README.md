SETUP
1. Open https://makecode.microbit.org and create a project.
2. Extensions: add https://github.com/elecfreaks/pxt-wukong and https://github.com/DFRobot/pxt-DFRobot_HuskyLens .
3. Switch to JavaScript and paste mini_lift.ts. Download the .hex to your micro:bit. This source has not been compiled or hardware tested here.

WIRING (power off first)
MG90S cabin linkage: S0; MG90S box pusher: S1.
Match brown to GND, red to servo supply, orange to signal on the board labels.
HuskyLens: T/SDA to P20, R/SCL to P19, GND to GND, VCC to the board supply appropriate for your HuskyLens. Use the kit's intended power connection; servo power must come from the powered WuKong, not a micro:bit GPIO.
Set HuskyLens protocol to I2C; select Face Recognition; enable learning multiple faces and train IDs 1 and 2.

MECHANISM ASSUMPTION
S0 directly moves the cabin to G/F, 1/F and 2/F with a positional linkage. S1 pushes the box out onto the destination platform. A third servo is optional and unused. The PDF permits vertical movement using a combination of TT motor and/or servos. If your TT motor winds the lifting string, this code does NOT implement that mechanism: motor timing, direction and the purpose of each servo must first be specified.

CALIBRATION AND USE
MG90S here is treated as a standard positional 180-degree servo, not a continuous-rotation motor. Angles are starting examples only. Disconnect horns, establish positions, then adjust G/F1/F2 and PUSH_HOME/PUSH_OUT to your actual linkage. Check clearance and load capacity before supporting the cabin. Allow longer movement pauses if needed.
At power-up S1 retracts and S0 moves to the configured ground position. The system has no position or obstruction sensors. Start only with the mechanism clear and supported. Cut board power if movement jams; the software has no emergency-stop button.
Load the 2 cm box at G/F and press A to arm one trip. Show only face ID1 or ID2. The cabin rises, pushes the box, shows the floor, retracts the pusher and returns to G. Load another box and press A for the next trip. This manual arming prevents repeated empty deliveries; box detection is not available in the supplied kit.

REQUIREMENTS CHECK
Ground display G; face 1 -> first floor; face 2 -> second floor; servo box delivery; floor display after pushing; automatic ground return and G. The assignment/report/deadline instructions were read as project context, not requests to submit work or prepare a report.
