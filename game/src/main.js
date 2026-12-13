// main.js — Lanterndeep's conductor: screens, clicks, keys and flow.
// State lives in state.js, rules in combat.js, pictures in render.js;
// this file wires them together and keeps the lantern lit.

import { icon } from './art.js';
import { REWARD_POOL, RELICS, TONICS, faceOf, makeCard } from './cards.js';
import { startCombat, playCard, useTonic, endTurn, battleGold, cardNeedsTarget, livingEnemies } from './combat.js';
import { spawnEnemy, nextIntent } from './enemies.js';
import {
  titleHTML, mapHTML, combatHTML, rewardHTML, shopHTML, restHTML,
  eventHTML, treasureHTML, endHTML, deckOverlayHTML, helpHTML, topStatsHTML,
} from './render.js';
import { newRun, nodeById, pickDistinct, shuffle } from './state.js';
import { sfx, setMuted, isMuted } from './audio.js';

const screenEl = document.getElementById('screen');
const overlayEl = document.getElementById('overlay');
const toastEl = document.getElementById('toast');
document.getElementById('brand-lamp').innerHTML = icon('lantern');

let run = newRun();
let ui = freshUi();
let overlayMode = null; // null | 'deck' | 'forge' | 'remove' | 'help' | 'map'

function freshUi() {
  return { selectedUid: null, pendingTonic: null, reward: null, shop: null, event: null, enemyX: {} };
}

// Ambient plankton drifting up through the light.
(() => {
  const box = document.getElementById('plankton');
  for (let i = 0; i < 42; i++) {
    const mote = document.createElement('span');
    mote.className = 'mote';
    const size = 2 + Math.random() * 4;
    mote.style.cssText = `left:${Math.random() * 100}%;top:${60 + Math.random() * 45}%;
      width:${size}px;height:${size}px;opacity:${0.25 + Math.random() * 0.5};
      animation-duration:${14 + Math.random() * 22}s;animation-delay:-${Math.random() * 20}s`;
    box.appendChild(mote);
  }
})();

let toastTimer = 0;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function render() {
  document.getElementById('run-stats').innerHTML = topStatsHTML(run);
  document.getElementById('deck-count').textContent = run.deck.length;
  const views = {
    title: () => titleHTML(run),
    map: () => mapHTML(run),
    combat: () => combatHTML(run, ui),
    reward: () => rewardHTML(run, ui),
    shop: () => shopHTML(run, ui),
    rest: () => restHTML(run),
    event: () => eventHTML(run, ui),
    treasure: () => treasureHTML(run, ui),
    won: () => endHTML(run, true),
    lost: () => endHTML(run, false),
  };
  screenEl.innerHTML = (views[run.screen] || views.title)();
}

function showOverlay(html, mode) {
  overlayMode = mode;
  overlayEl.innerHTML = html;
  overlayEl.classList.remove('hidden');
}
function hideOverlay() {
  overlayMode = null;
  overlayEl.classList.add('hidden');
  overlayEl.innerHTML = '';
}

/** Float damage/heal numbers over whoever the events touched. */
function showEvents(events) {
  const arena = document.getElementById('arena');
  if (!arena || !events) return;
  const labels = {
    dmg: (a) => `-${a}`, blocked: (a) => `Blocked ${a}`, block: (a) => `+${a} Block`,
    heal: (a) => `+${a} HP`, poison: (a) => `Rot +${a}`, poisonTick: (a) => `Rot -${a}`,
    gold: (a) => `+${a} gold`, death: () => 'Sunk!',
  };
  const kinds = { dmg: 'dmg', blocked: 'block', block: 'block', heal: 'heal', poison: 'poison', poisonTick: 'poison', gold: 'gold', death: 'dmg' };
  events.slice(0, 14).forEach((ev, i) => {
    const fighter = document.getElementById(ev.target === 'hero' ? 'fighter-hero' : `fighter-${ev.target}`);
    if (!fighter) return;
    if (ev.type === 'dmg') {
      fighter.classList.remove('hit');
      void fighter.offsetWidth;
      fighter.classList.add('hit');
    }
    const num = document.createElement('div');
    num.className = `float-num ${kinds[ev.type] || 'dmg'}`;
    num.textContent = (labels[ev.type] || ((a) => `${a}`))(ev.amount);
    num.style.left = `${fighter.offsetLeft + fighter.offsetWidth / 2 + (i % 3 - 1) * 26}px`;
    num.style.top = `${fighter.offsetTop + 66 - (i % 2) * 18}px`;
    num.style.animationDelay = `${i * 0.07}s`;
    arena.appendChild(num);
    setTimeout(() => num.remove(), 1400 + i * 70);
  });
  if (events.some((e) => e.type === 'dmg' && e.target !== 'hero')) sfx.attack();
  if (events.some((e) => e.type === 'dmg' && e.target === 'hero')) sfx.hurt();
  if (events.some((e) => e.type === 'block' || e.type === 'blocked')) sfx.block();
  if (events.some((e) => e.type === 'heal')) sfx.heal();
  if (events.some((e) => e.type === 'gold')) sfx.coin();
  if (events.some((e) => e.type === 'death')) sfx.death();
}

function gainRelic(id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'iron-lung') { run.maxHp += 12; run.hp += 12; }
  const relic = RELICS.find((r) => r.id === id);
  toast(`Relic found: ${relic.name}`);
  sfx.power();
}

function unownedRelics() {
  return RELICS.map((r) => r.id).filter((id) => !run.relics.includes(id));
}

function draftCards(n) {
  const weighted = [];
  for (const id of REWARD_POOL) {
    const rarity = faceOf(makeCard(id)).rarity;
    const copies = rarity === 'rare' ? 2 : rarity === 'uncommon' ? 4 : 6;
    for (let i = 0; i < copies; i++) weighted.push(id);
  }
  const chosen = [];
  while (chosen.length < n && weighted.length) {
    const id = weighted[Math.floor(run.rng() * weighted.length)];
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen.map((id) => makeCard(id));
}

function enterNode(node) {
  run.atNode = node.id;
  run.floor = node.floor;
  run.stats.rooms += 1;
  ui = freshUi();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    run.screen = 'combat';
    const events = startCombat(run, node.kind);
    if (node.kind === 'boss') sfx.bell();
    render();
    showEvents(events);
    return;
  }
  if (node.kind === 'shop') { openShop(); return; }
  if (node.kind === 'rest') { run.screen = 'rest'; render(); return; }
  if (node.kind === 'treasure') {
    const pool = unownedRelics();
    ui.treasureRelic = pool.length ? pickDistinct(run.rng, pool, 1)[0] : null;
    ui.treasureGold = 30 + Math.floor(run.rng() * 30);
    if (ui.treasureRelic) gainRelic(ui.treasureRelic);
    run.gold += ui.treasureGold;
    run.stats.goldEarned += ui.treasureGold;
    node.done = true;
    run.screen = 'treasure';
    sfx.coin();
    render();
    return;
  }
  openEvent();
}

function finishRoom() {
  const node = nodeById(run, run.atNode);
  if (node) node.done = true;
  ui = freshUi();
  run.screen = 'map';
  render();
}

function combatWon() {
  const kind = run.combat.kind;
  run.stats[kind === 'elite' ? 'elites' : 'battles'] += 1;
  if (kind === 'boss') {
    run.screen = 'won';
    sfx.victory();
    render();
    return;
  }
  const gold = battleGold(run, kind);
  run.gold += gold;
  run.stats.goldEarned += gold;
  let healed = 0;
  if (run.relics.includes('oil-flask')) {
    healed = Math.min(run.maxHp - run.hp, 4);
    run.hp += healed;
  }
  let tonic = null;
  if (run.tonics.length < 3 && run.rng() < 0.35) {
    tonic = pickDistinct(run.rng, TONICS.map((t) => t.id), 1)[0];
    run.tonics.push(tonic);
  }
  let relic = null;
  if (kind === 'elite') {
    const pool = unownedRelics();
    if (pool.length) { relic = pickDistinct(run.rng, pool, 1)[0]; gainRelic(relic); }
  }
  ui.reward = { cards: draftCards(3), gold, healed, tonic, relic };
  const node = nodeById(run, run.atNode);
  if (node) node.done = true;
  run.screen = 'reward';
  sfx.victory();
  render();
}

function afterCombatAction(events) {
  render();
  showEvents(events);
  const c = run.combat;
  if (c && c.over) {
    setTimeout(() => {
      if (run.screen !== 'combat') return;
      if (c.over === 'won') combatWon();
      else { run.screen = 'lost'; sfx.death(); render(); }
    }, 950);
  }
}

function tryPlayCard(uid) {
  const c = run.combat;
  const entry = c.hand.find((e) => e.uid === uid);
  if (!entry) return;
  const face = faceOf(entry);
  if (face.cost > c.energy) { toast(`Not enough Energy — ${face.name} costs ${face.cost}.`); return; }
  const alive = livingEnemies(c);
  if (cardNeedsTarget(face) && alive.length > 1 && ui.selectedUid !== uid) {
    ui.selectedUid = uid;
    ui.pendingTonic = null;
    sfx.card();
    render();
    toast(`Choose a target for ${face.name}.`);
    return;
  }
  ui.selectedUid = null;
  const result = playCard(run, uid, alive[0] && alive[0].uid);
  if (result.error) { toast(result.error); return; }
  sfx.card();
  if (face.type === 'power') sfx.power();
  afterCombatAction(result.events);
}

function openShop() {
  const cards = draftCards(3).map((entry) => ({
    kind: 'card', entry,
    price: { common: 45, uncommon: 70, rare: 110 }[faceOf(entry).rarity] + Math.floor(run.rng() * 15),
    sold: false,
  }));
  const pool = unownedRelics();
  const items = [...cards];
  if (pool.length) items.push({ kind: 'relic', relic: pickDistinct(run.rng, pool, 1)[0], price: 145, sold: false });
  items.push({ kind: 'tonic', tonic: pickDistinct(run.rng, TONICS.map((t) => t.id), 1)[0], price: 40, sold: false });
  ui.shop = { items, removePrice: 60, removed: false };
  run.screen = 'shop';
  render();
}

const EVENTS = [
  {
    title: 'THE SINGING WRECK', art: 'jelly',
    text: 'A choir of drowned voices harmonises inside a split hull. One voice knows your name. It offers a verse of power, for a verse of blood.',
    options: [
      { label: 'Sing along', hint: 'Lose 8 HP. Gain a random relic.', apply() {
        run.hp = Math.max(1, run.hp - 8);
        const pool = unownedRelics();
        if (pool.length) gainRelic(pickDistinct(run.rng, pool, 1)[0]);
        toast('The verse settles into your bones.');
      } },
      { label: 'Cover your ears', hint: 'Heal 10 HP and move on.', apply() {
        run.hp = Math.min(run.maxHp, run.hp + 10); sfx.heal(); toast('Silence, then your own heartbeat.');
      } },
    ],
  },
  {
    title: 'A GAMBLING CRAB', art: 'crab',
    text: 'An old crab guards three shells and a pile of doubloons. “One shell hides the pearl, keeper. Fifty gold says you cannot find it.”',
    options: [
      { label: 'Bet 50 gold', hint: '50% chance to win 130 gold.', apply() {
        if (run.gold < 50) { toast('You cannot cover the bet.'); return; }
        run.gold -= 50;
        if (run.rng() < 0.5) { run.gold += 130; sfx.coin(); toast('The pearl! The crab applauds with both claws.'); }
        else toast('Empty shell. The crab shrugs, richly.');
      } },
      { label: 'Decline politely', hint: 'Take 20 gold for your manners.', apply() {
        run.gold += 20; sfx.coin(); toast('“Manners,” the crab sighs. “Rare down here.”');
      } },
    ],
  },
  {
    title: 'THE FORGE OF TIDES', art: 'boiler',
    text: 'A vent of white-hot water bubbles through a ring of black stone — a forge the sea built for itself. Your cards hum near it.',
    options: [
      { label: 'Forge a card', hint: 'Upgrade a random card in your deck.', apply() {
        const plain = run.deck.filter((e) => !e.upgraded);
        if (plain.length) {
          const pick = plain[Math.floor(run.rng() * plain.length)];
          pick.upgraded = true;
          toast(`${faceOf(pick).name} comes out of the vent singing.`);
        } else toast('Every card already sings.');
        sfx.power();
      } },
      { label: 'Warm your hands', hint: 'Gain 2 Max HP and heal 2.', apply() {
        run.maxHp += 2; run.hp += 2; sfx.heal(); toast('Warmth, all the way down.');
      } },
    ],
  },
  {
    title: 'A STRANDED KEEPER', art: 'husk',
    text: 'Another keeper, long past saving, still grips a satchel. Inside: charts, tonics, and a note — “for whoever keeps the light next.”',
    options: [
      { label: 'Take the satchel', hint: 'Gain a tonic and 35 gold.', apply() {
        if (run.tonics.length < 3) run.tonics.push(pickDistinct(run.rng, TONICS.map((t) => t.id), 1)[0]);
        run.gold += 35; sfx.coin(); toast('You will keep it lit. You promise the dark.');
      } },
      { label: 'Bury him properly', hint: 'Heal 14 HP. Some things matter more.', apply() {
        run.hp = Math.min(run.maxHp, run.hp + 14); sfx.heal(); toast('The sea keeps its own, gently, for once.');
      } },
    ],
  },
];

function openEvent() {
  ui.event = EVENTS[Math.floor(run.rng() * EVENTS.length)];
  run.screen = 'event';
  render();
}

function handleAction(action, el) {
  if (overlayMode && action === 'enter') return; // map peek is read-only
  switch (action) {
    case 'start':
      sfx.click();
      run.screen = 'map';
      render();
      break;
    case 'restart':
      run = newRun();
      ui = freshUi();
      hideOverlay();
      run.screen = 'map';
      render();
      break;
    case 'help':
      showOverlay(helpHTML(), 'help');
      break;
    case 'close-overlay':
      hideOverlay();
      break;
    case 'enter': {
      const node = nodeById(run, el.dataset.node);
      if (node) { sfx.click(); enterNode(node); }
      break;
    }
    case 'card':
      if (ui.selectedUid === el.dataset.uid) { ui.selectedUid = null; render(); }
      else tryPlayCard(el.dataset.uid);
      break;
    case 'target': {
      const enemyUid = el.dataset.enemy;
      if (ui.pendingTonic) {
        const result = useTonic(run, ui.pendingTonic, enemyUid);
        ui.pendingTonic = null; ui.selectedUid = null;
        if (result.error) toast(result.error); else afterCombatAction(result.events);
      } else if (ui.selectedUid) {
        const uid = ui.selectedUid;
        ui.selectedUid = null;
        const result = playCard(run, uid, enemyUid);
        if (result.error) toast(result.error);
        else { sfx.card(); afterCombatAction(result.events); }
      }
      break;
    }
    case 'tonic': {
      const tonic = TONICS.find((t) => t.id === el.dataset.tonic);
      const alive = livingEnemies(run.combat);
      if (tonic.fx.targeted && alive.length > 1) {
        ui.pendingTonic = tonic.id;
        ui.selectedUid = 'tonic';
        render();
        toast(`Choose a target for the ${tonic.name}.`);
      } else {
        const result = useTonic(run, tonic.id, alive[0] && alive[0].uid);
        if (result.error) toast(result.error); else afterCombatAction(result.events);
      }
      break;
    }
    case 'end-turn': {
      ui.selectedUid = null;
      ui.pendingTonic = null;
      sfx.turn();
      const result = endTurn(run);
      afterCombatAction(result.events);
      break;
    }
    case 'reward-card': {
      const entry = ui.reward.cards.find((e) => e.uid === el.dataset.uid);
      if (entry) {
        run.deck.push(entry);
        toast(`${faceOf(entry).name} joins your deck (${run.deck.length} cards).`);
        sfx.card();
      }
      finishRoom();
      break;
    }
    case 'reward-skip':
      toast('The deck stays lean.');
      finishRoom();
      break;
    case 'buy': {
      const item = ui.shop.items[Number(el.dataset.index)];
      if (!item || item.sold || run.gold < item.price) break;
      run.gold -= item.price;
      item.sold = true;
      if (item.kind === 'card') { run.deck.push(item.entry); toast(`${faceOf(item.entry).name} joins your deck.`); }
      if (item.kind === 'relic') gainRelic(item.relic);
      if (item.kind === 'tonic') {
        if (run.tonics.length < 3) run.tonics.push(item.tonic);
        else toast('Your tonic belt is full — drunk on the spot instead.');
      }
      sfx.coin();
      render();
      break;
    }
    case 'shop-remove':
      if (run.gold >= ui.shop.removePrice && !ui.shop.removed) {
        showOverlay(deckOverlayHTML(run, 'remove'), 'remove');
      }
      break;
    case 'deck-pick': {
      const entry = run.deck.find((e) => e.uid === el.dataset.uid);
      if (!entry) break;
      if (overlayMode === 'forge') {
        entry.upgraded = true;
        hideOverlay();
        toast(`${faceOf(entry).name} is reforged — stronger forever.`);
        sfx.power();
        finishRoom();
      } else if (overlayMode === 'remove') {
        run.deck = run.deck.filter((e) => e.uid !== entry.uid);
        run.gold -= ui.shop.removePrice;
        ui.shop.removed = true;
        hideOverlay();
        toast(`${faceOf(entry).name} is cut from the deck.`);
        render();
      }
      break;
    }
    case 'rest-heal': {
      const heal = Math.min(run.maxHp - run.hp, Math.round(run.maxHp * 0.3));
      run.hp += heal;
      sfx.heal();
      toast(`You rest. +${heal} HP.`);
      finishRoom();
      break;
    }
    case 'rest-forge':
      showOverlay(deckOverlayHTML(run, 'forge'), 'forge');
      break;
    case 'event-choice': {
      const option = ui.event.options[Number(el.dataset.index)];
      if (option) option.apply();
      const node = nodeById(run, run.atNode);
      if (node) node.done = true;
      setTimeout(finishRoom, 650);
      render();
      break;
    }
    case 'leave':
      finishRoom();
      break;
    default:
      break;
  }
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el) handleAction(el.dataset.action, el);
});

document.getElementById('btn-deck').addEventListener('click', () => {
  if (run.screen !== 'title') showOverlay(deckOverlayHTML(run, null), 'deck');
});
document.getElementById('btn-map').addEventListener('click', () => {
  if (run.screen === 'map' || run.screen === 'title') return;
  showOverlay(`<div class="overlay-box panel">${mapHTML(run)}
    <div class="choice-actions" style="justify-content:center">
    <button class="ghost-btn" data-action="close-overlay">Close (Esc)</button></div></div>`, 'map');
});
document.getElementById('btn-help').addEventListener('click', () => showOverlay(helpHTML(), 'help'));
document.getElementById('btn-sound').addEventListener('click', (event) => {
  setMuted(!isMuted());
  event.currentTarget.textContent = isMuted() ? 'Sound off' : 'Sound on';
  if (!isMuted()) sfx.click();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { hideOverlay(); ui.selectedUid = null; if (run.screen === 'combat') render(); return; }
  if (overlayMode) return;
  const key = event.key.toLowerCase();
  if (key === 'h') { showOverlay(helpHTML(), 'help'); return; }
  if (key === 'd' && run.screen !== 'title') { showOverlay(deckOverlayHTML(run, null), 'deck'); return; }
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) { handleAction('start', document.body); return; }
  if (run.screen !== 'combat') return;
  if (key === 'e' || key === ' ') { event.preventDefault(); handleAction('end-turn', document.body); return; }
  const index = Number(event.key) - 1;
  const entry = run.combat.hand[index];
  if (entry) tryPlayCard(entry.uid);
});

/**
 * Showcase scenes (#scene=combat|map|reward|boss|shop) put a rich mid-run
 * state on screen through the real engine — handy for screenshots and for
 * showing a friend what the game looks like without diving first.
 */
function showcase(scene) {
  run = newRun('LANTERNDEEP');
  ui = freshUi();
  run.deck = [
    ...run.deck,
    makeCard('coral-saw', true), makeCard('brine-bomb'), makeCard('furnace-heart'),
    makeCard('tide-chart'), makeCard('barnacle-armor'), makeCard('keelbreaker'),
    makeCard('storm-lantern'), makeCard('net-snare', true),
  ];
  run.relics = ['brass-compass', 'kelp-charm', 'tide-pearl'];
  run.gold = 187;
  run.tonics = ['tonic-fire', 'tonic-heal'];
  run.hp = 54;
  // Walk a plausible road down so the map shows progress.
  let node = run.map[0][0];
  const depths = scene === 'boss' ? 9 : scene === 'map' ? 4 : 5;
  for (let d = 0; d < depths; d++) {
    node.done = true;
    run.atNode = node.id;
    run.floor = node.floor;
    const next = node.next.map((id) => nodeById(run, id));
    node = next[Math.floor(next.length / 2)];
  }
  if (scene === 'map') { run.screen = 'map'; render(); return; }
  if (scene === 'reward') {
    run.screen = 'reward';
    ui.reward = {
      cards: [makeCard('keelbreaker'), makeCard('tide-engine'), makeCard('coral-saw')],
      gold: 42, healed: 0, tonic: 'tonic-energy', relic: null,
    };
    render();
    return;
  }
  if (scene === 'shop') { openShop(); return; }
  run.floor = scene === 'boss' ? 9 : 5;
  run.screen = 'combat';
  startCombat(run, scene === 'boss' ? 'boss' : 'elite');
  const c = run.combat;
  c.hand = [
    makeCard('coral-saw', true), makeCard('brine-bomb'), makeCard('barnacle-armor'),
    makeCard('storm-lantern'), makeCard('net-snare', true),
  ];
  c.energy = 3;
  c.block = 9;
  c.status.str = 2;
  c.status.plating = 3;
  c.status.thorns = 2;
  if (c.enemies[0]) { c.enemies[0].status.poison = 4; c.enemies[0].status.vuln = 2; }
  if (scene === 'combat') {
    const choirist = spawnEnemy('jelly', 6, run.rng);
    choirist.hp = 19;
    nextIntent(choirist);
    c.enemies.push(choirist);
    c.log = ['<b>Mother of Nets</b> and a <b>Drowned Choirist</b> block the way down.'];
  }
  if (scene === 'boss') { run.hp = 47; c.turn = 4; }
  render();
}

const scene = new URLSearchParams(location.hash.replace(/^#/, '')).get('scene');
if (scene) showcase(scene);
else render();

export { shuffle };
