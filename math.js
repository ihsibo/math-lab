// The three finite models. Each function is independent of the display.
"use strict";
const Models = (() => {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const binom10 = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1];

  // Integrate Lagrange basis polynomials against the first four binomial
  // moments, using integer forward differences. Probabilities use t / 100.
  // For n=10, k=4 and this grid all integer operations fit exactly in 53 bits.
  function bits(t) {
    if (!Number.isInteger(t) || t < 1 || t > 99) throw RangeError("Choose 1–99 percent");
    const moments = binom10.slice(0, 5).map((c, r) => c * t ** r * 100 ** (4 - r));
    const p = t / 100;
    const independent = binom10.map((c, x) => c * p ** x * (1 - p) ** (10 - x));
    for (let a = 0; a <= 6; a++) {
      for (let b = a + 2; b <= 8; b++) {
        const nodes = [a, a + 1, b, b + 1, 10];
        const law = Array.from({length: 11}, () => [0, 1]);
        let feasible = true;
        for (const i of nodes) {
          const poly = x => nodes.reduce((v, j) => j === i ? v : v * (x - j), 1);
          let values = [0, 1, 2, 3, 4].map(poly);
          let num = 0;
          for (const m of moments) {
            num += m * values[0];
            values = values.slice(1).map((v, j) => v - values[j]);
          }
          const den = poly(i) * 100 ** 4;
          if (num && Math.sign(num) !== Math.sign(den)) {
            feasible = false;
            break;
          }
          const divisor = gcd(num, den);
          law[i] = [Math.abs(num) / divisor, Math.abs(den) / divisor];
        }
        // The basis polynomial at 10 is nonnegative on the integer grid
        // (its other roots are adjacent pairs), so feasibility attains the bound.
        if (feasible) return {law, optimal: law.map(([n,d]) => n/d), independent};
      }
    }
    throw Error("No feasible distribution");
  }

  const primes = [3, 5, 7];
  const targets = [[1, 16], [36, 1], [85, 1]];
  const radii = [1, 2, 5, 10, 13, 17, 25, 26, 29, 34];
  const hits = ([a, b], [x, y]) => primes.filter(p => (a * x + b * y) % p === 0);
  const encode = {
    flag: n => Number(n > 0),
    parity: n => n % 2,
    count: n => n
  };

  // Each prime q admits q + 1 distinct lines. Combine one per prime
  // by the Chinese remainder theorem to get 4 × 6 × 8 divisibility rules.
  const combine = ([s, t, u]) => (70 * s + 21 * t + 15 * u) % 105;
  const rules = Array.from({length: 192}, (_, i) => {
    const lines = [Math.floor(i / 48), Math.floor(i / 8) % 6, i % 8];
    const a = lines.map((d, r) => Number(d !== primes[r]));
    const b = lines.map((d, r) => d === primes[r] ? 1 : (primes[r] - d) % primes[r]);
    return [combine(a), combine(b)];
  });

  function parity(targetIndex, level) {
    const target = targets[targetIndex];
    const R = radii[level];
    const limit = Math.floor(Math.sqrt(R));
    const points = [];
    for (let y = 0; y <= limit; y++) {
      for (let x = -limit; x <= limit; x++) {
        if ((y || x > 0) && x*x + y*y <= R && gcd(x,y) === 1) points.push([x, y]);
      }
    }
    const readings = rule => points.map(point => hits(rule, point).length);
    const actual = readings(target);
    const all = rules.map(readings);
    const matches = {};
    for (const [mode, code] of Object.entries(encode)) {
      matches[mode] = rules.filter((_, i) => all[i].every((n, j) => code(n) === code(actual[j])));
    }
    return {target, R, points, actual, matches};
  }

  const factors = [2,3,4,5,6,7,8,9];
  function products(rows, cols) {
    const freq = new Map();
    for (const x of rows) for (const y of cols) {
      freq.set(x*y, (freq.get(x*y) || 0) + 1);
    }
    return freq;
  }

  function subsets(size, start = 0, selected = []) {
    if (selected.length === size) return [selected];
    const sets = [];
    for (let i = start; i <= factors.length - size + selected.length; i++) {
      sets.push(...subsets(size, i + 1, [...selected, factors[i]]));
    }
    return sets;
  }

  const cache = new Map();
  function bestProducts(height, width) {
    const key = height + "x" + width;
    if (!cache.has(key)) {
      const rowSets = subsets(height);
      const columnSets = subsets(width);
      let best = {score: 0, ways: 0, total: rowSets.length * columnSets.length};
      for (const rows of rowSets) for (const cols of columnSets) {
        const score = products(rows, cols).size;
        if (score > best.score) best = {...best, rows, cols, score, ways: 1};
        else if (score === best.score) best.ways++;
      }
      cache.set(key, best);
    }
    return cache.get(key);
  }

  return {bits, targets, radii, hits, encode, rules, parity, factors, products, bestProducts};
})();
