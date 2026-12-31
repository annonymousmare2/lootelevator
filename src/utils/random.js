/**
 * Deterministic seeded PRNG (Mulberry32) so active runs can persist RNG state
 * and never reroll outcomes after a browser refresh.
 */

export function createSeed(input) {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return (input >>> 0) || 0x9e3779b9;
  }
  const str = String(input ?? `${Date.now()}-${Math.random()}`);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) || 0x9e3779b9;
}

export class SeededRandom {
  constructor(seed) {
    this.state = createSeed(seed);
  }

  next() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min, max) {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }

  float(min, max) {
    return min + this.next() * (max - min);
  }

  chance(probability) {
    return this.next() < Math.max(0, Math.min(1, probability));
  }

  pick(list) {
    if (!Array.isArray(list) || list.length === 0) return undefined;
    return list[Math.floor(this.next() * list.length)];
  }

  weightedPick(entries) {
    if (!Array.isArray(entries) || entries.length === 0) return undefined;
    let total = 0;
    for (const entry of entries) {
      const w = Number(entry.weight);
      if (w > 0) total += w;
    }
    if (total <= 0) return entries[0].value;
    let roll = this.next() * total;
    for (const entry of entries) {
      const w = Number(entry.weight);
      if (w <= 0) continue;
      roll -= w;
      if (roll <= 0) return entry.value;
    }
    return entries[entries.length - 1].value;
  }

  getState() {
    return this.state >>> 0;
  }

  static fromState(state) {
    const rng = new SeededRandom(1);
    rng.state = (Number(state) >>> 0) || 1;
    return rng;
  }
}

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  const timePart = Date.now().toString(36);
  const randPart = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${timePart}_${randPart}`;
}
