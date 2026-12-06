// micro:bit V1/V2: M1 winch; ONE pusher servo in S0 OR S1. Both outputs mirror.
// Extensions: elecfreaks/pxt-wukong; DFRobot/pxt-DFRobot_HuskyLens.
// Keep all other S0/S1 servos disconnected: both outputs receive the same commands.
// Start with cabin manually at G/F. No automatic homing or position feedback.
// A TT motor STOP is not a mechanical brake: cabin must stay at floor by itself.

// USER ASSUMPTION: 62 mm = 1000 ms in either direction. Not physically calibrated.
// Automatic movement is enabled. Verify actual distances on the mechanism.
let G_TO_1_MS = 1000       // G -> 1/F: 62 mm, with box
let G_TO_2_MS = 2000       // G -> 2/F: 124 mm, with box
let F1_TO_G_MS = 1000      // 1/F -> G: 62 mm, empty cabin
let F2_TO_G_MS = 2000      // 2/F -> G: 124 mm, empty cabin
let UP_SIGN = 1         // Use -1 if M1 direction is reversed.
let UP_SPEED = 40
let DOWN_SPEED = 30
let PUSH_HOME = 45     // Tested angle; adjust for the retracted pusher position.
let PUSH_OUT = 0       // Reversed trial: 45 -> 0 pushes; 0 -> 45 retracts. Verify clearance.
let SERVO_WAIT_MS = 900
let FLOOR_SETTLE_MS = 600
let FLOOR_DISPLAY_MS = 1500
let RELOAD_WAIT_MS = 2000
let MAX_TRAVEL_MS = 30000

let emergency = false
let busy = false
let armed = false
let candidate = 0
let hits = 0
let faceFreeSince = -1
let allowAfter = 0
let lastSeen = 0
let ready = false

function timingsValid(): boolean {
    return G_TO_1_MS > 0 && G_TO_2_MS > G_TO_1_MS &&
        F1_TO_G_MS > 0 && F2_TO_G_MS > F1_TO_G_MS &&
        G_TO_2_MS <= MAX_TRAVEL_MS && F2_TO_G_MS <= MAX_TRAVEL_MS
}
function halt() {
    emergency = true
    armed = false
    wuKong.stopAllMotor()
}
function waitChecked(ms: number): boolean {
    let start = input.runningTime()
    while (input.runningTime() - start < ms) {
        if (emergency || input.buttonIsPressed(Button.B)) {
            halt()
            return false
        }
        basic.pause(10)
    }
    return !emergency
}
function servo(angle: number): boolean {
    if (emergency || input.buttonIsPressed(Button.B)) { halt(); return false }
    wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, angle)
    wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S1, angle)
    return waitChecked(SERVO_WAIT_MS)
}
function travel(speed: number, duration: number): boolean {
    if (emergency || input.buttonIsPressed(Button.B) || duration <= 0 || duration > MAX_TRAVEL_MS) {
        halt()
        return false
    }
    wuKong.setMotorSpeed(wuKong.MotorList.M1, speed)
    let ok = waitChecked(duration)
    wuKong.stopMotor(wuKong.MotorList.M1)
    return ok
}
function delivery(floor: number): boolean {
    let up = G_TO_1_MS
    let down = F1_TO_G_MS
    if (floor == 2) { up = G_TO_2_MS; down = F2_TO_G_MS }
    if (!servo(PUSH_HOME)) { return false }
    if (!travel(UP_SIGN * UP_SPEED, up)) { return false }
    if (!waitChecked(FLOOR_SETTLE_MS)) { return false }
    if (!servo(PUSH_OUT)) { return false }
    // Guideline: display the destination AFTER placing the box.
    basic.showNumber(floor)
    if (!waitChecked(FLOOR_DISPLAY_MS)) { return false }
    if (!servo(PUSH_HOME)) { return false }
    if (!travel(-UP_SIGN * DOWN_SPEED, down)) { return false }
    if (!waitChecked(400)) { return false }
    basic.showString("G")
    return true
}
// A manually re-arms at ground after reloading; it never bypasses a stop.
input.onButtonPressed(Button.A, function () {
    if (ready && !busy && !emergency && timingsValid()) {
        armed = true; candidate = 0; hits = 0; basic.showString("G")
    }
})
input.onButtonPressed(Button.B, function () { halt() })

wuKong.stopAllMotor()
basic.showString("G")
huskylens.initI2c()
huskylens.initMode(protocolAlgorithm.ALGORITHM_FACE_RECOGNITION)
ready = true
if (!timingsValid()) {
    basic.showString("C")
    serial.writeLine("Calibration required: set four travel times. C = not calibrated.")
} else if (servo(PUSH_HOME)) {
    armed = true
    basic.showString("G")
}
basic.forever(function () {
    if (emergency) {
        wuKong.stopAllMotor()
        basic.showString("X")
    } else if (timingsValid() && !busy) {
        huskylens.request()
        let one = huskylens.isAppear(1, HUSKYLENSResultType_t.HUSKYLENSResultBlock)
        let two = huskylens.isAppear(2, HUSKYLENSResultType_t.HUSKYLENSResultBlock)
        if (!armed) {
            // Require both trained faces to leave for 1 s, plus a 2 s reload delay.
            // No box sensor: reload manually before presenting a face again.
            if (!one && !two) {
                if (faceFreeSince < 0) { faceFreeSince = input.runningTime() }
                if (input.runningTime() - faceFreeSince >= 1000 && input.runningTime() >= allowAfter) {
                    armed = true
                    basic.showString("G")
                    candidate = 0
                    hits = 0
                }
            } else { faceFreeSince = -1 }
        } else {
            let id = 0
            if (one && !two) { id = 1 }
            if (two && !one) { id = 2 }
            if (id == 0) {
                if ((one && two) || input.runningTime() - lastSeen > 1000) { candidate = 0; hits = 0 }
            }
            else {
                lastSeen = input.runningTime()
                if (id == candidate) { hits += 1 }
                else { candidate = id; hits = 1 }
                if (hits >= 2 && !emergency) {
                    busy = true
                    armed = false
                    if (!delivery(id)) { halt() }
                    busy = false
                    candidate = 0
                    hits = 0
                    faceFreeSince = -1
                    allowAfter = input.runningTime() + RELOAD_WAIT_MS
                    if (!emergency) { basic.showString("L") }
                }
            }
        }
    }
    basic.pause(100)
})





