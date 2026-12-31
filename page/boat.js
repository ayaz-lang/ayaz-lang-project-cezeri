// The boat of Ismail al-Jazari, after the picture and the text in his book: a ruler and his servants below a canopy, four musicians of copper, and below the deck the water that moves them.
// It decides nothing. Every peg on the axle is an order that a script has given, and it lifts an arm at the very moment for which the order was meant.
{
const Round = 2, Lift = .17;
/** Where each musician sits, and who moves his arm: first those of the boat, then those of the show. */
const seats = [
  { x: 152, who: ['copper_flute', 'flute'] },
  { x: 192, who: ['harp', 'bow'] },
  { x: 230, who: ['low_drum', 'stones', 'log', 'drum'] },
  { x: 266, who: ['high_drum', 'sticks', 'rattle', 'drum'] },
];
const Axle = 148, Thick = 7;
const robe = (x, colour, trim, wide = 13) => `<path d="M${x - wide} 122C${x - wide + 1} 104 ${x - 9} 93 ${x} 92C${x + 9} 93 ${x + wide - 1} 104 ${x + wide} 122Z" fill="${colour}"/><path d="M${x} 93V121" stroke="${trim}" stroke-width="1.6"/>`;
const head = (x, y, r, cap) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9a878"/><path d="M${x - r - .6} ${y - 1}A${r + .6} ${r + .6} 0 0 1 ${x + r + .6} ${y - 1}L${x + 1.4} ${y - r * 1.9}H${x - 1.4}Z" fill="${cap}"/><path d="M${x - r - 1} ${y - 1.4}H${x + r + 1}" stroke="#e8c46a" stroke-width="1.6"/>`;
const arm = (seat, x, y, tx, ty, colour) => `<g class="arm" data-seat="${seat}" data-at="${x} ${y}"><path d="M${x} ${y}L${(x + tx) / 2} ${(y + ty) / 2 + 2.5}L${tx} ${ty}" fill="none" stroke="${colour}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${tx}" cy="${ty}" r="2.4" fill="#d9a878"/></g>`;
const tambourine = (seat, x, colour, sleeve, cap) => `<g class="who" data-seat="${seat}">${robe(x, colour, '#e8c46a')}${head(x, 84, 6.4, cap)}<path d="M${x - 4} 99L${x - 12} 108" stroke="${sleeve}" stroke-width="4.4" stroke-linecap="round"/><g class="rim"><circle cx="${x - 15}" cy="101" r="9.5" fill="#efe0bd" stroke="#8f3b28" stroke-width="2.6"/><circle class="skin" cx="${x - 15}" cy="101" r="5.6" fill="#ffe600" opacity="0"/>${[40, 130, 220, 310].map(a => `<circle cx="${x - 15 + 9.5 * Math.cos(a / 57.3)}" cy="${101 + 9.5 * Math.sin(a / 57.3)}" r="1.5" fill="#e8c46a"/>`).join('')}</g>${arm(seat, x + 5, 98, x - 9, 98, sleeve)}</g>`;
const strings = x => [0, 1, 2, 3, 4, 5].map(i => `<path class="string" d="M${x - 15 + i * 2.7} ${79 + i * 5.6}L${x - 13 + i * 2.7} 117" stroke="#e8a765" stroke-width=".9"/>`).join('');
const drawing = `
<g class="bob">
  <path d="M8 66C4 72 8 104 40 122H288C314 116 324 98 330 56C332 52 337 52 336 58C342 112 314 160 262 172H86C36 162 -2 128 2 70C2 62 8 60 8 66Z" fill="#7a4a26"/>
  <path d="M8 74C12 106 28 118 42 122H288C312 116 322 100 329 66" fill="none" stroke="#d9a441" stroke-width="3"/>
  <path d="M44 126H284" stroke="#d9a441" stroke-width="1.4" stroke-dasharray="5 4"/>
  <circle cx="5" cy="64" r="4.5" fill="#d9a441"/><circle cx="333" cy="54" r="4.5" fill="#d9a441"/>

  <rect x="62" y="130" width="222" height="35" rx="6" fill="#120d08" stroke="#d9a441" stroke-width="1.6"/>
  <path d="M66 132H114V141H66Z" fill="#2d6f9e"/><path d="M66 132H114V141H66Z" fill="none" stroke="#c98d4b" stroke-width="1.4"/>
  <path class="fall" d="M110 141V146M96 151C94 156 94 160 95 164" stroke="#7cc6ee" stroke-width="2.4" fill="none" stroke-dasharray="3 2"/>
  <g class="bucket"><path d="M101 144H118L115 152H104Z" fill="#c98d4b"/><path d="M103 146H116" stroke="#7cc6ee" stroke-width="2"/></g>
  <g class="scoop">${Array.from({ length: 8 }, (_, i) => `<path d="M0 0L${(12 * Math.cos(i * .785)).toFixed(1)} ${(12 * Math.sin(i * .785)).toFixed(1)}" stroke="#d9a441" stroke-width="2.2"/><circle cx="${(12 * Math.cos(i * .785)).toFixed(1)}" cy="${(12 * Math.sin(i * .785)).toFixed(1)}" r="2.3" fill="#c98d4b"/>`).join('')}<circle r="3" fill="#d9a441"/></g>
  <path d="M88 ${Axle}H280" stroke="#6b4a2a" stroke-width="3"/>
  <rect x="128" y="${Axle - Thick}" width="150" height="${Thick * 2}" rx="3" fill="#a8743f"/><rect x="128" y="${Axle - Thick + 2}" width="150" height="3" fill="#cf9a5c"/>
  <g class="pegs"></g>
  ${seats.map((s, i) => `<path class="rod" data-seat="${i}" d="M${s.x + 5} 120V${Axle - Thick - 5}M${s.x + 1} ${Axle - Thick - 5}H${s.x + 9}" stroke="#dcdcdc" stroke-width="1.8" stroke-linecap="round"/>`).join('')}

  <path d="M44 122V58M112 122V58" stroke="#d9a441" stroke-width="3.4"/>
  <path d="M38 60C44 40 62 34 78 22C94 34 112 40 118 60Z" fill="#2f6b7a"/><path d="M58 60C60 46 70 36 78 22C86 36 96 46 98 60Z" fill="#b5452f"/><path d="M38 60H118" stroke="#d9a441" stroke-width="3.6"/><circle cx="78" cy="19" r="3.6" fill="#d9a441"/>
  <path d="M62 122V92C62 84 94 84 94 92V122Z" fill="#8f3b28"/>
  ${robe(78, '#3f5fa8', '#e8c46a', 15)}${head(78, 82, 7, '#d9a441')}<path d="M66 112C72 106 84 106 90 112" stroke="#3f5fa8" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${[[53, '#5c8a57', '#b5452f'], [103, '#a8743f', '#2f6b7a']].map(([x, colour, cap]) => `<path d="M${x - 6} 122L${x - 5} 96C${x - 4} 91 ${x + 4} 91 ${x + 5} 96L${x + 6} 122Z" fill="${colour}"/>${head(x, 86, 4.8, cap)}`).join('')}
  <path d="M109 101C112 101 113 104 112 107H107C106 104 107 101 109 101ZM109 101V98" stroke="#e8c46a" stroke-width="1.4" fill="#d9a441"/>

  <g class="who" data-seat="0">${robe(152, '#5c8a57', '#e8c46a')}${head(152, 84, 6.4, '#b5452f')}<g class="arm" data-seat="0" data-at="156 98"><path d="M147 88L128 99" stroke="#e8a765" stroke-width="3.4" stroke-linecap="round"/><path d="M156 98L146 100L139 93" fill="none" stroke="#7fb079" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M149 99L142 101L134 96" fill="none" stroke="#7fb079" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${[0, 1, 2].map(i => `<circle class="breath" cx="127" cy="99" r="2.6" fill="none" stroke="#cfe9ff" stroke-width="1.3" opacity="0"/>`).join('')}</g>
  <g class="who" data-seat="1">${robe(192, '#b5452f', '#e8c46a')}${head(194, 83, 6.4, '#3f5fa8')}${strings(188)}<path d="M171 119C162 100 164 82 174 73C177 71 180 73 178 77" fill="none" stroke="#d9a441" stroke-width="4" stroke-linecap="round"/><path d="M169 118H192" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/><path d="M186 100L180 108" stroke="#d4705c" stroke-width="4" stroke-linecap="round"/>${arm(1, 198, 97, 184, 97, '#d4705c')}</g>
  ${tambourine(2, 230, '#3f5fa8', '#7d9ad6', '#8f3b28')}
  ${tambourine(3, 266, '#7a4f8f', '#b08cc4', '#2f6b7a')}
</g>
<g class="pool"><path d="M-60 170q10-5 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0V198H-60Z" fill="#1d4f73" opacity=".82"/><path d="M-60 180q12-4 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" fill="none" stroke="#7cc6ee" stroke-width="1.4" opacity=".7"/></g>`;

const boat = document.getElementById('boat'), clip = '<defs><clipPath id="lake"><ellipse cx="170" cy="172" rx="176" ry="21"/></clipPath></defs>';
boat.innerHTML = clip + drawing.replace('<g class="pool">', '<g clip-path="url(#lake)"><g class="pool">') + '</g>';
const all = (what, seat) => [...boat.querySelectorAll(seat === undefined ? what : `${what}[data-seat="${seat}"]`)];
const arms = seats.map((_, i) => all('.arm', i)[0]), rods = seats.map((_, i) => all('.rod', i)[0]), strung = all('.string'), breaths = all('.breath'), skins = all('.skin');
const scoop = all('.scoop')[0], bucket = all('.bucket')[0], fall = all('.fall')[0];
/** Every seat has eight places round the axle for a peg, one for each eighth of a round. */
const Places = 8, pegs = seats.map(s => Array.from({ length: Places }, () => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('stroke', '#ffe600'); p.setAttribute('stroke-width', '3'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('opacity', 0); all('.pegs')[0].append(p); return { shape: p, at: -9, x: s.x + 5 }; }));
let struck = seats.map(() => []), origin = null, until = Infinity, woke = null, isBig = true, still = 0;
const angle = world => origin === null ? 0 : (Math.min(world, until) - origin) / Round;

/** In the middle of the stage it is large; its own place is above. */
function lie(slowly) {
  const slot = boat.parentNode.getBoundingClientRect(), screen = document.getElementById('screen').getBoundingClientRect();
  boat.style.transition = slowly ? '' : 'none';
  if (!isBig) { boat.style.transform = ''; return; }
  const k = Math.min(screen.width * .86 / slot.width, screen.height * .66 / slot.height);
  boat.style.transform = `translate(${screen.left + screen.width / 2 - slot.left - slot.width / 2}px,${screen.top + screen.height * (innerWidth > 900 ? .4 : .3) - slot.top - slot.height / 2}px) scale(${k})`;
}
window.boat = {
  /** An order for one of the musicians, and the moment for which it is meant. */
  hit(who, at, value, length) {
    seats.forEach((seat, i) => {
      if (!seat.who.includes(who) || who === 'drum' && (value === 1) !== (i === 2)) return;
      struck[i].push({ at, length, value });
      if (origin === null) return;
      const place = ((Math.round((at - origin) / Round * Places) % Places) + Places) % Places;
      Object.assign(pegs[i][place], { at, turn: (at - origin) / Round });
    });
  },
  wake(now, begin) { woke = { from: now, begin }; origin = begin; until = Infinity; },
  /** The axle goes on from here. A round has begun at this moment. */
  go(at) { if (until < at) { origin += at - until; until = Infinity; pegs.flat().forEach(p => p.at = -9); origin = at; } },
  stop(at) { until = Math.min(until, at); },
  big(isSo, slowly) { isBig = isSo; lie(slowly); },
  rest() { struck = seats.map(() => []); origin = woke = null; until = Infinity; pegs.flat().forEach(p => p.at = -9); this.draw(0); },
  /** Where the sound comes from, on the page. */
  seat(who) { const i = seats.findIndex(s => s.who[0] === who); if (i < 0) return null; const r = boat.getBoundingClientRect(), k = r.width / 340; return { x: r.left + seats[i].x * k, y: r.top + 88 * k }; },
  draw(world) {
    const turn = angle(world), runs = woke !== null && world > woke.from + (woke.begin - woke.from) * .55 && world < until;
    scoop.setAttribute('transform', `translate(90 ${Axle + 1}) rotate(${(-Math.max(0, turn) * 360).toFixed(1)})`);
    still += ((runs ? 1 : 0) - still) * .12;
    bucket.setAttribute('transform', `rotate(${(-58 * still).toFixed(1)} 104 148)`); fall.setAttribute('opacity', still.toFixed(2)); fall.setAttribute('stroke-dashoffset', (-(world * 14 % 5) || 0).toFixed(1));
    seats.forEach((seat, i) => {
      const mine = struck[i]; while (mine.length > 1 && mine[1].at <= world) mine.shift();
      const past = mine[0]?.at <= world ? mine[0] : null, next = past ? mine[1] : mine[0];
      const up = next ? Math.max(0, 1 - (next.at - world) / Lift) : 0, since = past ? world - past.at : 9, ring = Math.exp(-since * 7);
      // The peg presses the rod down there and the arm up here; when it has passed, both fall back.
      const lift = up * up * (3 - 2 * up);
      rods[i].setAttribute('transform', `translate(0 ${(-4 * lift).toFixed(2)})`);
      const [ax, ay] = arms[i].dataset.at.split(' ');
      const by = i > 1 ? 52 * lift - 6 * ring : i === 1 ? 26 * lift - 9 * ring : -3 * lift + (past && since < past.length ? 2.5 * Math.sin(world * 9) : 0);
      arms[i].setAttribute('transform', `rotate(${by.toFixed(2)} ${ax} ${ay})`);
      if (i > 1) skins[i - 2].setAttribute('opacity', (ring * .9).toFixed(2));
      if (i === 1) strung.forEach((s, k) => { s.setAttribute('stroke', ring > .15 ? '#ffe600' : '#e8a765'); s.setAttribute('transform', `translate(${(Math.sin(world * 90 + k) * 1.1 * ring).toFixed(2)} 0)`); });
      if (i === 0) breaths.forEach((b, k) => { const u = past && since < past.length ? (since * 1.1 + k / 3) % 1 : 1; b.setAttribute('transform', `translate(${(-20 * u).toFixed(1)} ${(-9 * u - 3 * Math.sin(u * 6)).toFixed(1)})`); b.setAttribute('opacity', (past && since < past.length ? (1 - u) * .9 : 0).toFixed(2)); });
      // A peg stays for a round and a little: whoever orders the same again finds it there.
      for (const p of pegs[i]) {
        const shown = world - p.at < Round * 1.04 && p.at > -9;
        if (!shown) { p.shape.setAttribute('opacity', 0); continue; }
        const a = (turn - p.turn) * 2 * Math.PI, high = Math.cos(a), front = Math.sin(a) > -.05;
        p.shape.setAttribute('d', `M${p.x} ${(Axle - Thick * high).toFixed(1)}V${(Axle - (Thick + 5) * high).toFixed(1)}`); p.shape.setAttribute('opacity', front ? 1 : high > .75 ? .8 : 0);
      }
    });
  },
};
addEventListener('resize', () => lie(false));
lie(false); window.boat.draw(0);
document.fonts?.ready.then(() => lie(false));
}
