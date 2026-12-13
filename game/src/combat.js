// combat.js — turn-based combat engine.
// Energy, a five-card hand, readable intents, Block, and the statuses
// Pressure / Cracked / Dimmed / Rot / Thorns / Plating. Every action
// returns events so the renderer can float damage numbers and shake
// whoever just got hit. The engine itself never touches the DOM.

import { faceOf, TONICS } from './cards.js';
import { encounterFor, spawnEnemy, nextIntent } from './enemies.js';
import { hasRelic, shuffle } from './state.js';

export function startCombat(run, kind) {
  const floor = run.floor + 1;
  const enemies = encounterFor(floor, kind, run.rng).map((id) => spawnEnemy(id, floor, run.rng));
  const combat = {
    kind, enemies,
    drawPile: shuffle(run.rng, run.deck),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, turn: 0,
    block: 0,
    status: { str: 0, plating: 0, thorns: 0, rotAura: 0, energyPerTurn: 0, drawPerTurn: 0, poison: 0, vuln: 0, weak: 0 },
    log: [], over: null, firstAttackUsed: false,
  };
  if (hasRelic(run, 'brass-compass')) combat.block += 6;
  if (hasRelic(run, 'kelp-charm')) combat.status.thorns += 2;
  if (hasRelic(run, 'bell-clapper')) enemies.forEach((e) => { e.status.vuln += 1; });
  run.combat = combat;
  const events = [];
  beginHeroTurn(run, events);
  log(combat, kind === 'boss'
    ? 'The bell tolls. <b>The Drowned Bellkeeper</b> rises.'
    : `${enemies.map((e) => `<b>${e.name}</b>`).join(' and ')} ${enemies.length > 1 ? 'block' : 'blocks'} the way down.`);
  return events;
}

function log(combat, html) {
  combat.log.unshift(html);
  combat.log = combat.log.slice(0, 4);
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

function drawCards(run, n, events) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) break;
      c.drawPile = shuffle(run.rng, c.discard);
      c.discard = [];
      log(c, 'The discard pile is shuffled back into the deck.');
    }
    if (c.hand.length >= 10) break;
    c.hand.push(c.drawPile.pop());
  }
  return events;
}

function beginHeroTurn(run, events) {
  const c = run.combat;
  c.turn += 1;
  c.block = 0;
  if (c.status.plating > 0) {
    c.block += c.status.plating;
    events.push({ type: 'block', target: 'hero', amount: c.status.plating });
  }
  if (c.status.rotAura > 0) {
    for (const e of livingEnemies(c)) {
      e.status.poison += c.status.rotAura;
      events.push({ type: 'poison', target: e.uid, amount: c.status.rotAura });
    }
  }
  if (c.status.poison > 0) {
    hurtHero(run, c.status.poison, events, true);
    c.status.poison -= 1;
    if (c.over) return;
  }
  c.energy = c.maxEnergy + c.status.energyPerTurn;
  const drawN = 5 + c.status.drawPerTurn + (c.turn === 1 && hasRelic(run, 'tide-pearl') ? 1 : 0);
  drawCards(run, drawN, events);
  for (const e of livingEnemies(c)) if (!e.intent) nextIntent(e);
}

function hurtHero(run, raw, events, piercing = false) {
  const c = run.combat;
  let dmg = raw;
  if (!piercing && c.block > 0) {
    const absorbed = Math.min(c.block, dmg);
    c.block -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0) events.push({ type: 'blocked', target: 'hero', amount: absorbed });
  }
  if (dmg > 0) {
    run.hp -= dmg;
    events.push({ type: 'dmg', target: 'hero', amount: dmg });
    if (run.hp <= 0) { run.hp = 0; c.over = 'lost'; }
  }
  return dmg;
}

function hurtEnemy(run, enemy, raw, events, piercing = false) {
  let dmg = raw;
  if (!piercing && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0) events.push({ type: 'blocked', target: enemy.uid, amount: absorbed });
  }
  if (dmg > 0) {
    enemy.hp -= dmg;
    run.stats.damageDealt += dmg;
    events.push({ type: 'dmg', target: enemy.uid, amount: dmg });
    if (enemy.hp <= 0) {
      enemy.hp = 0;
      events.push({ type: 'death', target: enemy.uid, amount: 0 });
      log(run.combat, `<b>${enemy.name}</b> sinks into the dark.`);
    }
  }
  if (livingEnemies(run.combat).length === 0 && !run.combat.over) run.combat.over = 'won';
  return dmg;
}

/** One attack hit from the keeper, with Pressure / Dimmed / Cracked math. */
function heroHit(run, enemy, base, events) {
  const c = run.combat;
  let dmg = base + c.status.str;
  if (!c.firstAttackUsed && hasRelic(run, 'pressure-gauge')) dmg += 4;
  if (c.status.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  hurtEnemy(run, enemy, Math.max(0, dmg), events);
  if (enemy.hp > 0 && enemy.status.thorns > 0) hurtHero(run, enemy.status.thorns, events, true);
}

export function cardNeedsTarget(face) {
  const fx = face.fx;
  return !fx.aoe && (fx.dmg !== undefined || fx.poison !== undefined && face.type === 'attack'
    || fx.vuln !== undefined && face.type !== 'skill' || fx.weak !== undefined && face.type === 'attack'
    || fx.strDown !== undefined || (fx.vuln !== undefined && !fx.aoe && face.id === 'net-snare'));
}

export function playCard(run, uid, targetUid) {
  const c = run.combat;
  const idx = c.hand.findIndex((e) => e.uid === uid);
  if (idx < 0 || c.over) return { error: 'That card is not in your hand.' };
  const entry = c.hand[idx];
  const face = faceOf(entry);
  if (face.cost > c.energy) return { error: `Not enough Energy for ${face.name}.` };
  const targets = face.fx.aoe
    ? livingEnemies(c)
    : [livingEnemies(c).find((e) => e.uid === targetUid) || livingEnemies(c)[0]].filter(Boolean);
  const events = [];
  c.energy -= face.cost;
  c.hand.splice(idx, 1);
  run.stats.cardsPlayed += 1;
  const fx = face.fx;

  if (fx.dmg !== undefined) {
    for (const t of targets) {
      for (let h = 0; h < (fx.hits || 1) && t.hp > 0; h++) heroHit(run, t, fx.dmg, events);
    }
    c.firstAttackUsed = true;
  }
  for (const t of targets) {
    if (t.hp <= 0) continue;
    if (fx.poison) { t.status.poison += fx.poison; events.push({ type: 'poison', target: t.uid, amount: fx.poison }); }
    if (fx.vuln && (face.type !== 'skill' || fx.aoe || face.id === 'net-snare')) t.status.vuln += fx.vuln;
    if (fx.weak && (face.type === 'attack' || fx.aoe || face.id === 'net-snare')) t.status.weak += fx.weak;
    if (fx.strDown) t.status.str -= fx.strDown;
  }
  if (fx.block) { c.block += fx.block; events.push({ type: 'block', target: 'hero', amount: fx.block }); }
  if (fx.doubleBlock) {
    const gain = c.block;
    c.block += gain;
    events.push({ type: 'block', target: 'hero', amount: gain });
  }
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed;
    events.push({ type: 'heal', target: 'hero', amount: healed });
  }
  if (fx.gold) {
    run.gold += fx.gold;
    run.stats.goldEarned += fx.gold;
    events.push({ type: 'gold', target: 'hero', amount: fx.gold });
  }
  if (fx.energy) c.energy += fx.energy;
  for (const key of ['str', 'plating', 'thorns', 'rotAura', 'energyPerTurn', 'drawPerTurn']) {
    if (fx[key]) c.status[key] += fx[key];
  }
  if (fx.draw) drawCards(run, fx.draw, events);
  if (fx.exhaust || face.type === 'power') c.exhausted.push(entry);
  else c.discard.push(entry);
  log(c, `You play <b>${face.name}</b>.`);
  return { events, face };
}

export function useTonic(run, tonicId, targetUid) {
  const c = run.combat;
  const tonic = TONICS.find((t) => t.id === tonicId);
  const slot = run.tonics.indexOf(tonicId);
  if (!tonic || slot < 0 || c.over) return { error: 'No such tonic.' };
  const events = [];
  const fx = tonic.fx;
  if (fx.dmg) {
    const t = livingEnemies(c).find((e) => e.uid === targetUid) || livingEnemies(c)[0];
    if (t) hurtEnemy(run, t, fx.dmg, events, true);
  }
  if (fx.block) { c.block += fx.block; events.push({ type: 'block', target: 'hero', amount: fx.block }); }
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed;
    events.push({ type: 'heal', target: 'hero', amount: healed });
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.draw) drawCards(run, fx.draw, events);
  run.tonics.splice(slot, 1);
  log(c, `You drink the <b>${tonic.name}</b>.`);
  return { events, tonic };
}

/** End the keeper's turn: enemies act on their shown intents, in order. */
export function endTurn(run) {
  const c = run.combat;
  const events = [];
  if (c.over) return { events };
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.status.vuln > 0) c.status.vuln -= 1;
  if (c.status.weak > 0) c.status.weak -= 1;

  for (const enemy of livingEnemies(c)) {
    if (c.over) break;
    if (enemy.status.poison > 0) {
      hurtEnemy(run, enemy, enemy.status.poison, events, true);
      events.push({ type: 'poisonTick', target: enemy.uid, amount: enemy.status.poison });
      enemy.status.poison -= 1;
      if (enemy.hp <= 0) continue;
    }
    const it = enemy.intent || nextIntent(enemy);
    enemy.block = 0;
    if (it.kind === 'attack') {
      for (let h = 0; h < (it.hits || 1); h++) {
        let dmg = Math.max(0, it.dmg + enemy.status.str);
        if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (c.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
        hurtHero(run, dmg, events);
        if (c.status.thorns > 0 && enemy.hp > 0) hurtEnemy(run, enemy, c.status.thorns, events, true);
        if (c.over) break;
      }
      log(c, `<b>${enemy.name}</b> attacks.`);
    } else if (it.kind === 'block') {
      enemy.block += it.block;
      events.push({ type: 'block', target: enemy.uid, amount: it.block });
      log(c, `<b>${enemy.name}</b> braces behind ${it.block} Block.`);
    } else if (it.kind === 'buff') {
      if (it.str) enemy.status.str += it.str;
      if (it.thorns) enemy.status.thorns += it.thorns;
      log(c, `<b>${enemy.name}</b> grows stronger.`);
    } else if (it.kind === 'poison') {
      c.status.poison += it.poison;
      events.push({ type: 'poison', target: 'hero', amount: it.poison });
      log(c, `<b>${enemy.name}</b> coats you in Rot.`);
    } else if (it.kind === 'debuff') {
      if (it.weak) c.status.weak += it.weak;
      if (it.vuln) c.status.vuln += it.vuln;
      log(c, `<b>${enemy.name}</b> ${it.label ? it.label.toLowerCase() : 'hexes you'}.`);
    }
    if (enemy.status.vuln > 0) enemy.status.vuln -= 1;
    if (enemy.status.weak > 0) enemy.status.weak -= 1;
    enemy.intent = null;
  }
  if (!c.over) beginHeroTurn(run, events);
  return { events };
}

/** Gold for a won fight, before the Lucky Barnacle. */
export function battleGold(run, kind) {
  const base = kind === 'elite' ? 55 : kind === 'boss' ? 0 : 16 + run.floor * 3;
  const rolled = base + Math.floor(run.rng() * 12);
  return hasRelic(run, 'lucky-barnacle') ? Math.round(rolled * 1.25) : rolled;
}
