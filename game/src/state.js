// state.js — run state, seeded randomness and the branching map.
// A run is ten depths of rooms ending at the bell; every seed draws a
// different road down, and the same seed always draws the same one.

import { STARTER_DECK, makeCard } from './cards.js';

export function hashSeed(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** mulberry32: tiny, fast, deterministic. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FLOORS = 10;

const NODE_KINDS = {
  battle: { label: 'Battle', icon: 'sword' },
  elite: { label: 'Elite', icon: 'elite' },
  rest: { label: 'Rest', icon: 'camp' },
  shop: { label: 'Shop', icon: 'shop' },
  event: { label: 'Mystery', icon: 'event' },
  treasure: { label: 'Treasure', icon: 'chest' },
  boss: { label: 'The Bell', icon: 'boss' },
};
export { NODE_KINDS };

/**
 * Build the map: FLOORS rows, 2–4 rooms per row, each room linked to one or
 * two rooms in the row below (deeper). Row 0 is always a battle, the last
 * row is the single boss room, and elites/rest/shops are sprinkled with
 * rules that keep a run fair (no elite before depth 3, a rest before the
 * boss, at least one shop and one treasure on the way down).
 */
export function buildMap(rng) {
  const rows = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const count = floor === FLOORS - 1 ? 1 : 2 + Math.floor(rng() * 3);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: `f${floor}n${i}`, floor, slot: i, slots: count,
        kind: 'battle', next: [], done: false,
        x: 0.045 + (0.91 * floor) / (FLOORS - 1),
        y: count === 1 ? 0.5 : 0.16 + (0.68 * i) / (count - 1) + (rng() - 0.5) * 0.04,
      });
    }
    rows.push(row);
  }
  // Links: every room reaches 1–2 rooms below; every room below is reachable.
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const here = rows[floor], below = rows[floor + 1];
    for (const node of here) {
      const nearest = below
        .map((b, i) => [Math.abs(b.y - node.y), i])
        .sort((a, b) => a[0] - b[0]);
      node.next.push(below[nearest[0][1]].id);
      if (below.length > 1 && rng() < 0.55) {
        const second = below[nearest[1][1]].id;
        if (!node.next.includes(second)) node.next.push(second);
      }
    }
    for (const b of below) {
      if (!here.some((n) => n.next.includes(b.id))) {
        const nearest = here
          .map((n, i) => [Math.abs(n.y - b.y), i])
          .sort((a, c) => a[0] - c[0])[0][1];
        here[nearest].next.push(b.id);
      }
    }
  }
  // Room kinds by depth, with fairness rules.
  const weighted = (floor) => {
    const table = [['battle', 52], ['event', 15], ['shop', 10], ['rest', 12]];
    if (floor >= 2) table.push(['elite', 13]);
    if (floor >= 1) table.push(['treasure', 6]);
    let roll = rng() * table.reduce((s, [, w]) => s + w, 0);
    for (const [kind, w] of table) { roll -= w; if (roll <= 0) return kind; }
    return 'battle';
  };
  for (let floor = 1; floor < FLOORS - 1; floor++) {
    for (const node of rows[floor]) node.kind = weighted(floor);
    if (rows[floor].every((n) => n.kind === 'elite')) rows[floor][0].kind = 'battle';
  }
  rows[FLOORS - 2].forEach((n) => { if (n.kind === 'elite') n.kind = 'rest'; });
  if (!rows[FLOORS - 2].some((n) => n.kind === 'rest')) rows[FLOORS - 2][0].kind = 'rest';
  const flat = rows.slice(1, FLOORS - 1).flat();
  if (!flat.some((n) => n.kind === 'shop')) flat[Math.floor(rng() * flat.length)].kind = 'shop';
  if (!flat.some((n) => n.kind === 'treasure')) flat[Math.floor(rng() * flat.length)].kind = 'treasure';
  rows[FLOORS - 1][0].kind = 'boss';
  return rows;
}

export function newRun(seedText) {
  const seed = seedText || Math.random().toString(36).slice(2, 8).toUpperCase();
  const rng = makeRng(hashSeed(seed));
  return {
    seed, rng,
    screen: 'title',
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], tonics: ['tonic-heal'],
    map: buildMap(rng),
    atNode: null,          // node id the keeper stands on
    floor: 0,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, rooms: 0 },
    combat: null,
    message: '',
  };
}

export function nodeById(run, id) {
  for (const row of run.map) for (const n of row) if (n.id === id) return n;
  return null;
}

/** Rooms the keeper may enter next: row 0 at the start, else linked rooms. */
export function reachableNodes(run) {
  if (!run.atNode) return run.map[0];
  const here = nodeById(run, run.atNode);
  return here.next.map((id) => nodeById(run, id)).filter(Boolean);
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickDistinct(rng, pool, n) {
  return shuffle(rng, pool).slice(0, n);
}
