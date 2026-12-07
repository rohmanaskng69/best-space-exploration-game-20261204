// Screenshot staging: each shot name is a moment in the mission, reached
// through the game's own rules (chartPlanet for a charted world, the ship
// placed where a pilot would have flown it). The scene is then painted
// twice and window.__shotReady is set, so a screenshot tool knows the
// frame is settled. stageShot returns the nav marker to draw for the shot.

// The moments the screenshots show, in mission order.
var SHOTS = {
  start: 'The system at launch: the Wayfinder at Meridian, three worlds to chart.',
  scan: 'Scanning Verdant — the ring filling, the log answering.',
  field: 'Through the belt: two worlds charted, the hull scarred, Frost ahead.',
  home: 'Mission complete — all three worlds charted, the Wayfinder home.',
};

// Puts the ship at a place and heading, as if it had flown there.
function placeShip(state, x, y, angle, thrusting) {
  state.ship.x = x;
  state.ship.y = y;
  state.ship.vx = 0;
  state.ship.vy = 0;
  state.ship.angle = angle;
  state.ship.thrusting = !!thrusting;
}

// Brings a fresh state to the named moment. Returns the nav marker to draw
// (or null). Unknown names leave the start.
function stageShot(state, name) {
  if (name === 'scan') {
    // Beside Verdant, the scan ring filling, tanks still near full.
    state.time = 42;
    state.ship.fuel = 88;
    placeShip(state, 560, 235, Math.atan2(249 - 235, 499 - 560), true);
    state.scanTarget = 0;
    state.scanProgress = 0.62;
    logLine(state, 'Scanning Verdant — hold steady…');
    return { x: 499, y: 249 };
  }
  if (name === 'field') {
    // Two worlds charted, a rock taken on the hull, deep in the belt.
    chartPlanet(state, 0);
    chartPlanet(state, 1);
    state.time = 185;
    state.ship.fuel = 54;
    state.ship.hull = 82;
    placeShip(state, 838, 102, Math.atan2(460 - 102, 363 - 838), true);
    state.pods[1].taken = true;
    logLine(state, LINES.hit);
    return { x: 363, y: 460 };
  }
  if (name === 'home') {
    // All three worlds charted, back at Meridian, mission complete.
    chartPlanet(state, 0);
    chartPlanet(state, 1);
    chartPlanet(state, 2);
    state.time = 320;
    state.ship.fuel = 31;
    state.ship.hull = 74;
    placeShip(state, 118, 452, -0.5, false);
    state.pods[1].taken = true;
    state.complete = true;
    state.over = true;
    logLine(state, LINES.complete);
    return null;
  }
  // start: the launch, as freshState leaves it.
  return null;
}

// The shot names, in the order they appear in shots.json.
function shotNames() {
  return ['start', 'scan', 'field', 'home'];
}
