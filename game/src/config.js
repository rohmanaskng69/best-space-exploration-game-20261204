// Every tuning number, colour and layout rect in one place.
// The map is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size. Classic script: this
// file is loaded first and its top-level names are shared by the files after it.

// The playfield the whole game is drawn in.
var FIELD = { width: 1280, height: 720 };

// The top bar (mission title + resources) and the log panel sit outside the
// map, so they stay readable when the screenshot is shrunk.
var TOPBAR = { x: 0, y: 0, width: 1280, height: 46 };
var MAP = { x: 0, y: 46, width: 1280, height: 506 };
var LOG = { x: 48, y: 566, width: 1184, height: 146 };

// The star system, in field coordinates. The sun is the anchor; the three
// worlds orbit it, and the asteroid belt rings it between Ember and Frost.
var SUN = { x: 640, y: 300, radius: 46 };
var BASE = { x: 95, y: 470, radius: 26, name: 'Meridian Station' };

// The three worlds to chart. Each carries one resource the log records.
var PLANETS = [
  {
    id: 'verdant', name: 'Verdant', resource: 'water ice', units: 12,
    x: 499, y: 249, radius: 34, orbit: 150,
    body: '#3fae6a', dark: '#1f6b3e', light: '#8fe0a8', atmo: 'rgba(110, 220, 150, 0.45)',
    blurb: 'a green water world, cloud bands over deep oceans',
  },
  {
    id: 'ember', name: 'Ember', resource: 'helium-3', units: 9,
    x: 861, y: 220, radius: 30, orbit: 235,
    body: '#c65a2e', dark: '#7a2c12', light: '#ff9a5c', atmo: 'rgba(255, 140, 70, 0.45)',
    blurb: 'a volcanic world, lava rivers under a thin orange sky',
  },
  {
    id: 'frost', name: 'Frost', resource: 'cryo crystals', units: 7,
    x: 363, y: 460, radius: 38, orbit: 320,
    body: '#7fb8d8', dark: '#3f6f92', light: '#d6ecf7', atmo: 'rgba(160, 210, 240, 0.45)',
    blurb: 'an ice world, crystal fields under pale auroras',
  },
];

// The asteroid belt: a ring around the sun. Count and jitter are seeded.
var BELT = { orbit: 280, count: 26, minRadius: 6, maxRadius: 12 };

// Fuel pods, drifting where a careful pilot can reach them.
var PODS = [
  { x: 1080, y: 430, radius: 16 },
  { x: 280, y: 130, radius: 16 },
];

// The ship's physics. Thrust burns fuel; drag keeps the drift readable;
// the scan needs the ship to hold still near a world.
var SHIP = {
  startX: 118, startY: 452, radius: 13,
  thrust: 260, drag: 0.35, maxSpeed: 260,
  fuelMax: 100, fuelBurn: 5, fuelPod: 35,
  hullMax: 100, hitDamage: 12, hitCooldown: 1.0,
  scanRange: 55, scanTime: 1.6, baseRadius: 42,
  baseRefuel: 8,
};

// Background stars (seeded, so screenshots repeat).
var STARS = 150;

// The story's log lines, in the order the player meets them.
var LINES = {
  briefing: "Meridian Control: chart all three worlds, then come home. Fuel is life — spend it like it matters.",
  verdant: 'Verdant charted — water ice, 12 units. Oceans under cloud bands.',
  ember: 'Ember charted — helium-3, 9 units. Lava rivers, thin orange sky.',
  frost: 'Frost charted — cryo crystals, 7 units. Crystal fields under auroras.',
  pod: 'Fuel pod recovered — +35 fuel. Someone left it here for a reason.',
  hit: 'Asteroid impact! Hull down. The belt does not forgive carelessness.',
  refuel: 'Docked at Meridian — tanks refilling.',
  complete: 'All three worlds charted. The Wayfinder is home. Mission complete.',
  stranded: 'Fuel empty — adrift. Press R to fly again.',
  hull: 'Hull breach — the Wayfinder is lost. Press R to fly again.',
};

// Palette: deep space, warm sun, three worlds in their own colours.
var PALETTE = {
  spaceTop: '#060a18',
  spaceMid: '#0b1230',
  spaceLow: '#101a3d',
  nebulaA: 'rgba(80, 60, 160, 0.20)',
  nebulaB: 'rgba(20, 120, 140, 0.16)',
  sun: '#ffd76a',
  sunCore: '#fff3b0',
  sunGlow: 'rgba(255, 190, 80, 0.35)',
  orbit: 'rgba(180, 200, 255, 0.22)',
  belt: '#8a7a66',
  beltDark: '#5c4f42',
  ship: '#e8ecf4',
  shipDark: '#8a94a8',
  shipAccent: '#ffb347',
  cockpit: '#7fd4ff',
  thrust: '#ff9a3c',
  thrustCore: '#fff3b0',
  pod: '#7fe0a8',
  podDark: '#2e8a58',
  base: '#c8d2e0',
  baseDark: '#6a7688',
  baseLight: '#ffd76a',
  scan: '#7fd4ff',
  charted: '#8fe0a8',
  panel: 'rgba(8, 14, 32, 0.82)',
  panelEdge: 'rgba(140, 170, 230, 0.35)',
  text: '#eef2fb',
  muted: '#a8b4cc',
  fuel: '#7fe0a8',
  fuelLow: '#ffb347',
  hull: '#7fd4ff',
  hullLow: '#ff6a5c',
  gold: '#ffd76a',
  logTitle: '#ffd76a',
};

var FONT = 'Georgia, "Times New Roman", serif';
var UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
