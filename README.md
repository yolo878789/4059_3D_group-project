# AI Mini Lift

## Current files

- `main.ts`: latest automatic lift source, with the pusher changed from 45 -> 90 degrees to 45 -> 0 degrees. It drives M1 and mirrors the pusher commands to S0/S1; connect only one pusher servo.
- `microbit-servo-test (3).hex`: supplied by the user, uploaded unchanged. This HEX has not been verified to contain the same source as main.ts.

## MakeCode extensions

- https://github.com/elecfreaks/pxt-wukong
- https://github.com/DFRobot/pxt-DFRobot_HuskyLens

## Wiring

- TT winch motor: M1 output terminals.
- MG90S pusher: dedicated S0 or S1; signal to S, red to V, brown to G. Leave the other mirrored servo port empty.
- HuskyLens: T/SDA to P20, R/SCL to P19, VCC to the marked 5V supply, GND to GND. Select I2C and Face Recognition, with trained IDs 1 and 2.

## Operation

Start with the cabin manually at G/F. ID1 triggers a first-floor delivery; ID2 triggers a second-floor delivery. The servo pushes the box, the LED shows the floor, then the cabin returns to G/F. After delivery L indicates reload; remove both trained faces for at least one second and allow the two-second reload delay before re-presenting a face. A manually re-arms at ground; B latches a motor stop, requiring manual recovery and reset.

Travel times assume 62 mm per second: 1 second for G/F to 1/F and 2 seconds for G/F to 2/F, with equal return times. These are assumptions, not measured positioning. Calibrate travel times, motor direction and servo clearance on the assembled mechanism. The cabin must hold mechanically while the TT motor is stopped. The latest source has not been hardware-tested here.
