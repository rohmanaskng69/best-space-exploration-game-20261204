// The game's state and its rules, with no drawing and no browser in it.
// A fresh state is the ship at Meridian Station, full tanks, an empty log
// bar the briefing. step() advances one fixed step and returns what happened
// as bit flags, so the caller can react without the state knowing about
// screens or sound.

var EVENT_CHARTED = 1;
var EVENT_HIT = 2;
var EVENT_POD = 4;
var EVENT_COMPLETE = 8;
var EVENT_STRANDED = 16;
var EVENT_HULL = 32;

// A fresh mission: the ship at base, tanks full, nothing charted yet.
function freshState() {
  return {
    time: 0,
    ship: {
      x: SHIP.startX, y: SHIP.startY, vx: 0, vy: 0,
      angle: -0.5, fuel: SHIP.fuelMax, hull: SHIP.hullMax,
      thrusting: false, invulnerable: 0,
    },
    charted: [false, false, false],
    scanTarget: -1,
    scanProgress: 0,
    pods: PODS.map(function (p) { return { x: p.x, y: p.y, radius: p.radius, taken: false }; }),
    log: [LINES.briefing],
    complete: false,
    stranded: false,
    hullLost: false,
    over: false,
    chartedCount: 0,
    found: { 'water ice': 0, 'helium-3': 0, 'cryo crystals': 0 },
  };
}

// Distance between two points.
function dist(ax, ay, bx, by) {
  var dx = ax - bx, dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

// Charts a world by index, through the game's own rules: the log records
// the find, the resource count grows, and the charted count rises.
function chartPlanet(state, index) {
  if (state.charted[index]) return false;
  state.charted[index] = true;
  state.chartedCount += 1;
  var planet = PLANETS[index];
  state.found[planet.resource] += planet.units;
  var line = index === 0 ? LINES.verdant : index === 1 ? LINES.ember : LINES.frost;
  state.log.push(line);
  if (state.log.length > 4) state.log.shift();
  return true;
}

// Adds a line to the ship's log, keeping the last four.
function logLine(state, line) {
  state.log.push(line);
  if (state.log.length > 4) state.log.shift();
}

// Advances the mission one fixed step (dt seconds). `thrust` is {x, y}, a
// unit-ish direction, or null. Returns a bitmask of what happened.
function stepState(state, world, thrust, dt) {
  if (state.over) return 0;
  var events = 0;
  var ship = state.ship;
  state.time += dt;

  // Thrust: burns fuel, pushes the ship, and turns it toward the push.
  ship.thrusting = false;
  if (thrust && ship.fuel > 0) {
    var mag = Math.sqrt(thrust.x * thrust.x + thrust.y * thrust.y);
    if (mag > 0.01) {
      var nx = thrust.x / mag, ny = thrust.y / mag;
      ship.vx += nx * SHIP.thrust * dt;
      ship.vy += ny * SHIP.thrust * dt;
      ship.angle = Math.atan2(ny, nx);
      ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
      ship.thrusting = true;
    }
  }

  // Drift: a little drag, and a soft cap on speed.
  var drag = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  var speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = ship.vx / speed * SHIP.maxSpeed;
    ship.vy = ship.vy / speed * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // The map's edge is a wall: bounce softly, so the ship never leaves it.
  var m = MAP;
  if (ship.x < m.x + 14) { ship.x = m.x + 14; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > m.x + m.width - 14) { ship.x = m.x + m.width - 14; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < m.y + 14) { ship.y = m.y + 14; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > m.y + m.height - 14) { ship.y = m.y + m.height - 14; ship.vy = -Math.abs(ship.vy) * 0.4; }

  if (ship.invulnerable > 0) ship.invulnerable -= dt;

  // Scanning: hold near a world and the scan ring fills; leave and it fades.
  var nearest = -1, nearestDist = Infinity;
  for (var i = 0; i < PLANETS.length; i++) {
    if (state.charted[i]) continue;
    var d = dist(ship.x, ship.y, PLANETS[i].x, PLANETS[i].y) - PLANETS[i].radius;
    if (d < nearestDist) { nearestDist = d; nearest = i; }
  }
  if (nearest >= 0 && nearestDist <= SHIP.scanRange) {
    if (state.scanTarget !== nearest) {
      logLine(state, 'Scanning ' + PLANETS[nearest].name + ' — hold steady…');
    }
    state.scanTarget = nearest;
    state.scanProgress += dt / SHIP.scanTime;
    if (state.scanProgress >= 1) {
      state.scanProgress = 0;
      state.scanTarget = -1;
      if (chartPlanet(state, nearest)) events |= EVENT_CHARTED;
    }
  } else {
    state.scanTarget = -1;
    state.scanProgress = Math.max(0, state.scanProgress - dt / SHIP.scanTime);
  }

  // Asteroids: a hit costs hull, shatters the rock, and shoves the ship.
  for (var a = 0; a < world.asteroids.length; a++) {
    var rock = world.asteroids[a];
    if (rock.gone) continue;
    var d2 = dist(ship.x, ship.y, rock.x, rock.y);
    if (d2 < rock.radius + SHIP.radius) {
      if (ship.invulnerable <= 0) {
        ship.hull = Math.max(0, ship.hull - SHIP.hitDamage);
        ship.invulnerable = SHIP.hitCooldown;
        var push = 140 / Math.max(1, d2);
        ship.vx += (ship.x - rock.x) * push;
        ship.vy += (ship.y - rock.y) * push;
        logLine(state, LINES.hit);
        events |= EVENT_HIT;
      }
      rock.gone = true;
    }
  }

  // Fuel pods: drift into one and the tanks fill.
  for (var p = 0; p < state.pods.length; p++) {
    var pod = state.pods[p];
    if (pod.taken) continue;
    if (dist(ship.x, ship.y, pod.x, pod.y) < pod.radius + SHIP.radius) {
      pod.taken = true;
      ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + SHIP.fuelPod);
      logLine(state, LINES.pod);
      events |= EVENT_POD;
    }
  }

  // Meridian Station: dock and the tanks refill; come home charted and the
  // mission is complete.
  var baseDist = dist(ship.x, ship.y, BASE.x, BASE.y);
  if (baseDist < SHIP.baseRadius) {
    if (ship.fuel < SHIP.fuelMax) {
      ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + SHIP.baseRefuel * dt);
    }
    if (state.chartedCount === PLANETS.length && !state.complete) {
      state.complete = true;
      state.over = true;
      logLine(state, LINES.complete);
      events |= EVENT_COMPLETE;
    }
  }

  // Hull gone: the Wayfinder is lost.
  if (ship.hull <= 0 && !state.over) {
    state.hullLost = true;
    state.over = true;
    logLine(state, LINES.hull);
    events |= EVENT_HULL;
  }

  // Fuel gone and barely moving, far from base: adrift, no way home.
  if (!state.over && ship.fuel <= 0 && speed < 10 && baseDist > SHIP.baseRadius) {
    state.stranded = true;
    state.over = true;
    logLine(state, LINES.stranded);
    events |= EVENT_STRANDED;
  }

  return events;
}

// The mission's objective line, for the top bar.
function objectiveLine(state) {
  if (state.complete) return 'Mission complete — all three worlds charted';
  if (state.hullLost) return 'Hull breach — the Wayfinder is lost';
  if (state.stranded) return 'Stranded — out of fuel, adrift';
  return 'Chart the three worlds, then return to Meridian  (' + state.chartedCount + '/3)';
}
