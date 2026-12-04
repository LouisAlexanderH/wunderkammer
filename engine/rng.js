// Seeded randomness. Every gameplay roll goes through one rng(); animations use their own.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// the map generator keeps its own small LCG so a run seed always draws the same map (as in v1.6)
export function seeded(n) { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function makeShuffle(rng) {
  return a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
}
