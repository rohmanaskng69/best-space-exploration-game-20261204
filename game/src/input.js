// Input: thrust with the arrow keys or WASD, click to drop a nav marker,
// R to fly again after the mission ends. The keyboard state is a plain
// object of pressed keys; main.js reads it each tick to build the thrust
// direction. Clicks are mapped from the page into field coordinates.

// The keys that thrust, and the direction each one pushes.
var THRUST_KEYS = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
};

// Attaches keyboard and mouse to the canvas. Returns an object with the
// pressed keys, the nav marker, and a restart flag the loop reads.
function attachInput(canvas, state, onChange) {
  var input = { keys: {}, marker: null, restart: false };

  window.addEventListener('keydown', function (event) {
    if (event.code === 'KeyR') {
      input.restart = true;
      return;
    }
    if (THRUST_KEYS[event.code]) {
      input.keys[event.code] = true;
      event.preventDefault();
      if (onChange) onChange();
    }
  });
  window.addEventListener('keyup', function (event) {
    if (THRUST_KEYS[event.code]) {
      input.keys[event.code] = false;
      if (onChange) onChange();
    }
  });

  canvas.addEventListener('click', function (event) {
    var rect = canvas.getBoundingClientRect();
    var scale = FIELD.width / rect.width;
    var x = (event.clientX - rect.left) * scale;
    var y = (event.clientY - rect.top) * scale;
    if (y > MAP.y && y < MAP.y + MAP.height) {
      input.marker = { x: x, y: y };
      if (onChange) onChange();
    }
  });

  return input;
}

// The thrust direction from the pressed keys, or null when none are held.
function thrustFromKeys(input) {
  var x = 0, y = 0;
  for (var code in input.keys) {
    if (input.keys[code] && THRUST_KEYS[code]) {
      x += THRUST_KEYS[code].x;
      y += THRUST_KEYS[code].y;
    }
  }
  if (x === 0 && y === 0) return null;
  return { x: x, y: y };
}
