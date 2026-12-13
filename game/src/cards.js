// cards.js — the Lanterndeep card pool, relics and tonics.
// A card is data: cost, type, rarity, art motif, rules text and an `fx`
// bag the combat engine interprets. `up` is the upgraded version's fx/text
// overrides, applied by the rest-site forge. All names are original.

const C = (id, name, cost, type, rarity, motif, text, fx, up) =>
  ({ id, name, cost, type, rarity, motif, text, fx, up });

export const CARDS = [
  // ---- starter kit ----
  C('hook', 'Brass Hook', 1, 'attack', 'common', 'hook',
    'Deal <b>7</b> damage.', { dmg: 7 },
    { text: 'Deal <b>10</b> damage.', fx: { dmg: 10 } }),
  C('patch', 'Patch the Hull', 1, 'skill', 'common', 'shield',
    'Gain <b>6</b> Block.', { block: 6 },
    { text: 'Gain <b>9</b> Block.', fx: { block: 9 } }),
  C('swing', 'Lantern Swing', 1, 'attack', 'common', 'lantern',
    'Deal <b>7</b> damage. Draw <b>1</b> card.', { dmg: 7, draw: 1 },
    { text: 'Deal <b>10</b> damage. Draw <b>1</b> card.', fx: { dmg: 10, draw: 1 } }),

  // ---- attacks ----
  C('harpoon', 'Harpoon Line', 1, 'attack', 'common', 'hook',
    'Deal <b>9</b> damage.', { dmg: 9 },
    { text: 'Deal <b>13</b> damage.', fx: { dmg: 13 } }),
  C('shard', 'Glass Shard', 0, 'attack', 'common', 'shard',
    'Deal <b>3</b> damage twice.', { dmg: 3, hits: 2 },
    { text: 'Deal <b>4</b> damage twice.', fx: { dmg: 4, hits: 2 } }),
  C('eel-lash', 'Eel Lash', 1, 'attack', 'common', 'eel',
    'Deal <b>5</b> damage. Apply <b>2 Dimmed</b>.', { dmg: 5, weak: 2 },
    { text: 'Deal <b>8</b> damage. Apply <b>2 Dimmed</b>.', fx: { dmg: 8, weak: 2 } }),
  C('rust-kiss', 'Rust Kiss', 1, 'attack', 'common', 'flask',
    'Deal <b>4</b> damage. Apply <b>4 Rot</b>.', { dmg: 4, poison: 4 },
    { text: 'Deal <b>6</b> damage. Apply <b>6 Rot</b>.', fx: { dmg: 6, poison: 6 } }),
  C('twin-hooks', 'Twin Hooks', 1, 'attack', 'uncommon', 'hook',
    'Deal <b>5</b> damage twice.', { dmg: 5, hits: 2 },
    { text: 'Deal <b>7</b> damage twice.', fx: { dmg: 7, hits: 2 } }),
  C('coral-saw', 'Coral Saw', 2, 'attack', 'uncommon', 'saw',
    'Deal <b>4</b> damage <b>3</b> times.', { dmg: 4, hits: 3 },
    { text: 'Deal <b>6</b> damage <b>3</b> times.', fx: { dmg: 6, hits: 3 } }),
  C('pressure-spike', 'Pressure Spike', 1, 'attack', 'uncommon', 'shard',
    'Deal <b>8</b> damage. Apply <b>2 Cracked</b>.', { dmg: 8, vuln: 2 },
    { text: 'Deal <b>11</b> damage. Apply <b>3 Cracked</b>.', fx: { dmg: 11, vuln: 3 } }),
  C('whalebone', 'Whalebone Club', 2, 'attack', 'common', 'club',
    'Deal <b>15</b> damage.', { dmg: 15 },
    { text: 'Deal <b>20</b> damage.', fx: { dmg: 20 } }),
  C('anchor-drop', 'Anchor Drop', 2, 'attack', 'uncommon', 'anchor',
    'Deal <b>13</b> damage. Gain <b>6</b> Block.', { dmg: 13, block: 6 },
    { text: 'Deal <b>17</b> damage. Gain <b>9</b> Block.', fx: { dmg: 17, block: 9 } }),
  C('brine-bomb', 'Brine Bomb', 1, 'attack', 'uncommon', 'bomb',
    'Deal <b>6</b> damage to <b>ALL</b> enemies. Apply <b>2 Rot</b> to all.', { dmg: 6, aoe: true, poison: 2 },
    { text: 'Deal <b>9</b> damage to <b>ALL</b> enemies. Apply <b>3 Rot</b> to all.', fx: { dmg: 9, aoe: true, poison: 3 } }),
  C('storm-lantern', 'Storm Lantern', 2, 'attack', 'rare', 'lantern',
    'Deal <b>9</b> damage to <b>ALL</b> enemies. Draw <b>1</b> card.', { dmg: 9, aoe: true, draw: 1 },
    { text: 'Deal <b>13</b> damage to <b>ALL</b> enemies. Draw <b>1</b> card.', fx: { dmg: 13, aoe: true, draw: 1 } }),
  C('siphon-fang', 'Siphon Fang', 1, 'attack', 'uncommon', 'fang',
    'Deal <b>7</b> damage. Heal <b>3</b> HP.', { dmg: 7, heal: 3 },
    { text: 'Deal <b>10</b> damage. Heal <b>5</b> HP.', fx: { dmg: 10, heal: 5 } }),
  C('riptide', 'Riptide Cut', 1, 'attack', 'uncommon', 'wave',
    'Deal <b>6</b> damage. Draw <b>2</b> cards.', { dmg: 6, draw: 2 },
    { text: 'Deal <b>9</b> damage. Draw <b>2</b> cards.', fx: { dmg: 9, draw: 2 } }),
  C('needle-rain', 'Needle Rain', 1, 'attack', 'rare', 'shard',
    'Deal <b>2</b> damage <b>4</b> times.', { dmg: 2, hits: 4 },
    { text: 'Deal <b>3</b> damage <b>4</b> times.', fx: { dmg: 3, hits: 4 } }),
  C('bell-toll', 'Bell Toll', 2, 'attack', 'rare', 'bell',
    'Deal <b>11</b> damage. Gain <b>3 Thorns</b>.', { dmg: 11, thorns: 3 },
    { text: 'Deal <b>15</b> damage. Gain <b>4 Thorns</b>.', fx: { dmg: 15, thorns: 4 } }),
  C('keelbreaker', 'Keelbreaker', 3, 'attack', 'rare', 'anchor',
    'Deal <b>26</b> damage.', { dmg: 26 },
    { text: 'Deal <b>34</b> damage.', fx: { dmg: 34 } }),

  // ---- skills ----
  C('bulkhead', 'Bulkhead', 2, 'skill', 'common', 'shield',
    'Gain <b>13</b> Block.', { block: 13 },
    { text: 'Gain <b>18</b> Block.', fx: { block: 18 } }),
  C('tide-chart', 'Tide Chart', 1, 'skill', 'common', 'chart',
    'Draw <b>3</b> cards.', { draw: 3 },
    { text: 'Draw <b>4</b> cards.', fx: { draw: 4 } }),
  C('oil-slick', 'Oil Slick', 1, 'skill', 'uncommon', 'oil',
    'Apply <b>2 Dimmed</b> to <b>ALL</b> enemies.', { weak: 2, aoe: true },
    { text: 'Apply <b>3 Dimmed</b> to <b>ALL</b> enemies.', fx: { weak: 3, aoe: true } }),
  C('barnacle-armor', 'Barnacle Armor', 1, 'skill', 'uncommon', 'shield',
    'Gain <b>8</b> Block and <b>2 Thorns</b>.', { block: 8, thorns: 2 },
    { text: 'Gain <b>11</b> Block and <b>3 Thorns</b>.', fx: { block: 11, thorns: 3 } }),
  C('second-wind', 'Second Wind', 0, 'skill', 'uncommon', 'wave',
    'Gain <b>2 Energy</b>. <b>Exhaust</b>.', { energy: 2, exhaust: true },
    { text: 'Gain <b>3 Energy</b>. <b>Exhaust</b>.', fx: { energy: 3, exhaust: true } }),
  C('deep-breath', 'Deep Breath', 1, 'skill', 'uncommon', 'heart',
    'Heal <b>7</b> HP. <b>Exhaust</b>.', { heal: 7, exhaust: true },
    { text: 'Heal <b>11</b> HP. <b>Exhaust</b>.', fx: { heal: 11, exhaust: true } }),
  C('net-snare', 'Net Snare', 1, 'skill', 'common', 'net',
    'Apply <b>2 Cracked</b> and <b>1 Dimmed</b>.', { vuln: 2, weak: 1 },
    { text: 'Apply <b>3 Cracked</b> and <b>2 Dimmed</b>.', fx: { vuln: 3, weak: 2 } }),
  C('pressure-valve', 'Pressure Valve', 1, 'skill', 'common', 'gear',
    'Gain <b>6</b> Block. Draw <b>1</b> card.', { block: 6, draw: 1 },
    { text: 'Gain <b>9</b> Block. Draw <b>1</b> card.', fx: { block: 9, draw: 1 } }),
  C('salvage', 'Salvage Dive', 0, 'skill', 'uncommon', 'coins',
    'Gain <b>18 gold</b>. Draw <b>1</b> card. <b>Exhaust</b>.', { gold: 18, draw: 1, exhaust: true },
    { text: 'Gain <b>30 gold</b>. Draw <b>1</b> card. <b>Exhaust</b>.', fx: { gold: 30, draw: 1, exhaust: true } }),
  C('mirror-polish', 'Mirror Polish', 1, 'skill', 'rare', 'eye',
    'Double your Block. Draw <b>1</b> card.', { doubleBlock: true, draw: 1 },
    { text: 'Double your Block. Draw <b>2</b> cards.', fx: { doubleBlock: true, draw: 2 } }),
  C('anchor-chain', 'Anchor Chain', 1, 'skill', 'uncommon', 'anchor',
    'Enemy loses <b>2 Pressure</b>. Gain <b>5</b> Block.', { strDown: 2, block: 5 },
    { text: 'Enemy loses <b>3 Pressure</b>. Gain <b>8</b> Block.', fx: { strDown: 3, block: 8 } }),
  C('flare', 'Signal Flare', 0, 'skill', 'common', 'lantern',
    'Apply <b>1 Cracked</b> to <b>ALL</b> enemies. Draw <b>1</b>.', { vuln: 1, aoe: true, draw: 1 },
    { text: 'Apply <b>2 Cracked</b> to <b>ALL</b> enemies. Draw <b>1</b>.', fx: { vuln: 2, aoe: true, draw: 1 } }),

  // ---- powers ----
  C('furnace-heart', 'Furnace Heart', 1, 'power', 'uncommon', 'heart',
    'Gain <b>2 Pressure</b> (your attacks deal +2).', { str: 2 },
    { text: 'Gain <b>3 Pressure</b> (your attacks deal +3).', fx: { str: 3 } }),
  C('plated-coat', 'Plated Coat', 1, 'power', 'uncommon', 'shield',
    'Gain <b>3 Plating</b> (Block each turn).', { plating: 3 },
    { text: 'Gain <b>5 Plating</b> (Block each turn).', fx: { plating: 5 } }),
  C('rot-lantern', 'Rot Lantern', 1, 'power', 'rare', 'lantern',
    'At the start of your turn, apply <b>2 Rot</b> to <b>ALL</b> enemies.', { rotAura: 2 },
    { text: 'At the start of your turn, apply <b>3 Rot</b> to <b>ALL</b> enemies.', fx: { rotAura: 3 } }),
  C('tide-engine', 'Tide Engine', 2, 'power', 'rare', 'gear',
    'Gain <b>1 extra Energy</b> every turn.', { energyPerTurn: 1 },
    { cost: 1, text: 'Gain <b>1 extra Energy</b> every turn.', fx: { energyPerTurn: 1 } }),
  C('thorn-reef', 'Thorn Reef', 1, 'power', 'uncommon', 'thorn',
    'Gain <b>3 Thorns</b> (attackers take 3).', { thorns: 3 },
    { text: 'Gain <b>5 Thorns</b> (attackers take 5).', fx: { thorns: 5 } }),
  C('biolume', 'Biolume Mantle', 2, 'power', 'rare', 'eye',
    'Draw <b>1 extra card</b> every turn.', { drawPerTurn: 1 },
    { cost: 1, text: 'Draw <b>1 extra card</b> every turn.', fx: { drawPerTurn: 1 } }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = ['hook', 'hook', 'hook', 'hook', 'hook', 'patch', 'patch', 'patch', 'patch', 'swing'];
export const REWARD_POOL = CARDS.filter((c) => !STARTER_DECK.includes(c.id)).map((c) => c.id);

/** A deck entry: a card id plus whether the forge upgraded it. */
export function makeCard(id, upgraded = false) {
  return { uid: Math.random().toString(36).slice(2, 9), id, upgraded };
}

/** Resolve a deck entry to its playable face (upgraded values applied). */
export function faceOf(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.upgraded || !base.up) return { ...base, upgraded: false };
  return {
    ...base,
    cost: base.up.cost ?? base.cost,
    text: base.up.text ?? base.text,
    fx: base.up.fx ?? base.fx,
    upgraded: true,
  };
}

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', motif: 'gear', text: 'Start each combat with 6 Block.' },
  { id: 'oil-flask', name: 'Everfull Oil Flask', motif: 'flask', text: 'Heal 4 HP after every victory.' },
  { id: 'lucky-barnacle', name: 'Lucky Barnacle', motif: 'shield', text: 'Gain 25% more gold from battles.' },
  { id: 'pressure-gauge', name: 'Pressure Gauge', motif: 'eye', text: 'Your first attack each combat deals +4.' },
  { id: 'kelp-charm', name: 'Kelp Charm', motif: 'thorn', text: 'Start each combat with 2 Thorns.' },
  { id: 'tide-pearl', name: 'Tide Pearl', motif: 'wave', text: 'Draw 1 extra card on turn one.' },
  { id: 'iron-lung', name: 'Iron Lung', motif: 'heart', text: '+12 Max HP, and heal 12 now.' },
  { id: 'bell-clapper', name: 'Bell Clapper', motif: 'bell', text: 'Enemies start combat with 1 Cracked.' },
];

export const TONICS = [
  { id: 'tonic-heal', name: 'Mending Tonic', text: 'Heal 14 HP.', fx: { heal: 14 } },
  { id: 'tonic-fire', name: 'Ember Tonic', text: 'Deal 16 damage to an enemy.', fx: { dmg: 16, targeted: true } },
  { id: 'tonic-block', name: 'Iron Tonic', text: 'Gain 14 Block.', fx: { block: 14 } },
  { id: 'tonic-energy', name: 'Spark Tonic', text: 'Gain 2 Energy and draw 2.', fx: { energy: 2, draw: 2 } },
];

export const STATUS_INFO = {
  str: { label: 'Pressure', icon: 'strength', good: true, hint: 'Attacks deal +N damage' },
  plating: { label: 'Plating', icon: 'plating', good: true, hint: 'Gain N Block each turn' },
  thorns: { label: 'Thorns', icon: 'thorn', good: true, hint: 'Attackers take N damage' },
  rotAura: { label: 'Rot Aura', icon: 'drop', good: true, hint: 'Applies Rot each turn' },
  energyPerTurn: { label: 'Tide Engine', icon: 'flame', good: true, hint: '+N Energy each turn' },
  drawPerTurn: { label: 'Biolume', icon: 'draw', good: true, hint: 'Draw +N each turn' },
  poison: { label: 'Rot', icon: 'drop', good: false, hint: 'Loses N HP each turn, then -1' },
  vuln: { label: 'Cracked', icon: 'crack', good: false, hint: 'Takes 50% more attack damage' },
  weak: { label: 'Dimmed', icon: 'dim', good: false, hint: 'Attacks deal 25% less' },
};
