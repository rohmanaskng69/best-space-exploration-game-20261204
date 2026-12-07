// Boot and the render loop. Reads ?shot and ?seed from the URL: a shot name
// stages that moment of the mission, paints twice and sets window.__shotReady
// for the screenshot tool. Without a shot, the game runs live for a player.

// Fits the 1280x720 field into the window, keeping the aspect.
function fitCanvas(canvas) {
  var scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = Math.floor(FIELD.width * scale) + 'px';
  canvas.style.height = Math.floor(FIELD.height * scale) + 'px';
}

function main() {
  var canvas = document.getElementById('game');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  var params = new URLSearchParams(window.location.search);
  var seed = parseInt(params.get('seed') || '1', 10);
  if (!Number.isFinite(seed)) seed = 1;
  var shotName = params.get('shot') || '';

  var world = buildWorld(seed);
  var state = freshState();
  var input = attachInput(canvas, state, function () {
    if (!shotName) drawFrame(ctx, state, world, input.marker);
  });

  fitCanvas(canvas);
  window.addEventListener('resize', function () { fitCanvas(canvas); });

  if (shotName) {
    // A staged screenshot: freeze the moment, paint twice, signal ready.
    // stageShot sets the mission clock (0.6 at launch, later for the rest).
    state.time = 0.6;
    var marker = stageShot(state, shotName);
    drawFrame(ctx, state, world, marker);
    drawFrame(ctx, state, world, marker);
    window.__shotReady = true;
    return;
  }

  // Live play: a fixed-step loop, so the physics never depends on the frame.
  var last = performance.now();
  var acc = 0;
  var STEP = 1 / 60;
  function tick(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (input.restart && state.over) {
      state = freshState();
      input.marker = null;
      input.restart = false;
    }
    acc += dt;
    while (acc >= STEP) {
      stepState(state, world, thrustFromKeys(input), STEP);
      acc -= STEP;
    }
    drawFrame(ctx, state, world, input.marker);
    requestAnimationFrame(tick);
  }
  drawFrame(ctx, state, world, input.marker);
  requestAnimationFrame(tick);
}

main();
