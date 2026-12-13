// art.js — every picture in Lanterndeep is drawn here as inline SVG:
// the keeper, the creatures of the drowned light, card art and UI icons.
// No image files, no fonts, no network: shapes and gradients only.

const G = (id, stops) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
  stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('') +
  `</linearGradient>`;

/** Small bold UI icons, drawn on a 24x24 grid. */
export function icon(name) {
  const paths = {
    sword: '<path d="M4 20 L16.5 7.5 M14 4 l6 6 -3.5 1 L15 7.5 Z M5 15 l4 4 M3 21 l2.5-2.5" stroke="#ffd9d2" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    shield: '<path d="M12 2.5 L20 5.5 V12 C20 17.5 16.5 20.5 12 22 C7.5 20.5 4 17.5 4 12 V5.5 Z" fill="#3d7ea6" stroke="#bfe6ff" stroke-width="1.6"/>',
    heart: '<path d="M12 21 C5 15.5 2.5 11.5 2.5 7.8 C2.5 4.6 5 2.5 7.8 2.5 C9.7 2.5 11.2 3.6 12 5 C12.8 3.6 14.3 2.5 16.2 2.5 C19 2.5 21.5 4.6 21.5 7.8 C21.5 11.5 19 15.5 12 21Z" fill="#ff6b57"/>',
    coin: '<circle cx="12" cy="12" r="9" fill="#ffc95e" stroke="#b96f12" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="#b96f12" stroke-width="1.8"/>',
    flame: '<path d="M12 2 C14 7 19 9.5 19 15 A7 7 0 1 1 5 15 C5 10 9 8 10 4.5 C11 6.5 12 7.5 12.8 8 C12.4 6 12.2 4 12 2Z" fill="#ffb03a"/>',
    drop: '<path d="M12 2.5 C12 2.5 5 10.5 5 15.5 A7 7 0 0 0 19 15.5 C19 10.5 12 2.5 12 2.5Z" fill="#7ed957"/>',
    crack: '<path d="M13 2 L7 10 L12 11 L6 22 L17 9 L12 8 L16 2 Z" fill="#ffb3a3"/>',
    dim: '<circle cx="12" cy="12" r="6" fill="#8f7bd8"/><path d="M12 1.5 v3 M12 19.5 v3 M1.5 12 h3 M19.5 12 h3" stroke="#8f7bd8" stroke-width="2.2" stroke-linecap="round"/>',
    thorn: '<path d="M12 22 V8 M12 14 C9 12 6 12 3.5 13 C5 9.5 8.5 8 12 9 M12 11 C15 9 18 9 20.5 10 C19 6.5 15.5 5 12 6 M12 8 C11 5.5 11.5 3 12 1.5 C13.5 3.5 13.8 6 12 8Z" fill="#3ecf8e"/>',
    plating: '<path d="M4 8 L12 3 L20 8 V16 L12 21 L4 16 Z" fill="#9fd8ff" opacity=".9"/><path d="M4 8 L12 13 L20 8 M12 13 V21" stroke="#2c5a75" stroke-width="1.8" fill="none"/>',
    strength: '<path d="M12 21 V9 M5.5 14.5 L12 8 L18.5 14.5 M12 8 V3" stroke="#ffc95e" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    skull: '<path d="M12 2.5 A8 8 0 0 1 20 10.5 C20 14 18.5 15.5 17.5 16.5 V20 H6.5 V16.5 C5.5 15.5 4 14 4 10.5 A8 8 0 0 1 12 2.5Z" fill="#e8dcc0"/><circle cx="8.6" cy="11" r="2.1" fill="#223038"/><circle cx="15.4" cy="11" r="2.1" fill="#223038"/>',
    bell: '<path d="M12 3 a7 7 0 0 1 7 7 c0 4 1.5 5.5 2.5 6.5 H2.5 C3.5 15.5 5 14 5 10 a7 7 0 0 1 7-7Z" fill="#c9963c"/><circle cx="12" cy="19.5" r="2.4" fill="#8a6a2f"/>',
    star: '<path d="M12 2 L14.7 8.6 L21.8 9.3 L16.4 13.9 L18 20.8 L12 17.1 L6 20.8 L7.6 13.9 L2.2 9.3 L9.3 8.6 Z" fill="#ffc95e"/>',
    wave: '<path d="M2 15 C6 9 10 9 13 14 C16 19 20 18 22 13 M2 20 C6 14 10 14 13 19" stroke="#7fd4e6" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    lantern: '<rect x="7" y="6" width="10" height="13" rx="2.5" fill="#ffc95e" stroke="#8a6a2f" stroke-width="1.8"/><path d="M9.5 6 a2.5 3 0 0 1 5 0 M12 19 v2.5" stroke="#8a6a2f" stroke-width="2" fill="none"/><circle cx="12" cy="12.5" r="3" fill="#fff3c4"/>',
    cards: '<rect x="3" y="6" width="12" height="16" rx="2" transform="rotate(-9 9 14)" fill="#105263" stroke="#c9963c" stroke-width="1.6"/><rect x="10" y="3" width="12" height="16" rx="2" transform="rotate(8 16 11)" fill="#f4e8cf" stroke="#8a6a2f" stroke-width="1.6"/>',
    map: '<path d="M3 5 L9 3 L15 5.5 L21 3.5 V19 L15 21 L9 18.5 L3 20.5 Z" fill="#e8d9b4"/><path d="M9 3 V18.5 M15 5.5 V21" stroke="#8a6a2f" stroke-width="1.6"/><circle cx="12" cy="11" r="2.2" fill="#ff6b57"/>',
    camp: '<path d="M12 3 L22 20 H2 Z" fill="#2a7d5f"/><path d="M12 11 L16.5 20 H7.5 Z" fill="#0b3d4a"/><circle cx="12" cy="16.5" r="2" fill="#ffc95e"/>',
    shop: '<path d="M4 9 L5.5 3.5 H18.5 L20 9 A3.2 3.2 0 0 1 13.8 9.6 A3.4 3.4 0 0 1 7 9.4 A3.2 3.2 0 0 1 4 9Z" fill="#ff8f6b"/><path d="M5.5 12.5 V21 H18.5 V12.5" fill="#f4e8cf"/><rect x="9.5" y="15" width="5" height="6" fill="#8a6a2f"/>',
    event: '<circle cx="12" cy="12" r="10" fill="#7a4fb0"/><path d="M9.5 9.2 A2.8 2.8 0 1 1 12 12.4 V14.5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.5" fill="#fff"/>',
    chest: '<rect x="3" y="9" width="18" height="11" rx="2" fill="#8a5a2b"/><path d="M3 9 a9 6 0 0 1 18 0 Z" fill="#a06a33"/><rect x="10.4" y="8" width="3.2" height="6" rx="1" fill="#ffc95e"/>',
    elite: '<path d="M4 20 L6 7 L10 12 L12 4 L14 12 L18 7 L20 20 Z" fill="#ffc95e" stroke="#b96f12" stroke-width="1.4"/>',
    boss: '<path d="M12 2 C15 6 20 7 20 13 A8 8 0 1 1 4 13 C4 7 9 6 12 2Z" fill="#ff6b57"/><circle cx="9" cy="13" r="1.8" fill="#2c0f14"/><circle cx="15" cy="13" r="1.8" fill="#2c0f14"/>',
    tonic: '<path d="M10 2.5 h4 v4 l2.6 4.2 c1.6 2.6 2.4 4.6 2.4 6.6 A7 7 0 1 1 5 17.3 c0-2 .8-4 2.4-6.6 L10 6.5 Z" fill="#3ecf8e" opacity=".92"/><rect x="9" y="1.5" width="6" height="3" rx="1" fill="#8a6a2f"/>',
    draw: '<rect x="4" y="4" width="13" height="17" rx="2" fill="#f4e8cf" stroke="#8a6a2f" stroke-width="1.6"/><path d="M8 9 h5 M8 13 h5" stroke="#8a6a2f" stroke-width="1.8" stroke-linecap="round"/>',
    gear: '<circle cx="12" cy="12" r="6.5" fill="#c9963c"/><circle cx="12" cy="12" r="2.8" fill="#072633"/>' +
      Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<rect x="${9.8 + Math.cos(a) * 8.4}" y="${9.8 + Math.sin(a) * 8.4}" width="4.4" height="4.4" rx="1.2" fill="#c9963c"/>`; }).join(''),
    flask: '<path d="M10 3 h4 v4.5 l3 5.5 c1.4 2.5 2 4.3 2 6 A7 7 0 1 1 5 19 c0-1.7.6-3.5 2-6 l3-5.5Z" fill="#3ecf8e"/><rect x="9" y="1.8" width="6" height="3" rx="1" fill="#8a6a2f"/>',
    eye: '<path d="M2 12 C6 5.5 18 5.5 22 12 C18 18.5 6 18.5 2 12Z" fill="#f4e8cf"/><circle cx="12" cy="12" r="4.4" fill="#7a4fb0"/><circle cx="12" cy="12" r="2" fill="#1d1428"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.star}</svg>`;
}

/** Card art: a small painted scene per motif, tinted by card type. */
export function cardArt(motif, type) {
  const skies = {
    attack: ['#7a2a20', '#c65a3a', '#ffb03a'],
    skill: ['#0b3d4a', '#17708c', '#7fd4e6'],
    power: ['#2c1a4d', '#5b3a99', '#b388ff'],
  };
  const [deep, mid, glow] = skies[type] || skies.skill;
  const uid = motif + type;
  const motifs = {
    hook: '<path d="M60 12 V58 a20 20 0 1 1 -20 -20" stroke="#f4e8cf" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M40 38 l-9 -13 16 3Z" fill="#ffc95e"/>',
    shield: '<path d="M60 8 L96 22 V52 C96 76 80 90 60 98 C40 90 24 76 24 52 V22 Z" fill="#9fd8ff" opacity=".92"/><path d="M60 20 L84 30 V52 C84 69 73 80 60 86 C47 80 36 69 36 52 V30 Z" fill="#2c6a8c"/>',
    wave: '<path d="M6 66 C26 40 44 40 60 62 C76 84 96 80 114 52 L114 104 L6 104Z" fill="#7fd4e6" opacity=".9"/><path d="M6 84 C26 62 44 62 60 80 C76 98 96 94 114 72 L114 104 L6 104Z" fill="#cfeef2"/>',
    lantern: '<circle cx="60" cy="52" r="34" fill="#ffe9a8" opacity=".35"/><rect x="42" y="26" width="36" height="52" rx="8" fill="#ffc95e" stroke="#8a6a2f" stroke-width="4"/><circle cx="60" cy="52" r="13" fill="#fff6d8"/><path d="M50 26 a10 12 0 0 1 20 0 M60 78 v12" stroke="#8a6a2f" stroke-width="5" fill="none"/>',
    anchor: '<circle cx="60" cy="18" r="9" fill="none" stroke="#f4e8cf" stroke-width="6"/><path d="M60 27 V88 M34 44 H86 M22 66 a38 30 0 0 0 76 0 M22 66 l-4 -16 M22 66 l15 -7 M98 66 l4 -16 M98 66 l-15 -7" stroke="#f4e8cf" stroke-width="7" fill="none" stroke-linecap="round"/>',
    eel: '<path d="M14 78 C36 40 58 92 82 52 C92 36 102 34 108 40" stroke="#3ecf8e" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="104" cy="38" r="11" fill="#3ecf8e"/><circle cx="107" cy="35" r="3" fill="#072633"/><path d="M30 58 l-8 -14 M52 70 l-6 -15 M76 58 l-4 -15" stroke="#ffc95e" stroke-width="4" stroke-linecap="round"/>',
    bomb: '<circle cx="58" cy="64" r="32" fill="#223038"/><circle cx="46" cy="52" r="9" fill="#5d8b96"/><path d="M74 38 C82 26 92 24 100 28" stroke="#c9963c" stroke-width="5" fill="none"/><path d="M100 16 l3 8 8-2 -6 6 6 5 -9 0 -2 8 -4-7 -8 2 5-7 -6-5 9-1Z" fill="#ffc95e"/>',
    saw: '<circle cx="60" cy="54" r="30" fill="#ff8f6b"/><circle cx="60" cy="54" r="11" fill="#7a2a20"/>' +
      Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; const x = 60 + Math.cos(a) * 40, y = 54 + Math.sin(a) * 40; return `<path d="M${60 + Math.cos(a) * 28} ${54 + Math.sin(a) * 28} L${x} ${y} L${60 + Math.cos(a + .4) * 28} ${54 + Math.sin(a + .4) * 28}Z" fill="#ffb3a3"/>`; }).join(''),
    shard: '<path d="M60 6 L82 62 L60 100 L38 62Z" fill="#bfe6ff"/><path d="M60 6 L70 62 L60 100 L50 62Z" fill="#7fd4e6"/><path d="M24 40 L40 74 L24 94 L12 66Z M96 40 L108 66 L96 94 L80 74Z" fill="#9fd8ff" opacity=".8"/>',
    fang: '<path d="M34 10 C40 44 48 74 66 98 C58 62 58 34 66 10Z" fill="#f4e8cf"/><path d="M78 14 C82 40 88 62 100 80 C94 50 94 30 98 14Z" fill="#e8d9b4"/><circle cx="60" cy="18" r="7" fill="#ff6b57"/>',
    net: '<path d="M18 14 L102 14 L88 96 L32 96Z" fill="none" stroke="#f4e8cf" stroke-width="4"/>' +
      [30, 46, 62, 78].map((x) => `<path d="M${x} 14 L${x - 6} 96" stroke="#cfeef2" stroke-width="2.4"/>`).join('') +
      [34, 54, 74].map((y) => `<path d="M${22 - (y - 34) / 9} ${y} L${98 + (y - 34) / 9} ${y}" stroke="#cfeef2" stroke-width="2.4"/>`).join(''),
    chart: '<rect x="16" y="16" width="88" height="74" rx="6" fill="#f4e8cf"/><path d="M28 72 C44 52 58 66 72 40" stroke="#b23a2a" stroke-width="4" fill="none" stroke-dasharray="7 6"/><circle cx="28" cy="72" r="6" fill="#1d6e8c"/><path d="M72 30 l10 10 M82 30 L72 40" stroke="#b23a2a" stroke-width="5" stroke-linecap="round"/>',
    oil: '<path d="M60 8 C60 8 30 46 30 68 A30 30 0 0 0 90 68 C90 46 60 8 60 8Z" fill="#2c1a4d"/><ellipse cx="48" cy="62" rx="9" ry="15" fill="#b388ff" opacity=".75" transform="rotate(-18 48 62)"/>',
    heart: '<path d="M60 96 C30 72 18 54 18 36 C18 20 30 10 43 10 C52 10 58 15 60 20 C62 15 68 10 77 10 C90 10 102 20 102 36 C102 54 90 72 60 96Z" fill="#ff6b57"/><path d="M34 34 a12 10 0 0 1 10 -12" stroke="#ffd9d2" stroke-width="6" fill="none" stroke-linecap="round"/>',
    gear: '<circle cx="60" cy="54" r="24" fill="#c9963c"/><circle cx="60" cy="54" r="10" fill="#072633"/>' +
      Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<rect x="${54 + Math.cos(a) * 30}" y="${48 + Math.sin(a) * 30}" width="12" height="12" rx="3" fill="#c9963c" transform="rotate(${i * 45} ${60 + Math.cos(a) * 30} ${54 + Math.sin(a) * 30})"/>`; }).join(''),
    thorn: '<path d="M60 100 V34 M60 62 C44 56 30 58 18 66 C26 48 42 42 60 48 M60 48 C76 42 90 44 102 52 C94 34 78 28 60 34 M60 34 C54 20 56 10 60 2 C66 12 67 24 60 34Z" fill="#3ecf8e"/>',
    bell: '<path d="M60 14 a30 30 0 0 1 30 30 c0 18 6 24 10 28 H20 c4-4 10-10 10-28 a30 30 0 0 1 30-30Z" fill="#c9963c"/><circle cx="60" cy="86" r="9" fill="#8a6a2f"/><path d="M40 40 a22 20 0 0 1 12 -16" stroke="#ffe9a8" stroke-width="6" fill="none" stroke-linecap="round"/>',
    club: '<path d="M44 100 L78 22 a14 14 0 1 1 18 10 L66 104Z" fill="#e8d9b4"/><path d="M58 66 l14 -6 M66 46 l14 -6" stroke="#8a6a2f" stroke-width="5" stroke-linecap="round"/>',
    coins: '<circle cx="42" cy="70" r="24" fill="#ffc95e" stroke="#b96f12" stroke-width="4"/><circle cx="80" cy="56" r="24" fill="#ffd97a" stroke="#b96f12" stroke-width="4"/><circle cx="62" cy="34" r="20" fill="#ffe9a8" stroke="#b96f12" stroke-width="4"/>',
    eye: '<path d="M8 54 C30 24 90 24 112 54 C90 84 30 84 8 54Z" fill="#f4e8cf"/><circle cx="60" cy="54" r="20" fill="#7a4fb0"/><circle cx="60" cy="54" r="9" fill="#1d1428"/><circle cx="66" cy="47" r="4" fill="#fff"/>',
    flask: '<path d="M50 12 h20 v22 l18 34 c6 12 -2 26 -16 26 H48 c-14 0 -22 -14 -16 -26 l18 -34Z" fill="#3ecf8e" opacity=".9"/><circle cx="52" cy="72" r="6" fill="#c6f26d"/><circle cx="70" cy="82" r="4.5" fill="#c6f26d"/><rect x="46" y="6" width="28" height="10" rx="3" fill="#8a6a2f"/>',
  };
  return `<svg viewBox="0 0 120 104" preserveAspectRatio="xMidYMid slice">
    <defs>${G('sky' + uid, [[0, glow], [.45, mid], [1, deep]])}</defs>
    <rect width="120" height="104" fill="url(#sky${uid})"/>
    <circle cx="98" cy="18" r="4" fill="#ffffff" opacity=".5"/><circle cx="16" cy="30" r="3" fill="#ffffff" opacity=".4"/>
    <circle cx="104" cy="84" r="5" fill="#ffffff" opacity=".3"/>
    ${motifs[motif] || motifs.lantern}</svg>`;
}

/** The keeper: brass diving helm, oilskin coat, the last lantern. */
export function heroArt() {
  return `<svg viewBox="0 0 240 300" role="img" aria-label="The lantern keeper">
  <defs>${G('coat', [[0, '#2a7d8c'], [1, '#0e4256']])}${G('brass', [[0, '#ffd97a'], [1, '#9a6a1e']])}
  ${G('glass', [[0, '#bfe9f2'], [1, '#2c6a8c']])}</defs>
  <ellipse cx="120" cy="288" rx="74" ry="12" fill="#000" opacity=".35"/>
  <path d="M84 150 C70 210 66 252 72 286 L104 286 C102 246 104 210 112 182 L128 182 C136 210 138 246 136 286 L168 286 C174 252 170 210 156 150Z" fill="#173c4a"/>
  <path d="M72 286 h34 v10 H66Z M134 286 h34 l6 10 h-40Z" fill="#5a3d1a"/>
  <path d="M70 96 C60 150 62 196 76 224 L164 224 C178 196 180 150 170 96 C150 82 90 82 70 96Z" fill="url(#coat)"/>
  <path d="M70 96 C90 82 150 82 170 96 L166 122 C144 110 96 110 74 122Z" fill="#c9963c"/>
  <rect x="112" y="118" width="16" height="106" rx="6" fill="#0a2f3d"/>
  <circle cx="120" cy="142" r="5" fill="#ffc95e"/><circle cx="120" cy="168" r="5" fill="#ffc95e"/><circle cx="120" cy="194" r="5" fill="#ffc95e"/>
  <rect x="74" y="206" width="92" height="15" rx="6" fill="#5a3d1a"/><rect x="108" y="207" width="24" height="13" rx="3" fill="url(#brass)"/>
  <path d="M72 104 C44 128 34 160 40 192 L66 198 C64 168 70 140 84 120Z" fill="#1d5a6e"/>
  <path d="M168 104 C198 122 212 148 210 178 L184 188 C182 160 174 136 158 118Z" fill="#1d5a6e"/>
  <circle cx="52" cy="198" r="14" fill="#c98a5a"/><circle cx="198" cy="186" r="14" fill="#c98a5a"/>
  <g><circle cx="206" cy="222" r="42" fill="#ffc95e" opacity=".28"/>
  <path d="M198 192 a10 12 0 0 1 16 0" stroke="#8a6a2f" stroke-width="5" fill="none"/>
  <rect x="188" y="192" width="36" height="52" rx="9" fill="#ffc95e" stroke="#8a6a2f" stroke-width="4"/>
  <circle cx="206" cy="218" r="13" fill="#fff6d8"/><path d="M206 202 v-6 M206 240 v8" stroke="#8a6a2f" stroke-width="4"/></g>
  <circle cx="120" cy="58" r="47" fill="url(#brass)"/>
  <circle cx="120" cy="58" r="47" fill="none" stroke="#7a5210" stroke-width="3"/>
  <circle cx="120" cy="60" r="33" fill="url(#glass)" stroke="#7a5210" stroke-width="5"/>
  <circle cx="109" cy="56" r="5" fill="#12242c"/><circle cx="131" cy="56" r="5" fill="#12242c"/>
  <path d="M108 74 C114 79 126 79 132 74" stroke="#12242c" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="103" cy="42" rx="12" ry="7" fill="#fff" opacity=".55" transform="rotate(-24 103 42)"/>
  <circle cx="76" cy="58" r="9" fill="url(#brass)" stroke="#7a5210" stroke-width="3"/>
  <circle cx="164" cy="58" r="9" fill="url(#brass)" stroke="#7a5210" stroke-width="3"/>
  <path d="M104 13 a16 10 0 0 1 32 0Z" fill="#8a6a2f"/>
  <path d="M164 40 C196 30 214 44 220 70" stroke="#5d8b96" stroke-width="7" fill="none" stroke-linecap="round"/>
  </svg>`;
}

const eyes = (x1, x2, y, r = 6, c = '#ffe9a8') =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${c}"/>
   <circle cx="${x1}" cy="${y}" r="${r / 2.4}" fill="#12242c"/><circle cx="${x2}" cy="${y}" r="${r / 2.4}" fill="#12242c"/>`;

/** Creature portraits, one original silhouette per kind. */
export function enemyArt(kind) {
  const bodies = {
    crab: `<ellipse cx="120" cy="282" rx="86" ry="12" fill="#000" opacity=".35"/>
      ${[-70, -44, 44, 70].map((dx, i) => `<path d="M${120 + dx} 226 q${dx} 26 ${dx * 1.25} 52" stroke="#a83a2a" stroke-width="13" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M52 196 C30 160 38 118 74 104 C66 140 76 162 96 174Z M188 196 C210 160 202 118 166 104 C174 140 164 162 144 174Z" fill="#c65a3a"/>
      <circle cx="66" cy="104" r="30" fill="#e06a44"/><circle cx="174" cy="104" r="30" fill="#e06a44"/>
      <path d="M66 78 l14 22 -22 4Z M174 78 l-14 22 22 4Z" fill="#f4e8cf"/>
      <ellipse cx="120" cy="196" rx="82" ry="58" fill="#d95436"/>
      <ellipse cx="120" cy="182" rx="66" ry="42" fill="#e8704c"/>
      <path d="M64 176 q56 -26 112 0 M74 206 q46 -20 92 0" stroke="#a83a2a" stroke-width="6" fill="none"/>
      <path d="M104 150 v-26 M136 150 v-26" stroke="#a83a2a" stroke-width="7" stroke-linecap="round"/>
      ${eyes(104, 136, 118, 11)}
      <path d="M96 222 q24 14 48 0" stroke="#7a2a20" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    eel: `<ellipse cx="120" cy="282" rx="70" ry="11" fill="#000" opacity=".35"/>
      <path d="M52 284 C40 210 96 196 88 140 C82 96 116 74 142 92" stroke="#1d8c6e" stroke-width="46" fill="none" stroke-linecap="round"/>
      <path d="M52 284 C40 210 96 196 88 140 C82 96 116 74 142 92" stroke="#3ecf8e" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M66 238 q-26 -6 -34 -30 M78 188 q-28 0 -40 -20 M96 128 q-26 -8 -30 -32" stroke="#ffc95e" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="152" cy="92" r="34" fill="#3ecf8e"/>
      <path d="M176 104 q22 8 12 22 q-14 8 -26 -4Z" fill="#2aab77"/>
      ${eyes(140, 166, 84, 8)}
      <path d="M150 116 l5 12 6 -11 6 11 5 -12" stroke="#f4e8cf" stroke-width="4" fill="none" stroke-linejoin="round"/>
      <circle cx="120" cy="44" r="17" fill="#ffc95e" opacity=".35"/><circle cx="120" cy="44" r="9" fill="#ffe9a8"/>
      <path d="M128 62 q10 14 18 20" stroke="#1d8c6e" stroke-width="6" fill="none"/>`,
    brute: `<ellipse cx="120" cy="286" rx="82" ry="12" fill="#000" opacity=".35"/>
      <path d="M58 286 L66 168 C68 110 92 74 120 74 C148 74 172 110 174 168 L182 286Z" fill="#4a5d6e"/>
      <path d="M66 168 C68 110 92 74 120 74 C148 74 172 110 174 168 L176 214 C140 196 100 196 64 214Z" fill="#5d7488"/>
      ${[[88, 120, 17], [140, 104, 13], [156, 150, 15], [82, 168, 12], [122, 196, 14], [102, 238, 16], [150, 240, 12]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c9b8a3"/><circle cx="${x}" cy="${y}" r="${r / 2}" fill="#8a7a63"/>`).join('')}
      <path d="M60 190 C34 206 26 240 36 268 L64 262 C60 236 64 214 74 202Z M180 190 C206 206 214 240 204 268 L176 262 C180 236 176 214 166 202Z" fill="#3d4f5e"/>
      ${eyes(102, 138, 140, 8, '#ff8f6b')}
      <path d="M94 176 q26 -12 52 0 l-6 14 h-40Z" fill="#223038"/>
      <path d="M104 178 l4 10 5 -9 5 9 5 -9 5 9 4 -10" stroke="#f4e8cf" stroke-width="3.5" fill="none"/>`,
    jelly: `<ellipse cx="120" cy="284" rx="66" ry="10" fill="#000" opacity=".3"/>
      ${[-52, -30, -8, 14, 36, 54].map((dx, i) => `<path d="M${120 + dx} 168 q${i % 2 ? 16 : -16} 44 0 88 q${i % 2 ? -12 : 12} 30 ${dx / 6} 34" stroke="#b388ff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}
      <path d="M40 170 C40 96 76 52 120 52 C164 52 200 96 200 170 C178 152 160 176 140 160 C124 148 116 148 100 160 C80 176 62 152 40 170Z" fill="#8f6bd8"/>
      <path d="M58 150 C60 100 86 68 120 66 C154 68 180 100 182 150 C160 132 146 152 128 140 C112 130 104 140 88 148 C74 155 66 156 58 150Z" fill="#b388ff"/>
      <circle cx="96" cy="96" r="9" fill="#e4d4ff" opacity=".8"/><circle cx="146" cy="112" r="6" fill="#e4d4ff" opacity=".7"/>
      ${eyes(102, 138, 122, 9, '#fff')}
      <ellipse cx="120" cy="146" rx="11" ry="14" fill="#2c1a4d"/>
      <circle cx="120" cy="40" r="10" fill="#ffe9a8"/><path d="M120 50 v14" stroke="#8f6bd8" stroke-width="5"/>`,
    squid: `<ellipse cx="120" cy="284" rx="72" ry="11" fill="#000" opacity=".35"/>
      ${[-58, -34, -10, 14, 38, 60].map((dx, i) => `<path d="M${120 + dx} 206 q${i % 2 ? 20 : -20} 40 ${dx / 3} 78" stroke="#c65a7a" stroke-width="13" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M120 22 C160 60 178 116 172 176 C170 206 150 222 120 222 C90 222 70 206 68 176 C62 116 80 60 120 22Z" fill="#d96a8c"/>
      <path d="M120 40 C148 72 160 118 156 168 C138 150 102 150 84 168 C80 118 92 72 120 40Z" fill="#e88bab"/>
      <circle cx="120" cy="96" r="27" fill="#8a6a2f"/><circle cx="120" cy="96" r="19" fill="#c9963c"/><circle cx="120" cy="96" r="9" fill="#223038"/>
      ${Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<rect x="${114 + Math.cos(a) * 32}" y="${90 + Math.sin(a) * 32}" width="12" height="12" rx="3" fill="#c9963c"/>`; }).join('')}
      ${eyes(92, 148, 156, 9)}
      <path d="M104 188 q16 10 32 0" stroke="#7a2a44" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    wraith: `<ellipse cx="120" cy="284" rx="60" ry="10" fill="#000" opacity=".3"/>
      <path d="M120 30 C164 30 190 74 188 140 L196 268 L164 238 L140 272 L118 240 L94 272 L72 238 L44 268 L52 140 C50 74 76 30 120 30Z" fill="#175263"/>
      <path d="M120 48 C152 48 172 84 170 140 L176 232 L152 206 L132 236 L116 208 L96 236 L76 206 L60 232 L68 140 C66 84 88 48 120 48Z" fill="#1d6e7d"/>
      ${[-40, -16, 10, 34].map((dx) => `<path d="M${120 + dx} 60 q-8 90 4 168" stroke="#3ecf8e" stroke-width="7" fill="none" opacity=".65" stroke-linecap="round"/>`).join('')}
      <ellipse cx="120" cy="112" rx="34" ry="42" fill="#072633"/>
      ${eyes(106, 134, 106, 8, '#7df0ae')}
      <ellipse cx="120" cy="140" rx="9" ry="15" fill="#03101a"/>
      <path d="M56 150 C34 168 28 196 38 220 L62 212 C58 190 62 170 72 158Z M184 150 C206 168 212 196 202 220 L178 212 C182 190 178 170 168 158Z" fill="#14424f"/>`,
    urchin: `<ellipse cx="120" cy="280" rx="76" ry="11" fill="#000" opacity=".35"/>
      ${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; const x1 = 120 + Math.cos(a) * 58, y1 = 176 + Math.sin(a) * 58, x2 = 120 + Math.cos(a) * 104, y2 = 176 + Math.sin(a) * 104; return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#3a3f4a" stroke-width="9" stroke-linecap="round"/>`; }).join('')}
      <circle cx="120" cy="176" r="66" fill="#2c313c"/>
      <circle cx="120" cy="176" r="50" fill="#3a4152"/>
      ${[[92, 140], [148, 140], [84, 196], [156, 196], [120, 220]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#ff6b57"/>`).join('')}
      ${eyes(104, 136, 168, 9, '#ff8f6b')}
      <path d="M96 202 q24 -14 48 0" stroke="#f4e8cf" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M104 196 l5 12 6 -10 6 10 5 -12" stroke="#f4e8cf" stroke-width="4" fill="none"/>`,
    husk: `<ellipse cx="120" cy="286" rx="70" ry="11" fill="#000" opacity=".35"/>
      <path d="M78 286 L86 176 L154 176 L162 286Z" fill="#2c3e50"/>
      <path d="M72 96 C64 150 68 196 80 226 L160 226 C172 196 176 150 168 96 C146 84 94 84 72 96Z" fill="#37506b"/>
      <path d="M72 96 C94 84 146 84 168 96 L164 124 C142 112 98 112 76 124Z" fill="#c9963c" opacity=".85"/>
      <path d="M74 108 C46 130 38 162 46 192 L70 196 C68 166 74 140 86 122Z M166 108 C196 126 208 154 204 186 L180 192 C180 162 172 138 156 120Z" fill="#2c4359"/>
      <path d="M196 150 L226 84" stroke="#c9d6de" stroke-width="8" stroke-linecap="round"/>
      <path d="M226 84 l-16 2 8 14Z" fill="#e8f2f7"/>
      <circle cx="120" cy="58" r="42" fill="#9a8a72"/>
      <circle cx="120" cy="60" r="30" fill="#223038"/>
      ${eyes(108, 132, 56, 6, '#7df0ae')}
      <path d="M104 80 q16 8 32 0" stroke="#7df0ae" stroke-width="4" fill="none" opacity=".7"/>
      <path d="M84 30 q36 -22 72 0 l-6 14 q-30 -16 -60 0Z" fill="#223038"/>
      ${[-30, 0, 30].map((dx) => `<path d="M${120 + dx} 150 q-6 34 2 62" stroke="#3ecf8e" stroke-width="6" fill="none" opacity=".6"/>`).join('')}`,
    boiler: `<ellipse cx="120" cy="286" rx="88" ry="12" fill="#000" opacity=".4"/>
      <path d="M40 286 C34 200 52 130 96 104 L150 104 C194 130 210 200 202 286Z" fill="#5d3a2a"/>
      <path d="M56 286 C52 214 66 154 100 130 L146 130 C180 154 192 214 188 286Z" fill="#7a4a30"/>
      <rect x="92" y="52" width="22" height="62" rx="7" fill="#3a3f4a"/><rect x="132" y="40" width="22" height="74" rx="7" fill="#3a3f4a"/>
      <circle cx="103" cy="42" r="13" fill="#cfeef2" opacity=".55"/><circle cx="143" cy="28" r="16" fill="#cfeef2" opacity=".45"/>
      <circle cx="122" cy="196" r="42" fill="#2c1a10"/><circle cx="122" cy="196" r="32" fill="#ff8a3a"/>
      <path d="M122 172 C132 190 140 198 140 212 A18 18 0 1 1 104 212 C104 198 114 190 122 172Z" fill="#ffc95e"/>
      ${eyes(84, 162, 140, 10, '#ffc95e')}
      ${[76, 104, 140, 168].map((x) => `<circle cx="${x}" cy="262" r="6" fill="#c9963c"/>`).join('')}
      <path d="M44 220 C22 232 16 258 26 280 L52 274 C48 252 52 236 60 228Z M200 220 C222 232 228 258 218 280 L192 274 C196 252 192 236 184 228Z" fill="#4a2e20"/>`,
    mother: `<ellipse cx="120" cy="284" rx="78" ry="11" fill="#000" opacity=".35"/>
      ${[-64, -38, -12, 14, 40, 64].map((dx, i) => `<path d="M${120 + dx} 190 q${i % 2 ? 26 : -26} 46 ${dx / 2} 92" stroke="#1d6e5a" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M46 196 C40 110 78 58 120 58 C162 58 200 110 194 196 C166 176 148 200 124 184 C104 172 96 184 76 192 C62 198 52 200 46 196Z" fill="#1d7a63"/>
      <path d="M64 178 C62 116 90 78 120 78 C150 78 178 116 176 178 C154 160 140 180 122 168 C106 158 98 170 84 176 C74 180 68 180 64 178Z" fill="#2aab85"/>
      ${[[88, 108, 12], [150, 96, 9], [128, 140, 8], [76, 146, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9a8" opacity=".9"/>`).join('')}
      ${eyes(102, 138, 126, 9, '#fff')}
      <path d="M98 158 q22 16 44 0" stroke="#0b3d2e" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M106 162 l5 13 6 -11 6 11 5 -13" stroke="#f4e8cf" stroke-width="4" fill="none"/>`,
    bellkeeper: `<ellipse cx="120" cy="288" rx="92" ry="13" fill="#000" opacity=".45"/>
      <path d="M120 26 C176 26 206 84 204 158 L216 284 L178 248 L148 286 L120 252 L92 286 L62 248 L24 284 L36 158 C34 84 64 26 120 26Z" fill="#2c425f"/>
      <path d="M120 44 C164 44 188 94 186 158 L194 252 L164 222 L140 256 L120 228 L100 256 L76 222 L46 252 L54 158 C52 94 76 44 120 44Z" fill="#3a5578"/>
      <path d="M120 58 a44 44 0 0 1 44 44 c0 26 8 34 14 40 H62 c6-6 14-14 14-40 a44 44 0 0 1 44-44Z" fill="#c9963c"/>
      <path d="M120 70 a33 33 0 0 1 33 33 c0 20 6 27 10 31 H77 c4-4 10-11 10-31 a33 33 0 0 1 33-33Z" fill="#e0aa4a"/>
      ${eyes(104, 136, 104, 8, '#ff6b57')}
      <path d="M96 132 q24 -14 48 0" stroke="#5a3d1a" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="120" cy="152" r="12" fill="#8a6a2f"/>
      <path d="M120 142 v-14" stroke="#8a6a2f" stroke-width="6"/>
      <path d="M52 168 C28 190 22 224 34 252 L62 244 C58 218 64 196 76 182Z M188 168 C212 190 218 224 206 252 L178 244 C182 218 176 196 164 182Z" fill="#141e2e"/>
      <circle cx="120" cy="206" r="26" fill="#ffc95e" opacity=".25"/><circle cx="120" cy="206" r="14" fill="#ffe9a8"/>
      ${[-56, 56].map((dx) => `<path d="M${120 + dx} 84 q-10 70 2 140" stroke="#3ecf8e" stroke-width="7" fill="none" opacity=".5"/>`).join('')}`,
  };
  return `<svg viewBox="0 0 240 300" role="img" aria-label="${kind}">${bodies[kind] || bodies.crab}</svg>`;
}
