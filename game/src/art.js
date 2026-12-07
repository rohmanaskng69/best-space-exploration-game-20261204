// The painted star system: space, the sun, the three worlds, Meridian
// Station, the ship, the belt and the pods. Everything is drawn in code —
// no images, no network. Each function paints one thing, in map coordinates.

// The deep-space backdrop: a vertical gradient, two nebulae, and the stars.
function drawSpace(ctx, world, time) {
  var g = ctx.createLinearGradient(0, MAP.y, 0, MAP.y + MAP.height);
  g.addColorStop(0, PALETTE.spaceTop);
  g.addColorStop(0.55, PALETTE.spaceMid);
  g.addColorStop(1, PALETTE.spaceLow);
  ctx.fillStyle = g;
  ctx.fillRect(MAP.x, MAP.y, MAP.width, MAP.height);

  // Two soft nebulae, fixed in place.
  var n1 = ctx.createRadialGradient(1020, 180, 10, 1020, 180, 260);
  n1.addColorStop(0, PALETTE.nebulaA);
  n1.addColorStop(1, 'rgba(80, 60, 160, 0)');
  ctx.fillStyle = n1;
  ctx.fillRect(MAP.x, MAP.y, MAP.width, MAP.height);
  var n2 = ctx.createRadialGradient(220, 470, 10, 220, 470, 240);
  n2.addColorStop(0, PALETTE.nebulaB);
  n2.addColorStop(1, 'rgba(20, 120, 140, 0)');
  ctx.fillStyle = n2;
  ctx.fillRect(MAP.x, MAP.y, MAP.width, MAP.height);

  // The stars, twinkling slowly (a fixed time per shot keeps them still).
  for (var i = 0; i < world.stars.length; i++) {
    var s = world.stars[i];
    var tw = 0.55 + 0.45 * Math.sin(time * 0.9 + s.twinkle);
    ctx.globalAlpha = tw;
    ctx.fillStyle = s.warm ? '#ffe9b8' : '#dfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// The faint orbit rings, so the map reads as a system with routes in it.
function drawOrbits(ctx) {
  ctx.strokeStyle = PALETTE.orbit;
  ctx.lineWidth = 1;
  for (var i = 0; i < PLANETS.length; i++) {
    ctx.beginPath();
    ctx.arc(SUN.x, SUN.y, PLANETS[i].orbit, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(180, 200, 255, 0.12)';
  ctx.beginPath();
  ctx.arc(SUN.x, SUN.y, BELT.orbit, 0, Math.PI * 2);
  ctx.stroke();
}

// The sun: a warm glow, a bright core, and short flare rays.
function drawSun(ctx, time) {
  var glow = ctx.createRadialGradient(SUN.x, SUN.y, 10, SUN.x, SUN.y, 130);
  glow.addColorStop(0, PALETTE.sunGlow);
  glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(SUN.x, SUN.y, 130, 0, Math.PI * 2);
  ctx.fill();

  var core = ctx.createRadialGradient(SUN.x - 10, SUN.y - 10, 4, SUN.x, SUN.y, SUN.radius);
  core.addColorStop(0, PALETTE.sunCore);
  core.addColorStop(0.6, PALETTE.sun);
  core.addColorStop(1, '#e08a2e');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(SUN.x, SUN.y, SUN.radius, 0, Math.PI * 2);
  ctx.fill();

  // Slow flare rays.
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.5)';
  ctx.lineWidth = 2;
  for (var i = 0; i < 8; i++) {
    var a = (i / 8) * Math.PI * 2 + time * 0.05;
    var r1 = SUN.radius + 4, r2 = SUN.radius + 12 + (i % 2) * 6;
    ctx.beginPath();
    ctx.moveTo(SUN.x + Math.cos(a) * r1, SUN.y + Math.sin(a) * r1);
    ctx.lineTo(SUN.x + Math.cos(a) * r2, SUN.y + Math.sin(a) * r2);
    ctx.stroke();
  }
}

// One world: a lit sphere, an atmosphere glow, surface marks, a name, and
// a green ring with a tick once it is charted.
function drawPlanet(ctx, planet, charted, time) {
  var x = planet.x, y = planet.y, r = planet.radius;

  // Atmosphere glow.
  var atmo = ctx.createRadialGradient(x, y, r * 0.7, x, y, r + 14);
  atmo.addColorStop(0, planet.atmo);
  atmo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = atmo;
  ctx.beginPath();
  ctx.arc(x, y, r + 14, 0, Math.PI * 2);
  ctx.fill();

  // The lit sphere (light from the sun's direction).
  var lx = (SUN.x - x) / 400, ly = (SUN.y - y) / 400;
  var body = ctx.createRadialGradient(x + lx * r * 0.5, y + ly * r * 0.5, r * 0.15, x, y, r);
  body.addColorStop(0, planet.light);
  body.addColorStop(0.55, planet.body);
  body.addColorStop(1, planet.dark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Surface marks, one style per world.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  if (planet.id === 'verdant') {
    ctx.strokeStyle = 'rgba(20, 90, 45, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x - 8, y - 12, 20, 0.2, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 12, y + 10, 26, 3.4, 5.6); ctx.stroke();
    ctx.fillStyle = 'rgba(240, 250, 255, 0.75)';
    ctx.beginPath(); ctx.ellipse(x - 4, y - 18, 16, 4, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 10, y + 2, 20, 5, 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (planet.id === 'ember') {
    ctx.strokeStyle = 'rgba(255, 190, 90, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 20, y - 6); ctx.lineTo(x - 4, y + 4); ctx.lineTo(x + 8, y - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 2, y + 14); ctx.lineTo(x + 14, y + 18); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 120, 40, 0.8)';
    ctx.beginPath(); ctx.arc(x - 12, y + 8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 16, y - 14, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 18, y - 4); ctx.lineTo(x - 6, y - 16); ctx.lineTo(x + 6, y - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 2, y + 8); ctx.lineTo(x + 12, y + 16); ctx.lineTo(x + 22, y + 6); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath(); ctx.arc(x + 8, y - 20, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Name, resource and charted marks — drawn by drawPlanetLabel so the
  // ending banner can re-draw them on top of itself (see render.js).
  drawPlanetLabel(ctx, planet, charted);
}

// The planet's labels: name + resource below, and the green charted ring
// with its tick above. Split out of drawPlanet so drawFrame can re-draw
// them at full brightness over the ending banner (which dims the map).
function drawPlanetLabel(ctx, planet, charted) {
  var x = planet.x, y = planet.y, r = planet.radius;

  // Name, below the world.
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 17px ' + UI_FONT;
  ctx.textAlign = 'center';
  ctx.fillText(planet.name, x, y + r + 22);
  ctx.font = '13px ' + UI_FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(planet.resource + ' · ' + planet.units + 'u', x, y + r + 40);

  // Charted: a green ring and a tick.
  if (charted) {
    ctx.strokeStyle = PALETTE.charted;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.charted;
    ctx.font = 'bold 16px ' + UI_FONT;
    ctx.fillText('✓ CHARTED', x, y - r - 12);
  }
}

// Meridian Station: a hub, two solar wings, a docking ring, a blinking light.
function drawBase(ctx, time) {
  var x = BASE.x, y = BASE.y;
  // Docking ring.
  ctx.strokeStyle = PALETTE.baseDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, BASE.radius + 6, 0, Math.PI * 2);
  ctx.stroke();
  // Solar wings.
  ctx.fillStyle = '#2e4a6e';
  ctx.fillRect(x - 52, y - 6, 34, 12);
  ctx.fillRect(x + 18, y - 6, 34, 12);
  ctx.strokeStyle = '#7fb8d8';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 52, y - 6, 34, 12);
  ctx.strokeRect(x + 18, y - 6, 34, 12);
  // Hub.
  var hub = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, BASE.radius);
  hub.addColorStop(0, '#ffffff');
  hub.addColorStop(0.6, PALETTE.base);
  hub.addColorStop(1, PALETTE.baseDark);
  ctx.fillStyle = hub;
  ctx.beginPath();
  ctx.arc(x, y, BASE.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.baseLight;
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  // Blinking beacon.
  if (Math.sin(time * 3) > 0) {
    ctx.fillStyle = '#ff6a5c';
    ctx.beginPath();
    ctx.arc(x, y - BASE.radius - 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 15px ' + UI_FONT;
  ctx.textAlign = 'center';
  ctx.fillText('MERIDIAN STATION', x, y + BASE.radius + 24);
  ctx.font = '12px ' + UI_FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('home · refuel', x, y + BASE.radius + 41);
}

// The survey ship: a dart with a cockpit, pointing along its angle. A
// thrust flame when it burns, and a faint trail behind it.
function drawShip(ctx, ship, time) {
  var x = ship.x, y = ship.y, a = ship.angle;
  ctx.save();
  ctx.translate(x, y);
  // Thrust flame, flickering.
  if (ship.thrusting) {
    var fl = 16 + Math.sin(time * 31) * 4;
    ctx.fillStyle = PALETTE.thrust;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + Math.PI) * 10, Math.sin(a + Math.PI) * 10);
    ctx.lineTo(Math.cos(a + Math.PI) * (10 + fl) + Math.cos(a + Math.PI / 2) * 5, Math.sin(a + Math.PI) * (10 + fl) + Math.sin(a + Math.PI / 2) * 5);
    ctx.lineTo(Math.cos(a + Math.PI) * (10 + fl) - Math.cos(a + Math.PI / 2) * 5, Math.sin(a + Math.PI) * (10 + fl) - Math.sin(a + Math.PI / 2) * 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.thrustCore;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + Math.PI) * 10, Math.sin(a + Math.PI) * 10);
    ctx.lineTo(Math.cos(a + Math.PI) * (10 + fl * 0.55), Math.sin(a + Math.PI) * (10 + fl * 0.55));
    ctx.closePath();
    ctx.fill();
  }
  ctx.rotate(a);
  // Hull: a dart silhouette, drawn a little large so it reads at a glance.
  ctx.fillStyle = PALETTE.ship;
  ctx.beginPath();
  ctx.moveTo(23, 0);
  ctx.lineTo(-13, -13);
  ctx.lineTo(-8, -5);
  ctx.lineTo(-8, 5);
  ctx.lineTo(-13, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.shipDark;
  ctx.beginPath();
  ctx.moveTo(-13, -13);
  ctx.lineTo(-8, -5);
  ctx.lineTo(-8, 5);
  ctx.lineTo(-13, 13);
  ctx.closePath();
  ctx.fill();
  // Wing stripe and cockpit.
  ctx.fillStyle = PALETTE.shipAccent;
  ctx.fillRect(-2, -2, 10, 4);
  ctx.fillStyle = PALETTE.cockpit;
  ctx.beginPath();
  ctx.arc(9, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // A soft glow around the ship, so it reads against the dark.
  ctx.strokeStyle = 'rgba(232, 236, 244, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, SHIP.radius + 7, 0, Math.PI * 2);
  ctx.stroke();
}

// One asteroid: a craggy rock, its shape fixed by its spin.
function drawAsteroid(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.spin);
  ctx.fillStyle = PALETTE.belt;
  ctx.beginPath();
  for (var i = 0; i < 7; i++) {
    var a = (i / 7) * Math.PI * 2;
    var rr = rock.radius * (0.72 + 0.28 * Math.sin(i * 2.3 + rock.spin * 3));
    var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.beltDark;
  ctx.beginPath();
  ctx.arc(-rock.radius * 0.25, -rock.radius * 0.2, rock.radius * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A fuel pod: a small green canister, glowing so a pilot can spot it.
function drawPod(ctx, pod, time) {
  var pulse = 0.6 + 0.4 * Math.sin(time * 2.4);
  var glow = ctx.createRadialGradient(pod.x, pod.y, 2, pod.x, pod.y, pod.radius + 12);
  glow.addColorStop(0, 'rgba(127, 224, 168, ' + (0.45 * pulse) + ')');
  glow.addColorStop(1, 'rgba(127, 224, 168, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(pod.x, pod.y, pod.radius + 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.pod;
  ctx.beginPath();
  for (var i = 0; i < 6; i++) {
    var a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    var px = pod.x + Math.cos(a) * pod.radius, py = pod.y + Math.sin(a) * pod.radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.podDark;
  ctx.font = 'bold 13px ' + UI_FONT;
  ctx.textAlign = 'center';
  ctx.fillText('FUEL', pod.x, pod.y + 4);
}

// The scan ring: an arc around the world being scanned, filling as the
// scan answers, plus a label naming the find.
function drawScan(ctx, planet, progress, time) {
  var x = planet.x, y = planet.y, r = planet.radius + 16;
  ctx.strokeStyle = 'rgba(127, 212, 255, 0.25)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.scan;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
  ctx.stroke();
  // A ping dot travelling the ring.
  var pa = -Math.PI / 2 + progress * Math.PI * 2;
  ctx.fillStyle = PALETTE.scan;
  ctx.beginPath();
  ctx.arc(x + Math.cos(pa) * r, y + Math.sin(pa) * r, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.scan;
  ctx.font = 'bold 15px ' + UI_FONT;
  ctx.textAlign = 'center';
  ctx.fillText('SCANNING ' + planet.name.toUpperCase() + ' — ' + Math.round(progress * 100) + '%', x, y - r - 10);
}

// The nav marker the player drops with a click: a diamond and a dotted
// line from the ship, for planning a route.
function drawNavMarker(ctx, ship, marker) {
  if (!marker) return;
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.moveTo(ship.x, ship.y);
  ctx.lineTo(marker.x, marker.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = PALETTE.gold;
  ctx.save();
  ctx.translate(marker.x, marker.y);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();
}
