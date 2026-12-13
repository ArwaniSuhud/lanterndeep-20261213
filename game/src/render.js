// render.js — every screen of Lanterndeep as HTML strings.
// Title, branching map, intent-reading combat, card rewards, shop, rest,
// mystery events, treasure and the two endings. Buttons carry data-action
// attributes; main.js owns the state and answers the clicks.

import { icon, cardArt, heroArt, enemyArt } from './art.js';
import { faceOf, RELICS, TONICS, STATUS_INFO } from './cards.js';
import { livingEnemies } from './combat.js';
import { intentText } from './enemies.js';
import { NODE_KINDS, reachableNodes, nodeById } from './state.js';

export function cardHTML(entry, opts = {}) {
  const f = faceOf(entry);
  const cls = ['card', f.type, opts.size || '', opts.extra || ''].join(' ');
  return `<button type="button" class="${cls}" ${opts.attrs || ''}
      title="${f.name} — ${f.type}, ${f.rarity}">
    <span class="cost">${f.cost}</span>
    <span class="card-name">${f.name}${f.upgraded ? ' +' : ''}</span>
    <span class="card-art">${cardArt(f.motif, f.type)}</span>
    <span class="card-type">${f.type} · <span class="rarity-word ${f.rarity}">${f.rarity}</span></span>
    <span class="card-text">${f.text}</span>
    ${f.upgraded ? '<span class="upgraded-tag">✦</span>' : ''}
  </button>`;
}

export function relicHTML(relicId, size = '') {
  const r = RELICS.find((x) => x.id === relicId);
  if (!r) return '';
  if (size === 'card') {
    return `<div class="relic-card">${icon(r.motif === 'shield' ? 'shield' : r.motif)}
      <h3>${r.name}</h3><p>${r.text}</p></div>`;
  }
  return `<span class="relic" title="${r.name}: ${r.text}">${icon(r.motif)}</span>`;
}

function statusChips(status) {
  const chips = [];
  for (const [key, value] of Object.entries(status)) {
    if (!value) continue;
    const info = STATUS_INFO[key];
    if (!info) continue;
    const shown = key === 'str' && value < 0 ? value : value;
    chips.push(`<span class="status ${info.good && value > 0 ? 'good' : 'bad'}" title="${info.hint}">
      ${icon(info.icon)}${info.label} ${shown > 0 && key !== 'poison' && key !== 'vuln' && key !== 'weak' ? '+' : ''}${shown}</span>`);
  }
  return chips.join('');
}

export function topStatsHTML(run) {
  if (run.screen === 'title') return '<span class="stat floor">A roguelike deckbuilder</span>';
  const relics = run.relics.map((id) => relicHTML(id)).join('');
  return `
    <span class="stat hp">${icon('heart')} ${run.hp} / ${run.maxHp}</span>
    <span class="stat gold">${icon('coin')} ${run.gold}</span>
    <span class="stat floor">${icon('map')} Depth ${Math.min(run.floor + 1, 10)} / 10</span>
    ${relics ? `<span class="relic-row">${relics}</span>` : ''}`;
}

export function titleHTML(run) {
  return `<div class="title-wrap">
    <div class="title-copy">
      <h1 class="title">LANTERN<br>DEEP</h1>
      <p class="lede">The lighthouse drowned. Its light did not. You are the last
        <b>keeper</b>, diving ten depths of rust and kelp with a deck of hooks,
        charts and storm-glass — reading every creature's <b>intent</b> before it strikes,
        and building your deck from what the sea gives up.</p>
      <div class="title-feats">
        <span class="feat"><b>37</b> cards to draft &amp; upgrade</span>
        <span class="feat"><b>10</b> depths, branching map</span>
        <span class="feat"><b>10</b> creatures + the Bellkeeper</span>
        <span class="feat"><b>8</b> relics · shops · rests</span>
      </div>
      <div class="title-cta">
        <button class="big-btn" data-action="start">Begin the dive</button>
        <button class="ghost-btn" data-action="help">How to play</button>
      </div>
      <p class="seed-note">Seed ${run.seed} · keyboard + mouse · no two dives alike</p>
    </div>
    <div class="title-art"><div class="halo"></div>${heroArt()}</div>
  </div>`;
}

export function mapHTML(run) {
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const W = 1180, H = 500;
  const pos = (n) => [n.x * W, n.y * H];
  let paths = '';
  for (const row of run.map) {
    for (const n of row) {
      for (const nextId of n.next) {
        const m = nodeById(run, nextId);
        const [x1, y1] = pos(n), [x2, y2] = pos(m);
        const live = reachable.has(m.id) && (run.atNode === n.id || !run.atNode);
        paths += `<path d="M${x1} ${y1} C ${x1} ${y1 + 34}, ${x2} ${y2 - 34}, ${x2} ${y2}"
          fill="none" stroke="${live ? '#ffc95e' : 'rgba(143,195,204,.4)'}"
          stroke-width="${live ? 3.5 : 2.2}" stroke-dasharray="7 6" stroke-linecap="round"/>`;
      }
    }
  }
  const nodes = run.map.flat().map((n) => {
    const [x, y] = pos(n);
    const state = n.done ? 'done' : reachable.has(n.id) ? 'reachable' : 'locked';
    const current = run.atNode === n.id ? ' current' : '';
    const info = NODE_KINDS[n.kind];
    return `<button type="button" class="map-node ${n.kind} ${state}${current}"
        style="left:${(x / W) * 100}%;top:${(y / H) * 100}%"
        ${reachable.has(n.id) ? `data-action="enter" data-node="${n.id}"` : 'disabled'}
        title="Depth ${n.floor + 1} — ${info.label}">
      ${icon(info.icon)}<span class="node-label">${n.kind === 'boss' ? 'The Bellkeeper' : info.label}</span>
    </button>`;
  }).join('');
  return `<div class="map-wrap">
    <h2 class="screen-title">THE WAY DOWN</h2>
    <p class="screen-sub">${run.atNode
      ? 'Choose the next room. The bell waits at the end of the road.'
      : 'Choose your first room. Every road ends at the bell.'}</p>
    <div class="map-board">
      <svg class="paths" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${paths}</svg>
      ${nodes}
    </div>
    <div class="map-legend">
      ${Object.values(NODE_KINDS).map((k) => `<span>${icon(k.icon)} ${k.label}</span>`).join('')}
    </div>
  </div>`;
}

function fighterHTML(run, who, ui) {
  if (who === 'hero') {
    const c = run.combat;
    return `<div class="fighter hero" id="fighter-hero">
      ${c.block > 0 ? `<div class="block-badge">${icon('shield')}<b>${c.block}</b></div>` : ''}
      <div class="art">${heroArt()}</div>
      <div class="name">The Keeper</div>
      <div class="hpbar"><div class="fill" style="width:${(run.hp / run.maxHp) * 100}%"></div>
        <span class="hptext">${run.hp} / ${run.maxHp} HP</span></div>
      <div class="status-row">${statusChips(c.status)}</div>
    </div>`;
  }
  const e = who;
  const intent = intentText(e);
  const calm = e.intent && e.intent.kind !== 'attack';
  const targetable = ui.selectedUid && e.hp > 0;
  return `<div class="fighter enemy ${targetable ? 'targetable' : ''} ${e.hp <= 0 ? 'dead' : ''}"
      id="fighter-${e.uid}" style="left:${ui.enemyX[e.uid]}px;${e.id === 'bellkeeper' ? 'width:280px' : ''}"
      ${targetable ? `data-action="target" data-enemy="${e.uid}" role="button"` : ''}
      title="${e.flavor}">
    <div class="intent ${calm ? 'calm' : ''}">${icon(intent.icon)}
      ${intent.big ? `<b>${intent.big}</b>` : ''}<span>${intent.label}</span></div>
    ${e.block > 0 ? `<div class="block-badge">${icon('shield')}<b>${e.block}</b></div>` : ''}
    <div class="art">${enemyArt(e.id)}</div>
    <div class="name">${e.name}</div>
    <div class="hpbar"><div class="fill" style="width:${(e.hp / e.maxHp) * 100}%"></div>
      <span class="hptext">${e.hp} / ${e.maxHp} HP</span></div>
    <div class="status-row">${statusChips(e.status)}</div>
  </div>`;
}

export function combatHTML(run, ui) {
  const c = run.combat;
  const alive = livingEnemies(c);
  const centers = alive.length <= 1 ? [905] : alive.length === 2 ? [745, 1035] : [625, 880, 1110];
  ui.enemyX = {};
  c.enemies.forEach((e, i) => { ui.enemyX[e.uid] = (centers[i] ?? 905) - (e.id === 'bellkeeper' ? 140 : 115); });
  const orbs = Array.from({ length: Math.max(c.maxEnergy + c.status.energyPerTurn, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? '' : 'spent'}">${icon('flame')}</span>`).join('');
  const n = c.hand.length;
  const hand = c.hand.map((entry, i) => {
    const f = faceOf(entry);
    const angle = (i - (n - 1) / 2) * 4.6;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    const extra = [
      f.cost > c.energy ? 'unplayable' : '',
      ui.selectedUid === entry.uid ? 'selected' : '',
    ].join(' ');
    return cardHTML(entry, {
      extra,
      attrs: `data-action="card" data-uid="${entry.uid}" style="transform:rotate(${angle}deg) translateY(${lift}px);z-index:${10 + i}"`,
    });
  }).join('');
  const tonics = run.tonics.map((id) => {
    const t = TONICS.find((x) => x.id === id);
    return `<button type="button" class="tonic" data-action="tonic" data-tonic="${id}"
      title="${t.name}: ${t.text}">${icon('tonic')}</button>`;
  }).join('');
  const banner = c.kind === 'boss' ? 'THE BELL TOLLS — FINAL DEPTH'
    : c.kind === 'elite' ? `ELITE — DEPTH ${run.floor + 1}` : `DEPTH ${run.floor + 1} · TURN ${c.turn}`;
  return `<div class="combat">
    <div class="arena" id="arena">
      <svg class="ruins" viewBox="0 0 1240 450" preserveAspectRatio="none" style="height:100%">
        <g opacity=".55" fill="#062a3a">
          <path d="M548 450 L566 150 h64 L648 450Z"/>
          <path d="M560 250 h76 M556 340 h84" stroke="#0a3d4f" stroke-width="10"/>
          <rect x="572" y="104" width="52" height="48" rx="6"/>
          <path d="M562 104 L598 66 L634 104Z"/>
        </g>
        <circle cx="598" cy="128" r="15" fill="#ffe9a8" opacity=".5"/>
        <circle cx="598" cy="128" r="52" fill="#ffc95e" opacity=".14"/>
        <g stroke="#14532d" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8">
          <path d="M36 450 q-14 -90 6 -170 M66 450 q10 -70 -4 -130 M1196 450 q14 -96 -6 -178 M1164 450 q-10 -72 4 -134"/>
        </g>
        <g fill="#cfeef2" opacity=".35">
          <circle cx="330" cy="120" r="5"/><circle cx="362" cy="84" r="3.5"/><circle cx="820" cy="96" r="4.5"/>
          <circle cx="856" cy="140" r="3"/><circle cx="470" cy="180" r="3"/><circle cx="730" cy="200" r="3.5"/>
        </g>
        <path d="M0 450 L0 396 L70 378 L120 404 L210 366 L300 400 L420 374 L540 406 L660 370 L790 402 L920 368 L1040 400 L1150 376 L1240 398 L1240 450Z" fill="#041c28"/>
      </svg>
      <div class="turn-banner">${banner}</div>
      <div class="combat-log">${c.log.map((l) => `<div>${l}</div>`).join('')}</div>
      ${fighterHTML(run, 'hero', ui)}
      ${c.enemies.map((e) => fighterHTML(run, e, ui)).join('')}
    </div>
    <div class="hand-zone">
      <div class="energy">
        <div class="energy-orbs">${orbs}</div>
        <div class="energy-label">${c.energy} / ${c.maxEnergy + c.status.energyPerTurn}<small>ENERGY</small></div>
      </div>
      <div class="piles">
        <div class="pile" title="Draw pile"><span>DRAW</span>${icon('cards')}<b>${c.drawPile.length}</b></div>
        <div class="pile discard" title="Discard pile"><span>DISCARD</span>${icon('cards')}<b>${c.discard.length}</b></div>
      </div>
      ${tonics ? `<div class="tonics">${tonics}</div>` : ''}
      <div class="hand">${hand || '<p style="color:var(--mist);font-weight:700;padding-bottom:70px">No cards in hand — end your turn.</p>'}</div>
      <div class="end-turn">
        <button type="button" data-action="end-turn" ${c.over ? 'disabled' : ''}>END TURN</button>
        <small>keys 1–${Math.max(n, 1)} play · E ends turn</small>
      </div>
    </div>
  </div>`;
}

export function rewardHTML(run, ui) {
  const r = ui.reward;
  return `<div class="choice-wrap">
    <h2 class="screen-title">THE SEA GIVES UP ITS SPOILS</h2>
    <div class="loot-line">
      ${r.gold ? `<span class="loot">${icon('coin')} +${r.gold} gold</span>` : ''}
      ${r.healed ? `<span class="loot">${icon('heart')} +${r.healed} HP (oil flask)</span>` : ''}
      ${r.tonic ? `<span class="loot">${icon('tonic')} ${TONICS.find((t) => t.id === r.tonic).name}</span>` : ''}
    </div>
    <p class="screen-sub" style="margin-top:16px">Add <b style="color:var(--lamp)">one card</b> to your deck — or keep it lean and skip.</p>
    <div class="card-row">
      ${r.cards.map((entry) => cardHTML(entry, {
        size: 'big',
        attrs: `data-action="reward-card" data-uid="${entry.uid}"`,
      })).join('')}
      ${r.relic ? relicHTML(r.relic, 'card') : ''}
    </div>
    <div class="choice-actions">
      <button class="ghost-btn" data-action="reward-skip">Skip — keep the deck lean</button>
    </div>
  </div>`;
}

export function shopHTML(run, ui) {
  const s = ui.shop;
  const items = s.items.map((item, i) => {
    if (item.kind === 'card') {
      return `<div class="shop-item ${item.sold ? 'sold' : ''}">
        ${cardHTML(item.entry)}
        <div class="price">${icon('coin')} ${item.price} gold</div>
        <button class="buy" data-action="buy" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
          ${item.sold ? 'Sold' : 'Buy'}</button></div>`;
    }
    if (item.kind === 'relic') {
      return `<div class="shop-item ${item.sold ? 'sold' : ''}">
        ${relicHTML(item.relic, 'card')}
        <div class="price">${item.price} gold</div>
        <button class="buy" data-action="buy" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
          ${item.sold ? 'Sold' : 'Buy'}</button></div>`;
    }
    const t = TONICS.find((x) => x.id === item.tonic);
    return `<div class="shop-item ${item.sold ? 'sold' : ''}">
      <div class="relic-card">${icon('tonic')}<h3>${t.name}</h3><p>${t.text}</p></div>
      <div class="price">${item.price} gold</div>
      <button class="buy" data-action="buy" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
        ${item.sold ? 'Sold' : 'Buy'}</button></div>`;
  }).join('');
  return `<div class="choice-wrap">
    <h2 class="screen-title">THE SALVAGER'S STALL</h2>
    <p class="screen-sub">“Everything must go. The tide is coming in.” &nbsp;·&nbsp;
      You carry <b style="color:var(--gold)">${run.gold} gold</b></p>
    <div class="shop-grid">${items}</div>
    <div class="choice-actions">
      <button class="ghost-btn" data-action="shop-remove" ${run.gold < s.removePrice || s.removed ? 'disabled' : ''}>
        ${s.removed ? 'Card removed' : `Remove a card from your deck — ${s.removePrice} gold`}</button>
      <button class="big-btn" data-action="leave">Back to the map</button>
    </div>
  </div>`;
}

export function restHTML(run) {
  const heal = Math.round(run.maxHp * 0.3);
  return `<div class="choice-wrap">
    <h2 class="screen-title">A POCKET OF AIR</h2>
    <p class="screen-sub">An upturned hull, dry inside. The lantern burns a little steadier here.</p>
    <div class="option-row">
      <button class="option panel" data-action="rest-heal">
        ${icon('camp')}<h3>Rest</h3>
        <p>Sleep in the dry dark.<br>Heal <b style="color:var(--lamp)">${heal} HP</b>
        (now ${run.hp} / ${run.maxHp}).</p>
      </button>
      <button class="option panel" data-action="rest-forge">
        ${icon('flame')}<h3>Forge</h3>
        <p>Rework one card by lantern-light.<br>Upgrade a card in your deck
        <b style="color:var(--lamp)">permanently</b>.</p>
      </button>
    </div>
  </div>`;
}

export function eventHTML(run, ui) {
  const ev = ui.event;
  return `<div class="choice-wrap">
    <h2 class="screen-title">${ev.title}</h2>
    <div class="event-art">${enemyArt(ev.art)}</div>
    <p class="screen-sub" style="max-width:640px;line-height:1.55">${ev.text}</p>
    <div class="option-row" style="margin-top:20px">
      ${ev.options.map((o, i) => `<button class="option panel" data-action="event-choice" data-index="${i}"
          style="width:320px;padding:18px 20px">
        <h3 style="font-size:18px">${o.label}</h3><p>${o.hint}</p></button>`).join('')}
    </div>
  </div>`;
}

export function treasureHTML(run, ui) {
  return `<div class="choice-wrap">
    <h2 class="screen-title">A DROWNED STRONGBOX</h2>
    <p class="screen-sub">The lock gives up with a sigh of bubbles.</p>
    <div class="card-row">${relicHTML(ui.treasureRelic, 'card')}</div>
    <div class="loot-line"><span class="loot">${icon('coin')} +${ui.treasureGold} gold</span></div>
    <div class="choice-actions"><button class="big-btn" data-action="leave">Take it and dive on</button></div>
  </div>`;
}

export function endHTML(run, won) {
  const s = run.stats;
  return `<div class="end-wrap">
    <div class="end-art">${won ? heroArt() : enemyArt('bellkeeper')}</div>
    <h2 class="screen-title" style="font-size:46px">${won ? 'THE LIGHT BURNS AGAIN' : 'THE LANTERN GOES OUT'}</h2>
    <p class="screen-sub" style="max-width:620px;line-height:1.55">${won
      ? 'The Bellkeeper sinks, still tolling, and somewhere above the waves a lamp answers yours. The way home is lit.'
      : `The dark closes over depth ${run.floor + 1}. But every keeper's deck is reshuffled by the tide — dive again.`}</p>
    <div class="end-stats">
      <div class="end-stat"><b>${run.floor + 1} / 10</b><span>Depth reached</span></div>
      <div class="end-stat"><b>${s.battles + s.elites}</b><span>Fights won</span></div>
      <div class="end-stat"><b>${run.deck.length}</b><span>Cards in deck</span></div>
      <div class="end-stat"><b>${s.cardsPlayed}</b><span>Cards played</span></div>
      <div class="end-stat"><b>${run.relics.length}</b><span>Relics found</span></div>
    </div>
    <button class="big-btn" data-action="restart">Dive again</button>
  </div>`;
}

export function deckOverlayHTML(run, mode) {
  const title = mode === 'forge' ? 'CHOOSE A CARD TO UPGRADE'
    : mode === 'remove' ? 'CHOOSE A CARD TO REMOVE' : `YOUR DECK — ${run.deck.length} CARDS`;
  const sorted = [...run.deck].sort((a, b) => faceOf(a).name.localeCompare(faceOf(b).name));
  return `<div class="overlay-box panel">
    <h2>${title}</h2>
    <div class="deck-grid">
      ${sorted.map((entry) => cardHTML(entry, {
        size: 'mini',
        extra: mode ? 'pickable' : '',
        attrs: mode ? `data-action="deck-pick" data-uid="${entry.uid}"` : 'disabled',
      })).join('')}
    </div>
    <div class="choice-actions" style="justify-content:center">
      <button class="ghost-btn" data-action="close-overlay">${mode ? 'Never mind' : 'Close (Esc)'}</button>
    </div>
  </div>`;
}

export function helpHTML() {
  return `<div class="overlay-box panel">
    <h2>HOW TO KEEP THE LIGHT</h2>
    <div class="help-cols">
      <p><b>The dive.</b> Ten depths of rooms — battles, elites, shops, rests,
        mysteries and treasure — ending at the Drowned Bellkeeper. HP and your
        deck carry between rooms; death ends the run.</p>
      <p><b>Combat.</b> Each turn you gain <b>3 Energy</b> and draw <b>5 cards</b>.
        Click a card, then click its target. Unplayed cards are discarded.</p>
      <p><b>Intents.</b> The pill above a creature is the truth: a sword with a
        number is incoming damage, a shield means it will Block, a droplet is
        Rot. Plan your Block before you end the turn.</p>
      <p><b>Statuses.</b> <b>Pressure</b> +damage · <b>Cracked</b> takes 50% more ·
        <b>Dimmed</b> deals 25% less · <b>Rot</b> ticks HP away · <b>Thorns</b> bite
        attackers · <b>Plating</b> Blocks every turn.</p>
      <p><b>Deckbuilding.</b> Win fights to draft 1 of 3 cards. Shops sell cards,
        relics and tonics, and will cut a card from your deck. Rests heal or
        upgrade a card forever.</p>
      <p><b>Keys.</b> 1–9 play cards · E / Space ends the turn · D views the deck ·
        M views the map · H this help · Esc closes panels.</p>
    </div>
    <div class="choice-actions" style="justify-content:center">
      <button class="big-btn" data-action="close-overlay">Back to the dive</button>
    </div>
  </div>`;
}
