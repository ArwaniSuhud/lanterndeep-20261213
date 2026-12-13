// enemies.js — the creatures that guard the drowned light.
// Each has a readable intent pattern: the icon above its head always tells
// the truth about what it will do when you end your turn.

const E = (id, name, hp, pattern, flavor) => ({ id, name, hp, pattern, flavor });

export const ENEMIES = {
  crab: E('crab', 'Rustback Crab', 30, [
    { kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 6 },
    { kind: 'block', block: 9 }, { kind: 'attack', dmg: 10 },
  ], 'Its shell is a shipwreck it refuses to leave.'),
  eel: E('eel', 'Lantern Eel', 25, [
    { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'buff', str: 2 },
    { kind: 'attack', dmg: 6, hits: 2 }, { kind: 'attack', dmg: 12 },
  ], 'It swallowed a lamp. It has opinions about yours.'),
  brute: E('brute', 'Barnacle Brute', 46, [
    { kind: 'attack', dmg: 11 }, { kind: 'block', block: 12 },
    { kind: 'attack', dmg: 13 }, { kind: 'attack', dmg: 8 },
  ], 'A reef that learned to walk, slowly, at you.'),
  jelly: E('jelly', 'Drowned Choirist', 26, [
    { kind: 'debuff', weak: 1, label: 'Dims you' }, { kind: 'attack', dmg: 8 },
    { kind: 'poison', poison: 3 }, { kind: 'attack', dmg: 10 },
  ], 'It sings the hymn of the last watch, off-key.'),
  squid: E('squid', 'Gear Squid', 35, [
    { kind: 'attack', dmg: 4, hits: 3 }, { kind: 'block', block: 8 },
    { kind: 'attack', dmg: 13 }, { kind: 'buff', str: 2 },
  ], 'Eight arms, all of them winding something.'),
  wraith: E('wraith', 'Kelp Wraith', 32, [
    { kind: 'poison', poison: 4 }, { kind: 'attack', dmg: 9 },
    { kind: 'debuff', vuln: 1, label: 'Cracks you' }, { kind: 'attack', dmg: 12 },
  ], 'The kelp remembers being a garden. It is angry now.'),
  urchin: E('urchin', 'Mine Urchin', 28, [
    { kind: 'buff', thorns: 3, label: 'Raises spines' }, { kind: 'attack', dmg: 8 },
    { kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 14 },
  ], 'Do not hug. Do not even think about hugging.'),
  husk: E('husk', 'The Captain’s Husk', 40, [
    { kind: 'attack', dmg: 11 }, { kind: 'debuff', weak: 1, label: 'Dims you' },
    { kind: 'attack', dmg: 7, hits: 2 }, { kind: 'block', block: 10 },
  ], 'Still giving orders. Nobody is left to obey.'),
  boiler: E('boiler', 'Boilerback', 68, [
    { kind: 'attack', dmg: 14 }, { kind: 'buff', str: 3 },
    { kind: 'attack', dmg: 9, hits: 2 }, { kind: 'block', block: 14 },
    { kind: 'attack', dmg: 18 },
  ], 'A furnace that grew legs and a grudge.'),
  mother: E('mother', 'Mother of Nets', 64, [
    { kind: 'poison', poison: 5 }, { kind: 'attack', dmg: 12 },
    { kind: 'debuff', vuln: 2, label: 'Cracks you' }, { kind: 'attack', dmg: 8, hits: 2 },
    { kind: 'buff', str: 2 },
  ], 'Every lost net in the sea reports to her.'),
  bellkeeper: E('bellkeeper', 'The Drowned Bellkeeper', 145, [
    { kind: 'attack', dmg: 13 }, { kind: 'debuff', vuln: 1, label: 'Tolls: Cracked' },
    { kind: 'attack', dmg: 8, hits: 2 }, { kind: 'block', block: 16 },
    { kind: 'poison', poison: 4 }, { kind: 'attack', dmg: 19 },
    { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 11, hits: 2 },
  ], 'He rang the bell as the light went out. He is still ringing.'),
};

/** Which packs guard which depths. Floor scales their HP and damage. */
export function encounterFor(floor, kind, rng) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['bellkeeper'];
  if (kind === 'elite') return [pick(['boiler', 'mother'])];
  if (floor <= 2) return [pick(['crab', 'eel', 'jelly'])];
  if (floor <= 4) return pick([['crab', 'eel'], ['urchin'], ['jelly', 'crab'], ['squid']]);
  if (floor <= 6) return pick([['brute'], ['wraith', 'eel'], ['squid', 'jelly'], ['husk']]);
  return pick([['brute', 'jelly'], ['husk', 'urchin'], ['wraith', 'squid'], ['brute', 'eel']]);
}

/** Spawn a combat-ready enemy with depth scaling. */
export function spawnEnemy(id, floor, rng) {
  const base = ENEMIES[id];
  const scale = id === 'bellkeeper' ? 1.0 : 1 + Math.max(0, floor - 1) * 0.04;
  const hp = Math.round(base.hp * scale * (0.92 + rng() * 0.16));
  return {
    uid: Math.random().toString(36).slice(2, 9),
    id, name: base.name, flavor: base.flavor,
    hp, maxHp: hp, block: 0,
    status: { poison: 0, vuln: 0, weak: 0, str: 0, thorns: 0 },
    pattern: base.pattern,
    step: Math.floor(rng() * base.pattern.length),
    intent: null,
  };
}

export function nextIntent(enemy) {
  enemy.intent = enemy.pattern[enemy.step % enemy.pattern.length];
  enemy.step += 1;
  return enemy.intent;
}

/** Human-readable intent, exactly what the icon promises. */
export function intentText(enemy) {
  const it = enemy.intent;
  if (!it) return { icon: 'star', big: '', label: 'Stirs' };
  const str = enemy.status.str;
  switch (it.kind) {
    case 'attack': {
      const per = Math.max(0, it.dmg + str);
      return { icon: 'sword', big: it.hits > 1 ? `${per}×${it.hits}` : `${per}`, label: 'Attack' };
    }
    case 'block': return { icon: 'shield', big: `${it.block}`, label: 'Block' };
    case 'buff': return { icon: 'strength', big: it.str ? `+${it.str}` : `${it.thorns || ''}`, label: it.label || 'Grows stronger' };
    case 'poison': return { icon: 'drop', big: `${it.poison}`, label: 'Rot' };
    case 'debuff': return { icon: 'dim', big: '', label: it.label || 'Hexes you' };
    default: return { icon: 'star', big: '', label: 'Stirs' };
  }
}
