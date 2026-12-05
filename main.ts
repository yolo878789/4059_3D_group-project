// MakeCode JavaScript. Add elecfreaks/pxt-wukong and
// DFRobot/pxt-DFRobot_HuskyLens extensions first.
// ASSUMPTION: S0 directly positions the cabin through a linkage;
// S1 pushes the box. No TT winch is controlled by this version.
// EXAMPLE ANGLES: calibrate with servo horns disconnected first.
let G = 25
let F1 = 85
let F2 = 145
let PUSH_HOME = 25
let PUSH_OUT = 105
let busy = false
let armed = false
let candidate = 0
let hits = 0
let clearCount = 0

function lift(angle: number) {
    wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S0, angle)
    basic.pause(2000)
}
function pusher(angle: number) {
    wuKong.setServoAngle(wuKong.ServoTypeList._180, wuKong.ServoList.S1, angle)
    basic.pause(900)
}
function deliver(floor: number) {
    busy = true
    armed = false
    pusher(PUSH_HOME)
    if (floor == 1) { lift(F1) } else { lift(F2) }
    pusher(PUSH_OUT)
    basic.showNumber(floor)
    basic.pause(1000)
    pusher(PUSH_HOME)
    lift(G)
    basic.showString("G")
    candidate = 0
    hits = 0
    clearCount = 0
    busy = false
}
// A arms ONE delivery after you manually load a fresh box.
input.onButtonPressed(Button.A, function () {
    if (!busy) {
        armed = true
        candidate = 0
        hits = 0
    }
})
wuKong.stopAllMotor()
pusher(PUSH_HOME)
lift(G)
huskylens.initI2c()
huskylens.initMode(protocolAlgorithm.ALGORITHM_FACE_RECOGNITION)
basic.showString("G")
basic.forever(function () {
    if (armed && !busy) {
        huskylens.request()
        let one = huskylens.isAppear(1, HUSKYLENSResultType_t.HUSKYLENSResultBlock)
        let two = huskylens.isAppear(2, HUSKYLENSResultType_t.HUSKYLENSResultBlock)
        let id = 0
        // Ambiguous frames with both trained faces cause no movement.
        if (one && !two) { id = 1 }
        if (two && !one) { id = 2 }
        if (id == 0) {
            candidate = 0
            hits = 0
        } else {
            if (id == candidate) { hits += 1 } else { candidate = id; hits = 1 }
            if (hits >= 3) { deliver(id) }
        }
    }
    basic.pause(150)
})
