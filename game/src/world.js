// The star system, built from a seed: the background stars and the
// asteroid belt. The planets and the base are fixed in config.js, so the
// map reads the same every run; the seed only varies the dressing, and the
// same seed builds the same system twice.

// Builds the world for a seed: stars scattered over the map, and the belt
// as a ring of rocks around the sun with seeded angles and sizes.
function buildWorld(seed) {
  var rand = makeRandom(seed);
  var stars = [];
  for (var i = 0; i < STARS; i++) {
    stars.push({
      x: randomRange(rand, MAP.x + 6, MAP.x + MAP.width - 6),
      y: randomRange(rand, MAP.y + 6, MAP.y + MAP.height - 6),
      r: randomRange(rand, 0.6, 2.1),
      twinkle: randomRange(rand, 0, Math.PI * 2),
      warm: rand() < 0.25,
    });
  }
  var asteroids = [];
  for (var j = 0; j < BELT.count; j++) {
    var angle = (j / BELT.count) * Math.PI * 2 + randomRange(rand, -0.09, 0.09);
    var orbit = BELT.orbit + randomRange(rand, -16, 16);
    asteroids.push({
      x: SUN.x + Math.cos(angle) * orbit,
      y: SUN.y + Math.sin(angle) * orbit,
      radius: randomRange(rand, BELT.minRadius, BELT.maxRadius),
      spin: randomRange(rand, 0, Math.PI * 2),
      gone: false,
    });
  }
  return { stars: stars, asteroids: asteroids };
}
