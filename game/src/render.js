// A frame: the top bar (title and resources), the star map, the ship's
// log, and the ending banner. The resource figures and the log are big and
// high-contrast, so they read even when the screenshot is shrunk.

// Formats the mission clock as T+MM:SS.
function formatTime(seconds) {
  var total = Math.floor(seconds);
  var mm = Math.floor(total / 60);
  var ss = total % 60;
  return 'T+' + (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
}

// A resource bar: a label, a bar, and a big number.
function drawBar(ctx, x, y, width, label, value, max, good, low) {
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 13px ' + UI_FONT;
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 13);
  var barX = x + 52, barW = width - 52 - 58;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(barX, y, barW, 14);
  var frac = Math.max(0, Math.min(1, value / max));
  ctx.fillStyle = frac < 0.25 ? low : good;
  ctx.fillRect(barX, y, barW * frac, 14);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 16px ' + UI_FONT;
  ctx.textAlign = 'right';
  ctx.fillText(Math.round(value) + '', x + width, y + 14);
}

// The top bar: the mission name on the left, the resources on the right.
function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(TOPBAR.x, TOPBAR.y, TOPBAR.width, TOPBAR.height);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, TOPBAR.height - 0.5);
  ctx.lineTo(TOPBAR.width, TOPBAR.height - 0.5);
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 18px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText('STARLIGHT CARTOGRAPHER', 20, 29);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + UI_FONT;
  ctx.fillText('survey ship SS Wayfinder', 318, 29);

  drawBar(ctx, 560, 16, 170, 'FUEL', state.ship.fuel, SHIP.fuelMax, PALETTE.fuel, PALETTE.fuelLow);
  drawBar(ctx, 750, 16, 170, 'HULL', state.ship.hull, SHIP.hullMax, PALETTE.hull, PALETTE.hullLow);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 13px ' + UI_FONT;
  ctx.textAlign = 'left';
  ctx.fillText('TIME', 940, 29);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 16px ' + UI_FONT;
  ctx.fillText(formatTime(state.time), 985, 30);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 13px ' + UI_FONT;
  ctx.fillText('CHARTED', 1075, 29);
  ctx.fillStyle = state.chartedCount === PLANETS.length ? PALETTE.charted : PALETTE.text;
  ctx.font = 'bold 16px ' + UI_FONT;
  ctx.fillText(state.chartedCount + '/3', 1145, 30);
}

// The ship's log: the header, the last lines, and the objective.
function drawLog(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(LOG.x, LOG.y, LOG.width, LOG.height);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.strokeRect(LOG.x + 0.5, LOG.y + 0.5, LOG.width - 1, LOG.height - 1);

  ctx.fillStyle = PALETTE.logTitle;
  ctx.font = 'bold 15px ' + UI_FONT;
  ctx.textAlign = 'left';
  ctx.fillText("SHIP'S LOG", LOG.x + 18, LOG.y + 26);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + UI_FONT;
  ctx.textAlign = 'right';
  ctx.fillText(objectiveLine(state), LOG.x + LOG.width - 18, LOG.y + 26);

  ctx.textAlign = 'left';
  ctx.font = '16px ' + FONT;
  var lines = state.log.slice(-3);
  for (var i = 0; i < lines.length; i++) {
    ctx.fillStyle = i === lines.length - 1 ? PALETTE.text : PALETTE.muted;
    ctx.fillText('› ' + lines[i], LOG.x + 18, LOG.y + 58 + i * 28);
  }

  // The cargo: what the survey has brought home so far.
  var cargo = 'CARGO — water ice ' + state.found['water ice'] + 'u · helium-3 ' + state.found['helium-3'] + 'u · cryo crystals ' + state.found['cryo crystals'] + 'u';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + UI_FONT;
  ctx.fillText(cargo, LOG.x + 18, LOG.y + LOG.height - 14);
}

// The ending banner, over the map, when the mission ends.
function drawBanner(ctx, state) {
  var title, sub;
  if (state.complete) {
    title = 'MISSION COMPLETE';
    sub = 'All three worlds charted — the Wayfinder is home.';
  } else if (state.hullLost) {
    title = 'HULL BREACH';
    sub = 'The Wayfinder is lost. Press R to fly again.';
  } else if (state.stranded) {
    title = 'STRANDED';
    sub = 'Out of fuel, adrift. Press R to fly again.';
  } else {
    return;
  }
  ctx.fillStyle = 'rgba(4, 8, 20, 0.72)';
  ctx.fillRect(MAP.x, MAP.y + 150, MAP.width, 150);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.strokeRect(MAP.x + 0.5, MAP.y + 150.5, MAP.width - 1, 149);
  ctx.fillStyle = state.complete ? PALETTE.charted : PALETTE.hullLow;
  ctx.font = 'bold 44px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(title, FIELD.width / 2, MAP.y + 210);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px ' + FONT;
  ctx.fillText(sub, FIELD.width / 2, MAP.y + 252);
  if (state.complete) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '15px ' + UI_FONT;
    ctx.fillText('water ice 12u · helium-3 9u · cryo crystals 7u · ' + formatTime(state.time), FIELD.width / 2, MAP.y + 282);
  }
}

// One whole frame: top bar, map, log, banner.
function drawFrame(ctx, state, world, marker) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.spaceTop;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  drawSpace(ctx, world, state.time);
  drawOrbits(ctx);
  drawSun(ctx, state.time);
  for (var i = 0; i < PLANETS.length; i++) {
    drawPlanet(ctx, PLANETS[i], state.charted[i], state.time);
  }
  drawBase(ctx, state.time);
  for (var a = 0; a < world.asteroids.length; a++) {
    if (!world.asteroids[a].gone) drawAsteroid(ctx, world.asteroids[a]);
  }
  for (var p = 0; p < state.pods.length; p++) {
    if (!state.pods[p].taken) drawPod(ctx, state.pods[p], state.time);
  }
  if (state.scanTarget >= 0) {
    drawScan(ctx, PLANETS[state.scanTarget], state.scanProgress, state.time);
  }
  drawNavMarker(ctx, state.ship, marker);
  drawShip(ctx, state.ship, state.time);

  drawTopBar(ctx, state);
  drawLog(ctx, state);
  drawBanner(ctx, state);
  // The banner dims the map behind it; re-draw the planet labels on top
  // so the charted tags, names and resources read at full brightness on
  // the ending shot. Only when a banner is showing, so other frames are
  // byte-identical.
  if (state.complete || state.hullLost || state.stranded) {
    for (var i = 0; i < PLANETS.length; i++) {
      drawPlanetLabel(ctx, PLANETS[i], state.charted[i]);
    }
  }
}
