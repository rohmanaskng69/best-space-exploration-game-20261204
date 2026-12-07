// A tiny seeded random-number source (mulberry32), so the stars, the belt
// and the ship's drift are the same on every run with the same seed — and
// every screenshot of the same scene comes out identical.

// Returns a function that yields a number in [0, 1) on each call.
function makeRandom(seed) {
  var state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    var t = Math.imul(state ^ (state >>> 15), state | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Picks a value in [low, high) from a random source.
function randomRange(rand, low, high) {
  return low + rand() * (high - low);
}

// Picks one item from an array, by a random source.
function randomPick(rand, items) {
  return items[Math.floor(rand() * items.length)];
}
