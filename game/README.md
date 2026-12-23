# Solmara: ride, fly and row

A browser game driven by your own power. "Solmara" is a working title.

| Craft | Courses | How it moves |
|---|---|---|
| Road bike | Coast road, volcano climb, gravel loop | Real cycling physics: gradient, rolling resistance, air drag, drafting |
| Pedal plane | Island, reef, glacier | About 1.7 W per kg holds height; more climbs. Deliberately unrealistic |
| Pedal copter | Island, reef, glacier | About 1.5 W per kg hovers |
| Rowing shell | Canyon creek and river, mangrove estuary, lagoon, Arctic fjord, Antarctic shelf, headlands | The usual rowing-machine pace law, power = 2.8 x speed cubed |
| Sea kayak | Same as the shell | Slower hull, double paddle |

## Run it

Bluetooth needs Chrome or Edge, and a page served from `localhost` or `https`. Opening the file directly will not pair.

```
cd game
python3 -m http.server 8000
```

Then open http://localhost:8000. Without a machine, use the up and down arrows for power, left and right to steer, space to brake or hover, F for free steering, C for the camera and Esc to finish.

## Machines

- **Trainers** that use the Bluetooth Fitness Machine Service, such as the KICKR CORE. Hills and climbs change the resistance; workouts hold a target power.
- **Rowers** that use the same service.
- **Power meters** and **heart-rate straps**.

Close other training apps first, because they may hold the connection.

Tested so far with simulated Bluetooth messages only, not with a real trainer or rower.

## Tests

`node test/run.js`, `node test/courses.js`, `node test/pairing.js`

## Files

`js/physics.js` movement and workouts, `js/devices.js` Bluetooth, `js/world.js` courses, `js/scene.js` scenery, `js/craft.js` models, `js/main.js` the session. three.js r128 is included under its MIT licence.
