// Draws and plays what Ayaz says. It decides nothing: every line that lights up, flies or sounds here has just been done by a script.
{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const players = ['stones', 'sticks', 'log', 'fire', 'rattle', 'bow', 'flute', 'drum'];

// ---- Languages ----
// Ayaz says what is told, by its name. The words come from the file of the language that is chosen here.
const isHome = ['localhost', '127.0.0.1'].includes(location.hostname);
const maker = 'Alper Atay', home = 'https://github.com/alper-atay';
/** Every language by its own name, from 'words/languages.json'. Only the one that is chosen is fetched, so there may be hundreds. */
let tongues = {};
let words = {}, tongue = 'tr';
const say = name => words[tongue]?.[name] ?? name;
/** An element that says something says it anew when the language changes. */
const saying = (kind, name, part) => { const e = document.createElement(kind); e.dir = 'auto'; e.dataset.say = name; if (part !== undefined) e.dataset.part = part; speak(e); return e; };
function speak(e) { if (!words[tongue] && e.textContent) return; const all = say(e.dataset.say); e.textContent = e.dataset.part === undefined ? all : all[e.dataset.part] ?? '';
  // Wherever his name stands in large letters, it leads to him.
  if (e.tagName === 'H1' && e.textContent.includes(maker)) { const [before, after] = e.textContent.split(maker), a = Object.assign(document.createElement('a'), { textContent: maker, href: home, target: '_blank', rel: 'noopener' }); e.replaceChildren(before, a, after); }
 }
const fetched = async name => {
  const file = await fetch(`words/${name}.json`, { cache: 'no-store' });
  if (!file.ok) throw new Error(`words/${name}.json is not there.`);
  try { return await file.json(); } catch { throw new Error(`words/${name}.json cannot be read. Is a comma or a quotation mark missing?`); }
};
async function choose(code) {
  words[code] ??= await fetched(code);
  tongue = code; document.documentElement.lang = code; $('tongue').value = code;
  document.querySelectorAll('[data-say]').forEach(speak);
  // His name is written as each language writes it.
  document.title = say('named_after')[0]; $('where').firstElementChild.href = say('named_after')[2];
}
$('tongue').onchange = async e => { const code = e.target.value; try { await choose(code); } catch { $('tongue').value = tongue; return; } try { localStorage.setItem('tongue', code); } catch { } };
async function learn() {
  tongues = await fetched('languages'); words = {};
  const names = Object.entries(tongues).sort((a, b) => a[1].localeCompare(b[1]));
  $('tongue').replaceChildren(...names.map(([code, name]) => Object.assign(document.createElement('option'), { value: code, textContent: name, lang: code })));
  let kept = null; try { kept = localStorage.getItem('tongue'); } catch { }
  const wished = [kept, learnt && tongue, ...navigator.languages.flatMap(l => [l, l.slice(0, 2)]), 'en'].find(c => c && tongues[c]) ?? names[0][0];
  // Whoever writes a language does it on his own computer. There all of them are read, and what is missing is told.
  if (isHome) for (const code in tongues) words[code] = await fetched(code);
  await choose(wished); learnt = true;
}
/** Every language has to say everything that the pages of Ayaz tell of, and the same as the others. */
function missing(pages) {
  const names = new Set(pages.flatMap(p => [...p.text.matchAll(/^def Story (\w+)/gm)].map(m => m[1])).concat(...Object.values(words).map(w => Object.keys(w))));
  for (const c in words) for (const name of names) if (!words[c][name]) return `words/${c}.json does not say '${name}'. Every language has to say everything.`;
}
let learnt = false;
learn().catch(() => { });

// ---- The scripts on the left ----
const ink = { word: '#FF7B72', flow: '#D8A0DF', name: '#DCDCAA', thing: '#FF8A3D', value: '#F2A7C3', event: '#FFE600', unit: '#B5CEA8', logic: '#569CD6', cast: '#9CDCFE', plain: '#DCDCDC' };
const known = { word: 'script end', flow: 'trigger work repeat until wait await within if then else finally on task', logic: 'and or xor not' };
const kindOf = word => Object.keys(known).find(k => known[k].split(' ').includes(word));
let things = new Set(), values = new Set();
/** The pieces of a line, each with its colour, as in the editor. */
function pieces(text) {
  const isEnd = /^\s*end /.test(text), found = [];
  for (const [piece] of text.matchAll(/[\p{L}\p{M}_]+|[^\p{L}\p{M}_]+/gu)) {
    const before = found.at(-1)?.[0] ?? '', after = text[found.reduce((n, p) => n + p[0].length, 0) + piece.length];
    let kind = /^[\p{L}_]/u.test(piece) ? kindOf(piece) : 'plain';
    if (!kind) kind = things.has(piece) ? 'thing' : values.has(piece) ? 'value' : piece === 'turn' && after !== '(' ? 'unit' : after === '(' || /^\p{Lu}/u.test(piece) ? 'name' : before.endsWith('.') ? 'event' : 'cast';
    if (isEnd && piece !== 'end' && !['script'].includes(piece)) kind = 'flow';
    if (isEnd && piece === 'end') kind = text.includes('script') ? 'word' : 'flow';
    found.push([piece, kind]);
  }
  return found;
}
const scripts = new Map(), rows = new Map();
function show(pages) {
  $('code').textContent = ''; $('code').scrollTop = 0; scripts.clear(); rows.clear();
  const all = pages.flatMap(p => p.text.split(/\r?\n/));
  things = new Set(all.map(l => /^def \w+ (\w+)/.exec(l)?.[1]).filter(Boolean));
  values = new Set(all.map(l => /^const \w+ (\w+)/.exec(l)?.[1]).filter(Boolean));
  for (const page of pages) {
    const address = /package (\S+)/.exec(page.text)[1];
    let card, loop = false, skips = false;
    page.text.split(/\r?\n/).forEach((text, i) => {
      const name = /^script (\w+)/.exec(text)?.[1];
      if (name) { card = document.createElement('div'); card.className = 'script wait'; $('code').append(card); scripts.set(`${address}.${name}`, card); }
      if (!card) return;
      if (/^\s+intent/.test(text)) skips = true;
      if (!skips) {
        if (/^\s+repeat /.test(text)) loop = true;
        const row = document.createElement('div');
        row.className = `row${name ? ' head' : ''}${loop ? ' loop' : ''}`;
        const small = text.replace(/^ +/, s => ' '.repeat(Math.max(0, s.length / 3 * 2)));
        for (const [piece, kind] of pieces(small)) { const span = document.createElement('span'); span.textContent = piece; span.style.color = ink[kind]; row.append(span); }
        card.append(row);
        rows.set(`${address}.${card.dataset.name ??= name}:${i + 1}`, Object.assign(row, { said: text.trim() }));
        if (/^\s+end repeat/.test(text)) loop = false;
      }
      if (/^\s+end intent/.test(text)) skips = false;
      if (/^end script/.test(text)) card = null;
    });
  }
}
function reach(script, line) {
  const row = rows.get(`${script}:${line}`);
  if (!row) return;
  row.parentNode.querySelector('.here')?.classList.remove('here');
  row.classList.add('here');
}

// ---- Shapes: painted small and out of sight. Every painted spot is a place for a 1 or a 0 ----
const poly = (g, colour, points) => { g.fillStyle = colour; g.beginPath(); points.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.fill(); };
const paint = {
  stones(g) {
    const stone = (x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k);
      poly(g, '#8d9299', [[22,72],[12,46],[30,20],[60,10],[84,22],[108,44],[98,72],[74,84],[42,82]]);
      poly(g, '#c3c8cf', [[30,20],[60,10],[84,22],[70,42],[40,44]]);
      poly(g, '#5f646b', [[70,42],[84,22],[108,44],[98,72],[74,84]]); g.restore(); };
    stone(-4, 30, .72); stone(48, 2, .62);
  },
  sticks(g) {
    g.lineCap = 'round'; g.lineWidth = 12;
    for (const [colour, x, y, u, v] of [['#8a5c30', 14, 78, 106, 18], ['#b98046', 14, 20, 106, 80]]) { g.strokeStyle = colour; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); }
  },
  log(g) {
    poly(g, '#7a4a26', [[20,28],[94,28],[94,72],[20,72]]); poly(g, '#935b31', [[20,28],[94,28],[94,42],[20,42]]);
    for (const [colour, x, r] of [['#7a4a26', 20, 22], ['#e0b27a', 94, 22], ['#b07f47', 94, 14], ['#e0b27a', 94, 7]]) { g.fillStyle = colour; g.beginPath(); g.ellipse(x, 50, r * .55, r, 0, 0, 7); g.fill(); }
  },
  fire(g) {
    for (const [k, colour] of [[1, '#ff5a1f'], [.68, '#ff9a1f'], [.38, '#ffe600']]) {
      g.save(); g.translate(60, 90); g.scale(k, k); g.fillStyle = colour; g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(-42, -4, -36, -40, -14, -54); g.bezierCurveTo(-14, -38, -4, -40, 0, -86); g.bezierCurveTo(26, -62, 40, -40, 30, -16); g.bezierCurveTo(24, -2, 10, 0, 0, 0); g.fill(); g.restore();
    }
  },
  rattle(g) {
    g.strokeStyle = '#a9762f'; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(60, 44); g.quadraticCurveTo(80, 30, 101, 12); g.stroke();
    for (const [colour, x, y, r] of [['#a9762f', 44, 58, 33], ['#cf9a45', 42, 55, 27], ['#ecc678', 36, 47, 12]]) { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#5d3b16'; for (const [x, y] of [[46, 62], [32, 68], [56, 50], [58, 70], [44, 78], [28, 54]]) { g.beginPath(); g.ellipse(x, y, 4, 3, .6, 0, 7); g.fill(); }
  },
  bow(g) {
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = '#e9dfc4'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(7, 58); g.lineTo(60, 88); g.lineTo(113, 58); g.stroke();
    g.strokeStyle = '#8a5528'; g.lineWidth = 9; g.beginPath(); g.moveTo(7, 58); g.bezierCurveTo(22, 14, 44, 16, 60, 24); g.bezierCurveTo(76, 16, 98, 14, 113, 58); g.stroke();
    g.strokeStyle = '#d9a35c'; g.lineWidth = 10; g.beginPath(); g.moveTo(52, 21); g.lineTo(68, 21); g.stroke();
  },
  drum(g) {
    for (const [colour, r] of [['#6d4425', 46], ['#a06a3a', 43], ['#e9d9b6', 37], ['#dcc798', 27], ['#cfb682', 13]]) { g.fillStyle = colour; g.beginPath(); g.arc(60, 48, r, 0, 7); g.fill(); }
  },
  flute(g) {
    g.save(); g.translate(60, 48); g.rotate(-.16);
    poly(g, '#e8dcc0', [[-59,-10],[-20,-8],[59,-9],[52,0],[59,9],[-20,8],[-59,10]]);
    g.fillStyle = '#a8743f'; g.fillRect(-50, -10, 5, 20); g.fillRect(41, -9, 5, 18);
    g.globalCompositeOperation = 'destination-out';
    for (const x of [-32, -16, 0, 16, 31]) { g.beginPath(); g.arc(x, -1, 4.5, 0, 7); g.fill(); }
    g.restore();
  }
};
const spots = {};
for (const name in paint) {
  const small = Object.assign(document.createElement('canvas'), { width: 120, height: 96 }), g = small.getContext('2d', { willReadFrequently: true });
  paint[name](g);
  const dots = g.getImageData(0, 0, 120, 96).data; spots[name] = [];
  for (let y = 1; y < 96; y += 3.4) for (let x = 1; x < 120; x += 2.5) { const i = (Math.floor(y) * 120 + Math.floor(x)) * 4; if (dots[i + 3] > 120) spots[name].push([x - 60, y - 48, `rgb(${dots[i]},${dots[i + 1]},${dots[i + 2]})`]); }
}

// ---- Sound ----
let A, out, cave, hiss;
function open() {
  A = new (window.AudioContext || window.webkitAudioContext)();
  const tame = A.createDynamicsCompressor(); tame.threshold.value = -14; tame.ratio.value = 5; const least = A.createGain(); least.gain.value = .82; tame.connect(least); least.connect(A.destination);
  out = A.createGain(); out.connect(tame);
  hiss = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); const h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
  const room = A.createBuffer(2, A.sampleRate * 1.8, A.sampleRate);
  for (let k = 0; k < 2; k++) { const r = room.getChannelData(k); let low = 0; for (let i = 0; i < r.length; i++) { low += .28 * (Math.random() * 2 - 1 - low); r[i] = low * Math.exp(-i / A.sampleRate / .36); } }
  const echo = A.createConvolver(); echo.buffer = room; cave = A.createGain(); cave.gain.value = .9; cave.connect(echo); echo.connect(out);
}
function shaped(t, loud, long, rise, pan, send) {
  const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + rise); g.gain.exponentialRampToValueAtTime(.0004, t + long);
  const p = A.createStereoPanner(), s = A.createGain(); p.pan.value = pan; s.gain.value = send; g.connect(p); p.connect(out); p.connect(s); s.connect(cave); return g;
}
function noise(t, long, type, pitch, q, to) { const n = A.createBufferSource(), f = A.createBiquadFilter(); n.buffer = hiss; f.type = type; f.frequency.value = pitch; f.Q.value = q; n.connect(f); f.connect(to); n.start(t, Math.random() * .9, long); }
const knock = (t, loud, pitches, q, long, pan) => pitches.forEach(([f, a]) => noise(t, long + .05, 'bandpass', f * (.98 + Math.random() * .04), q, shaped(t, loud * a, long, .001, pan, .35)));
const bells = (t, loud, pan) => { for (let i = 0; i < 3; i++) { const at = t + i * .016 + Math.random() * .006; noise(at, .09, 'bandpass', 6400 + Math.random() * 2800, 5, shaped(at, loud * (1 - i * .25), .08, .002, pan, .3)); } };
const sound = {
  stones: (t, v) => knock(t, v, [[1650, 2.2], [2700, 2.6], [4300, 1.7], [6800, .9]], 7, .07, -.4),
  sticks: (t, v) => knock(t, v, [[430, 4], [1160, 3], [2080, 1.2]], 11, .13, .4),
  log(t, v) { const o = A.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(74, t + .06); o.connect(shaped(t, .85 * v, .42, .002, 0, .15)); o.start(t); o.stop(t + .45); noise(t, .05, 'lowpass', 700, 1, shaped(t, .5 * v, .04, .001, 0, .2)); },
  // In the middle the whole skin moves, at the edge only the rim answers.
  drum(t, v) {
    if (v === 1) {
      for (const [k, a, long] of [[1, .8, .5], [1.59, .28, .22], [2.14, .16, .14]]) { const o = A.createOscillator(); o.frequency.setValueAtTime(112 * k, t); o.frequency.exponentialRampToValueAtTime(88 * k, t + .07); o.connect(shaped(t, a, long, .002, -.25, .3)); o.start(t); o.stop(t + long + .02); }
      noise(t, .04, 'lowpass', 900, 1, shaped(t, .5, .035, .001, -.25, .2));
    } else { knock(t, .5, [[520, 2.2], [980, 1.8], [1750, 1.2]], 6, .1, -.25); noise(t, .05, 'highpass', 2600, .7, shaped(t, .16, .045, .001, -.25, .4)); }
  },
  // The four of the boat: two skins with little bells in the rim, strings of copper, and a whistle that water blows.
  low_drum(t, v) { const o = A.createOscillator(); o.frequency.setValueAtTime(178, t); o.frequency.exponentialRampToValueAtTime(118, t + .06); o.connect(shaped(t, .62 * v, .4, .002, .15, .35)); o.start(t); o.stop(t + .42); noise(t, .04, 'lowpass', 800, 1, shaped(t, .35 * v, .035, .001, .15, .2)); bells(t, .05 * v, .15); },
  high_drum(t, v) { knock(t, .34 * v, [[640, 2.2], [1240, 1.8], [2150, 1.1]], 6, .09, .35); bells(t, .12 * v, .35); },
  harp(t, pitch, long) {
    const last = Math.min(2.2, long + 1);
    for (let k = 1; k <= 10; k++) { const o = A.createOscillator(), f = pitch * k * (1 + k * k * .0003); if (f > 9000) break; o.frequency.value = f; o.connect(shaped(t, .2 / k ** .85, Math.max(.1, last / k ** .8), .002, -.2, .5)); o.start(t); o.stop(t + last + .02); }
    noise(t, .012, 'highpass', 3200, .8, shaped(t, .12, .012, .001, -.2, .3));
  },
  copper_flute(t, pitch, long) {
    const sway = A.createOscillator(), by = A.createGain(); sway.frequency.value = 5.6; by.gain.value = pitch * .006; sway.connect(by); sway.start(t); sway.stop(t + long + .2);
    for (const [k, a] of [[1, .075], [2, .02], [3, .012]]) { const o = A.createOscillator(); o.frequency.value = pitch * k; by.connect(o.frequency); o.connect(shaped(t, a, long + .1, .09, -.4, .6)); o.start(t); o.stop(t + long + .2); }
    noise(t, long, 'bandpass', pitch * 2, 9, shaped(t, .06, long, .06, -.4, .5));
  },
  rattle(t, v) { for (let i = 0; i < 5; i++) { const at = t + i * .013 + Math.random() * .008; noise(at, .07, 'bandpass', 4300 + Math.random() * 2600, 2.2, shaped(at, .34 * v * (1 - i * .13), .06, .003, .55, .25)); } },
  // A string that is let go: bright at first, and then only its lowest voice stays.
  bow(t, pitch, long) {
    const last = Math.min(1.9, long + .5);
    for (let k = 1; k <= 9; k++) { const o = A.createOscillator(), f = pitch * k * (1 + k * k * .00012); o.frequency.setValueAtTime(f * 1.012, t); o.frequency.exponentialRampToValueAtTime(f, t + .06); o.connect(shaped(t, .42 / k ** 1.05, Math.max(.12, last / k ** .75), .002, .2, .35)); o.start(t); o.stop(t + last + .02); }
    noise(t, .03, 'bandpass', 1900, 1.5, shaped(t, .3, .025, .001, .2, .3));
  },
  fire(t, v, long) {
    // One bed goes over into the next, so that nobody hears where it is sewn together.
    for (let k = 0; k < long * 2; k++) noise(t + k / 2, 1, 'lowpass', 300, .7, shaped(t + k / 2, .16 * v, 1, .5, 0, .1));
    for (let i = 0; i < long * 16; i++) { const at = t + Math.random() * long; noise(at, .02, 'bandpass', 900 + Math.random() * 4500, 3, shaped(at, .05 + .45 * Math.random() ** 3, .014, .001, Math.random() * 1.4 - .7, .25)); }
  },
  flute(t, pitch, long) {
    const sway = A.createOscillator(), by = A.createGain(); sway.frequency.value = 4.7; by.gain.setValueAtTime(0, t); by.gain.linearRampToValueAtTime(pitch * .008, t + Math.min(.7, long)); sway.connect(by); sway.start(t); sway.stop(t + long + .3);
    for (const [k, a] of [[1, .2], [2, .04], [3, .018]]) { const o = A.createOscillator(); o.frequency.setValueAtTime(pitch * k * .965, t); o.frequency.linearRampToValueAtTime(pitch * k, t + .08); by.connect(o.frequency); o.connect(shaped(t, a, long + .25, .05, 0, .6)); o.start(t); o.stop(t + long + .3); }
    noise(t, long, 'bandpass', pitch, 6, shaped(t, .16, long + .1, .03, 0, .5));
  }
};

// ---- What Ayaz says ----
// The time of the world stands in every message. 'shift' brings it to the clock of the sound, and the picture goes by the same one.
let shift = Infinity, playing = false, stopIt = () => {}, coming = [], flying = null, ghosts = [], crowd = [], centre = null, beats = {}, flash = 0, shake = 0, glow = 0, round = 0, night = null, human = null, closing = null, deer = null, rain = [], done = new Set(), hands = new Map();
const Late = .04;
const on = (t, act) => coming.push([t + shift + Late, act]);
function hear(m) {
  if (m.step === 'reached') reach(m.script, m.line);
  else if (m.step === 'ended') { if (/\.Concert$/.test(m.script)) { world.close(); setTimeout(end, 1500); } scripts.get(m.script)?.classList.add('over'); const who = hands.get(m.script); if (places.has(who)) on(m.now, () => { done.add(who); places.get(who).classList.add('done'); }); }
  else if (m.boat === 'wake') { window.boat.wake(m.now + shift, m.until + shift); }
  else if (m.boat === 'still') window.boat.stop(m.until + shift);
  else if (m.boat === 'rise') on(m.now, () => { window.boat.stop(m.now + shift); window.boat.big(false, true); });
  else if (m.sky) on(m.now, () => { night = { from: m.now, length: m.sky }; });
  else if (m.human === 'sit') on(m.now, () => { human = { up: 0, gaze: 0 }; });
  else if (m.human) on(m.now, () => { human.goes = { what: { rise: 'up', look_up: 'gaze', aim: 'aim' }[m.human], from: m.now, length: m.length }; });
  else if (m.deer) {
    on(m.now, () => { deer ??= {}; deer[m.deer] = { from: m.now, length: m.length }; });
    // The middle becomes free, so that one sees the hill.
    if (m.deer === 'come') on(m.now + 1.4, free);
  }
  else if (m.write) on(m.now, () => { free(); $('sign').replaceChildren(saying('h1', m.write, 0), saying('p', m.write, 1), saying('p', m.write, 2), saying('a', m.write, 3)); $('sign').lastChild.className = 'next'; $('sign').lastChild.href = 'https://github.com/ayaz-lang/ayaz-lang-project-cezeri#code-the-next-age'; $('sign').lastChild.target = '_blank'; $('sign').lastChild.rel = 'noopener'; $('sign').classList.add('in'); });
  else if (m.close) on(m.now, () => { closing = { from: m.now, length: m.close }; });
  else if (m.tell) tell(m.tell);
  else if (m.round) { if (m.round === 1) window.boat.go(m.at + shift); round = m.round; }
  else if (m.bring) bring(m);
  else if (m.play && m.value !== null) {
    sound[m.play](Math.max(A.currentTime, m.at + shift + Late), m.value, m.length);
    window.boat.hit(m.play, m.at + shift, m.value, m.length);
    // Those of the boat have no page that flies in, so theirs opens with the first note.
    if (window.boat.seat(m.play) && scripts.get(m.script)?.classList.contains('wait')) { scripts.get(m.script).classList.replace('wait', 'full'); keepInSight(scripts.get(m.script)); }
    const row = rows.get(`${m.script}:${m.line}`), strong = m.play === 'drum' ? .55 + m.value * .45 : ['flute', 'fire', 'bow'].includes(m.play) ? 1 : m.value;
    hands.set(m.script, m.play);
    // A copy of the line leaves its place, and is there when the sound is.
    on(m.at - .2, () => { if (row) ghosts.push({ row, who: m.play, from: at(row), born: m.at - .2, until: m.at }); if (row) { row.classList.remove('hit'); void row.offsetWidth; row.classList.add('hit'); } });
    on(m.at, () => { beats[m.play] = strong; if (m.play === 'bow' && human?.aim > .5) human.goes = { what: 'aim', from: m.at + .15, length: 1, back: true }; });
    if (m.play === 'fire') for (let t = .25; t < m.length; t += .25) on(m.at + t, () => { beats.fire = .4 + Math.random() * .5; });
  }
}
function tell(name) {
  const told = document.createElement('div');
  told.className = 'told'; told.append(saying('h2', name, 0), saying('p', name, 1)); $('story').prepend(told);
}
/** Whoever stands in the middle goes down to his place. */
function free() { if (!centre) return; const before = centre; crowd.forEach(p => { if (p.who === before) p.down = true; }); place(before); centre = null; }
/** The page that has just opened is seen as a whole, also when there are many. */
function keepInSight(card) {
  const code = $('code'), until = performance.now() + 480;
  if (!card || getComputedStyle(code).overflowY !== 'hidden') return;
  const look = () => { code.scrollTop += Math.max(0, card.getBoundingClientRect().bottom - code.getBoundingClientRect().bottom + 8) * .5; if (performance.now() < until) requestAnimationFrame(look); };
  look();
}
function bring(m) {
  const row = rows.get(`${m.script}:${m.line}`);
  scripts.forEach(card => { if (card.classList.contains('full')) { card.classList.replace('full', 'old'); } });
  scripts.get(m.script)?.classList.replace('wait', 'full');
  keepInSight(scripts.get(m.script));
  // First its page opens, then the line leaves it.
  on(m.now + .5, () => {
    if (!row) return;
    row.classList.add('torn');
    flying = { row, who: m.bring, from: at(row), born: m.now + .5, until: m.until, fromDeer: m.fromDeer };
    free();
  });
  on(m.until, () => {
    row?.classList.remove('torn');
    if (flying) burst(flying); flying = null; centre = m.bring;
  });
}
const places = new Map();
$('below').append(...players.map(who => { const p = document.createElement('div'); p.className = 'place'; p.innerHTML = '<div></div><span></span><i></i>'; p.children[1].textContent = who; places.set(who, p); return p; }));
const place = who => places.get(who)?.classList.add('in');

// ---- The sky: one sheet over the whole page, on which everything flies ----
const sky = $('sky'), c = sky.getContext('2d'), fine = Math.min(2, devicePixelRatio || 1);
let W, H;
const size = () => { W = innerWidth; H = innerHeight; sky.width = W * fine; sky.height = H * fine; };
size(); addEventListener('resize', size);
const at = row => { const r = row.getBoundingClientRect(); return { x: r.left + 4, y: Math.min(H + 20, Math.max(-20, r.top + r.height * .72)), size: parseFloat(getComputedStyle(row).fontSize) }; };
const font = size => c.font = `500 ${size}px ui-monospace,"Cascadia Code",Menlo,Consolas,monospace`;
const width = (text, size) => { font(size); return c.measureText(text).width; };
function write(text, x, y, size, alpha) { font(size); c.globalAlpha = alpha; for (const [piece, kind] of pieces(text)) { c.fillStyle = ink[kind]; c.fillText(piece, x, y); x += c.measureText(piece).width; } c.globalAlpha = 1; }

const middle = () => { const r = $('screen').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, k: Math.min(r.width / 175, r.height / 125), w: r.width, r }; };
const low = who => { const r = places.get(who).firstElementChild.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 + 4, k: Math.min(r.width / 130, r.height / 100) }; };
const big = (text, m) => Math.min(30, m.w * .86 / (text.length * .605));
function burst(f) {
  const m = middle(), text = f.row.said, letter = big(text, m), w = width(text, letter), bits = [...text].map(l => l.charCodeAt(0).toString(2).padStart(8, '0')).join(''), all = spots[f.who];
  all.forEach(([dx, dy, colour], i) => {
    const part = Math.floor(i / all.length * text.length), way = Math.random() * 6.283, fast = 140 + Math.random() * 620;
    crowd.push({ who: f.who, bit: bits[i % bits.length], x: m.x - w / 2 + (part + .5) / text.length * w, y: m.y - 6, vx: Math.cos(way) * fast, vy: Math.sin(way) * fast, dx, dy, colour, age: 0, small: 0, seed: Math.random() * 6.28 });
  });
  if (!calm) flash = shake = 1;
}

// ---- The night behind it all ----
// The stars are painted once, on three sheets that shine in turn, and the sheets go round very slowly, as the sky does.
const dark = $('night'), under = dark.getContext('2d');
let sheets = [], sheetSize = 0;
function sow(size) {
  sheetSize = size;
  // Always the same sky, whoever looks.
  let seed = 1206; const by = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  sheets = [0, 1, 2].map(() => { const s = document.createElement('canvas'); s.width = s.height = size; return s; });
  const pens = sheets.map(s => s.getContext('2d')), tints = ['255,255,255', '255,255,255', '205,222,255', '255,232,205'];
  const star = (x, y, r, a) => { const g = pens[Math.floor(by() * 3)]; g.fillStyle = `rgba(${tints[Math.floor(by() * 4)]},${a})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const unit = size / 1800;
  for (let i = 0; i < 2600; i++) { const bright = by() ** 9; star(by() * size, by() * size, (.55 + bright * 1.7) * unit * 1.25, .22 + .3 * by() + .48 * bright); }
  // The Milky Way: many that are too small to be counted, and a breath of light.
  const g = pens[0], along = i => [size * (.08 + .84 * i), size * (.72 - .4 * i)];
  for (let i = 0; i < 46; i++) { const [x, y] = along(i / 45), r = size * (.05 + .045 * by()), light = g.createRadialGradient(x, y, 0, x, y, r); light.addColorStop(0, 'rgba(150,165,215,.05)'); light.addColorStop(1, 'rgba(150,165,215,0)'); g.fillStyle = light; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 5200; i++) { const [x, y] = along(by()), off = (by() + by() + by() - 1.5) * size * .085; star(x + off * .43, y + off * .9, .55 * unit * 1.2, .12 + .3 * by()); }
}
function dusk(n, world) {
  const r = $('screen').getBoundingClientRect(), w = Math.round(r.width * fine), h = Math.round(r.height * fine), all = Math.ceil(Math.hypot(w, h) * 1.25);
  if (dark.width !== w || dark.height !== h) { dark.width = w; dark.height = h; }
  if (Math.abs(sheetSize - all) > 8) sow(all);
  if (human?.goes) { const u = Math.min(1, Math.max(0, (world - human.goes.from) / (human.goes.length * .9))); human[human.goes.what] = human.goes.back ? 1 - u : u; }
  const u = Math.min(1, Math.max(0, (world - night.from) / night.length)), come = u * u * (3 - 2 * u);
  const air = under.createLinearGradient(0, 0, 0, h);
  air.addColorStop(0, `rgb(5,7,${14 + 6 * (1 - come)})`); air.addColorStop(.55, `rgb(${9 + 14 * (1 - come)},${13 + 16 * (1 - come)},${30 + 26 * (1 - come)})`); air.addColorStop(1, `rgb(${38 + 74 * (1 - come)},${27 + 34 * (1 - come)},${40 + 14 * (1 - come)})`);
  under.globalAlpha = 1; under.fillStyle = air; under.fillRect(0, 0, w, h);
  under.save(); under.translate(w * .5, h * .42); if (!calm) under.rotate(n / 1000 * .0045);
  sheets.forEach((s, i) => { under.globalAlpha = come * (calm ? .85 : .72 + .28 * Math.sin(n / 1000 * (.7 + i * .33) + i * 2.1)); under.drawImage(s, -all / 2, -all / 2); });
  under.restore();
  // A hill, and whoever is on it.
  under.globalAlpha = 1; under.fillStyle = '#020203'; under.beginPath(); under.moveTo(0, h); under.lineTo(0, h * .93);
  under.bezierCurveTo(w * .1, h * .86, w * .2, h * .855, w * .3, h * .905); under.bezierCurveTo(w * .46, h * .975, w * .7, h * .955, w, h * .9); under.lineTo(w, h); under.fill();
  somebody(w * .165, h * .872, h * .105);
  if (deer) roe(w, h, n, world);
}
const soft = u => u * u * (3 - 2 * u);
// The deer as stars: some of its spots, and a few of them bright and joined by lines.
const deerSpots = [], joined = [[[-44, -72], [-32, -78], [-20, -54], [22, -56], [27, -38], [24, 0]], [[-20, -54], [-16, -38], [-18, 0]], [[-32, -78], [-34, -94], [-44, -104]], [[-32, -78], [-20, -92], [-20, -106]], [[-16, -38], [27, -38]]];
{ const s = Object.assign(document.createElement('canvas'), { width: 130, height: 124 }), g = s.getContext('2d', { willReadFrequently: true }); g.translate(65, 116); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; deerBody(g, 0, 0);
  const d = g.getImageData(0, 0, 130, 124).data; let k = 0; for (let y = 1; y < 124; y += 3) for (let x = 1; x < 130; x += 3) if (d[(y * 130 + x) * 4 + 3] > 120 && k++ % 3 === 0) deerSpots.push([x - 65 + Math.sin(k * 7) * 1.2, y - 116 + Math.cos(k * 5) * 1.2, k * 2.4 % 6.28]); }
/** It looks to the left. Its feet are at 0, 0; 'down' goes from standing, 0, to lying, 1; 'step' is how far it has walked. */
function deerBody(g, down, step) {
  const mix = (a, b) => a + (b - a) * down, line = (thick, ...points) => { g.lineWidth = thick; g.beginPath(); points.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
  const y = mix(-48, -12), nod = Math.sin(step * 2) * 1.2 * (1 - down);
  [[-19, 0], [-13, 3.1], [21, 1.6], [27, 4.7]].forEach(([x, late], i) => {
    const swing = Math.sin(step + late) * 9 * (1 - down), lift = Math.max(0, Math.cos(step + late)) * 5 * (step ? 1 - down : 0), back = i > 1;
    line(4.4, [x, y + 6], [mix(x + swing * .4 + (back ? 3 : -1), x - 13), mix(-23 - lift, -5)], [mix(x + swing, x + (back ? -21 : 3)), mix(-lift, -1)]);
  });
  g.beginPath(); g.ellipse(3, y, 29, mix(12, 11), -.03, 0, 7); g.fill();
  line(4, [31, y - 5], [36, y - 1]);
  const head = [mix(-35, -42), mix(-77 + nod, -9)];
  line(11, [-19, y - 3], [mix(-26, -31), mix(-62, -15)], [head[0] + 2, head[1] + 1]);
  g.save(); g.translate(...head); g.rotate(mix(-.32, -.12)); g.beginPath(); g.ellipse(-4, 0, 10.5, 5, 0, 0, 7); g.fill();
  line(3.4, [5, -3], [12, -7]);
  // Lying down, it lays its antlers back.
  g.rotate(mix(.32, .5)); line(2.6, [2, -4], [0, -17], [-9, -28]); line(2.4, [0, -16], [-9, -18]); line(2.6, [4, -4], [13, -15], [12, -29]); line(2.4, [12, -17], [20, -22]); g.restore();
}
function roe(w, h, n, world) {
  const u = what => deer[what] ? Math.min(1, Math.max(0, (world - deer[what].from) / (deer[what].length * .92))) : 0;
  const come = u('come'), lie = soft(u('lie')), up = u('stars'), k = h * .00125, way = 1 - (1 - come) ** 1.5, x = w * (1.08 - .36 * way), y = h * (.915 + .012 * (1 - way)), g = under;
  if (up < 1) { g.save(); g.globalAlpha = 1 - soft(Math.min(1, up * 1.6)); g.translate(x, y); g.scale(k, k); g.strokeStyle = g.fillStyle = '#020203'; g.lineCap = g.lineJoin = 'round'; deerBody(g, lie, come < 1 ? way * 26 : 0); g.restore(); }
  if (!up) return;
  const big = Math.min(w * .2, h * .3) / 105, sx = w * .88, sy = h * (w < h * 1.2 ? .235 : .36);
  g.font = `600 ${Math.max(7, h * .014)}px ui-monospace,Menlo,Consolas,monospace`; g.textAlign = 'center';
  deerSpots.forEach(([dx, dy, seed], i) => {
    const v = soft(Math.min(1, Math.max(0, up * 1.5 - i / deerSpots.length * .5))), px = x + dx * k + (sx + dx * big - x - dx * k) * v + Math.sin(v * Math.PI) * Math.sin(seed) * w * .05, lying = y + (dy * .28) * k, py = lying + (sy + dy * big - lying) * v;
    if (v <= 0) return;
    g.globalAlpha = v < 1 ? .9 : .3 + .3 * Math.sin(n / 700 + seed) ** 2; g.fillStyle = v < 1 ? '#7dffb0' : '#dfe8ff';
    if (v < 1) g.fillText(i % 2, px, py); else { g.beginPath(); g.arc(px, py, .9 * fine, 0, 7); g.fill(); }
  });
  const lit = soft(Math.max(0, up * 3 - 2));
  if (lit) { g.strokeStyle = '#a9c4ff'; g.lineWidth = fine; for (const l of joined) { g.globalAlpha = .4 * lit; g.beginPath(); l.forEach(([a, b], i) => i ? g.lineTo(sx + a * big, sy + b * big) : g.moveTo(sx + a * big, sy + b * big)); g.stroke(); g.fillStyle = '#fff'; g.globalAlpha = lit; for (const [a, b] of l) { g.beginPath(); g.arc(sx + a * big, sy + b * big, 1.9 * fine, 0, 7); g.fill(); } } }
  g.globalAlpha = 1; deer.sky = { x: sx / fine, y: (sy - 55 * big) / fine, size: 60 * big / fine };
}
/** How the body stands: 'up' goes from sitting on the ground, 0, to standing, 1; 'gaze' lifts the head. His feet are at x, y, and standing he is so tall. */
function somebody(x, y, tall) {
  if (!human) return;
  const up = soft(human.up), aim = soft(human.aim ?? 0), gaze = soft(human.gaze), mix = (a, b) => a + (b - a) * up, p = (a, b) => [mix(a[0], b[0]), mix(a[1], b[1])];
  const g = under; g.save(); g.translate(x, y); g.scale(tall / 100, tall / 100); g.strokeStyle = g.fillStyle = '#020203'; g.lineCap = g.lineJoin = 'round';
  const limb = (thick, ...points) => { g.lineWidth = thick; g.beginPath(); points.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
  // He rises straight up, one hand on his knee. Bent forward he would look like a picture that is not meant here.
  const hip = p([-15, -6], [0, -45]), neck = p([-12, -43], [-1, -79]);
  hip[0] += Math.sin(up * Math.PI) * 5; neck[0] += Math.sin(up * Math.PI) * 4;
  limb(8, hip, p([3, -29], [-4, -22]), p([10, 1], [-7, 1])); limb(8, hip, p([6, -28], [5, -22]), p([14, 1], [9, 1]));
  limb(16, [hip[0], hip[1] - 3], [neck[0] + 1, neck[1] + 7]);
  const to = (a, b) => [a[0] + (b[0] - a[0]) * aim, a[1] + (b[1] - a[1]) * aim], pull = to(p([10, -19], [-12, -42]), [3, -76]), hold = to(p([13, -20], [13, -43]), [36, -76]);
  limb(6, [neck[0] - 5, neck[1] + 5], to(p([-2, -27], [-13, -58]), [-17, -75]), pull); limb(6, [neck[0] + 7, neck[1] + 5], to(p([4, -25], [12, -59]), [21, -75]), hold);
  if (aim > .02) { g.save(); g.globalAlpha = Math.min(1, aim * 2.5); g.lineWidth = 3.4; g.beginPath(); g.moveTo(hold[0] - 12, hold[1] - 33); g.quadraticCurveTo(hold[0] + 13, hold[1], hold[0] - 12, hold[1] + 33); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.moveTo(hold[0] - 12, hold[1] - 33); g.lineTo(...pull); g.lineTo(hold[0] - 12, hold[1] + 33); g.stroke(); g.restore(); }
  g.translate(neck[0] + mix(4, 1) - gaze * 4, neck[1] - 12 + gaze * 1.5); g.rotate(mix(.42, .1) - gaze * .75);
  limb(6, [0, 6], [0, 11]); g.beginPath(); g.ellipse(0, 0, 7.6, 9.2, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(6.5, -2.5); g.lineTo(9.6, 1.5); g.lineTo(6.5, 3.2); g.fill();
  g.restore();
}

let last = 0;
function frame(n) {
  requestAnimationFrame(frame);
  const dt = Math.min(.033, (n - last) / 1000 || 0); last = n;
  const now = A ? A.currentTime - (A.outputLatency || 0) : 0, world = now - shift - Late;
  if (playing) { const due = coming.filter(e => e[0] <= now); if (due.length) { coming = coming.filter(e => e[0] > now); due.sort((a, b) => a[0] - b[0]).forEach(e => e[1]()); } }
  if (playing) window.boat.draw(now - Late);
  c.setTransform(fine, 0, 0, fine, 0, 0); c.clearRect(0, 0, W, H);
  if (closing) { const left = 1 - Math.min(1, Math.max(0, (world - closing.from) / closing.length)); dark.style.opacity = sky.style.opacity = $('below').style.opacity = left.toFixed(3); }
  if (night) dusk(n, world);
  if (!crowd.length && !flying && !ghosts.length) return;
  const m = middle();
  for (const who of players) { beats[who] = (beats[who] ?? 0) * Math.exp(-dt * 9); places.get(who).style.setProperty('--beat', Math.min(1, beats[who]).toFixed(2)); }

  // Once there is a fire, it lights the walls.
  glow += ((crowd.some(p => p.who === 'fire') ? .1 + beats.fire * .05 : 0) - glow) * Math.min(1, dt * 3);
  if (glow > .01) { const g = c.createRadialGradient(m.x, m.r.bottom, 0, m.x, m.r.bottom, m.r.height * 1.1); g.addColorStop(0, `rgba(255,120,30,${glow * 2.2})`); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(m.r.left, m.r.top, m.r.width, m.r.height); }

  c.save();
  if (shake > 0) { shake -= dt * 5; const by = 9 * Math.max(0, shake); c.translate((Math.random() - .5) * by, (Math.random() - .5) * by); }
  c.textAlign = 'center';
  const homes = Object.fromEntries(players.map(who => [who, low(who)]));
  for (const p of crowd) {
    p.age += dt; p.small += ((p.down ? 1 : 0) - p.small) * Math.min(1, dt * 5);
    const home = homes[p.who], b = beats[p.who], k = (m.k + (home.k - m.k) * p.small) * (1 + (p.small > .5 ? .26 : .06) * b);
    const tx = m.x + (home.x - m.x) * p.small + p.dx * k, ty = m.y + (home.y - m.y) * p.small + p.dy * k;
    const calmDown = Math.min(1, Math.max(0, (p.age - .28) / .5)), pull = calmDown * calmDown * 190, drag = Math.exp(-dt * (3 + calmDown * 19));
    p.vx = (p.vx + (tx - p.x) * pull * dt) * drag; p.vy = (p.vy + (ty - p.y) * pull * dt) * drag; p.x += p.vx * dt; p.y += p.vy * dt;
    let { x, y } = p;
    if (p.who === 'fire' && p.age > .9) { const up = (48 - p.dy) / 96 * k; x += Math.sin(n / 140 + p.seed + p.dy * .1) * 2.4 * up; y += Math.sin(n / 90 + p.seed) * 1.4 * up; }
    c.globalAlpha = done.has(p.who) ? .3 : p.small > .5 ? .72 + .28 * Math.min(1, b * 2) : .86 + .14 * Math.min(1, b * 2);
    c.fillStyle = p.age > .7 ? p.colour : '#7dffb0';
    const letter = k * 3.7;
    if (letter < 7) c.fillRect(x - k * 1.1, y - k * 1.5, k * 2.2, k * 3); else { c.font = `600 ${letter.toFixed(1)}px ui-monospace,Menlo,Consolas,monospace`; c.fillText(p.bit, x, y + letter * .35); }
  }
  c.restore();
  // The deer gives, and it comes down as 1 and 0.
  if (flying?.fromDeer && deer?.sky && world < flying.until - .1) for (let i = 0; i < 4; i++) rain.push({ x: m.r.left + deer.sky.x + (Math.random() - .5) * deer.sky.size * 1.4, y: m.r.top + deer.sky.y + (Math.random() - .5) * deer.sky.size, tx: m.x + (Math.random() - .5) * m.w * .3, ty: m.y + (Math.random() - .5) * 30, age: 0, bit: i % 2, bend: (Math.random() - .5) * 90 });
  rain = rain.filter(p => (p.age += dt / .75) < 1);
  c.font = '600 12px ui-monospace,Menlo,Consolas,monospace'; c.textAlign = 'center'; c.fillStyle = '#7dffb0';
  for (const p of rain) { const e = p.age * p.age; c.globalAlpha = Math.min(1, p.age * 5) * .85; c.fillText(p.bit, p.x + (p.tx - p.x) * e + Math.sin(p.age * Math.PI) * p.bend, p.y + (p.ty - p.y) * e); }
  c.globalAlpha = 1; c.textAlign = 'left';

  // Copies of the lines that play right now.
  ghosts = ghosts.filter(g => world < g.until + .02);
  for (const g of ghosts) {
    const u = Math.min(1, Math.max(0, (world - g.born) / (g.until - g.born))), to = window.boat.seat(g.who) ?? (crowd.some(p => p.who === g.who && p.down) ? homes[g.who] : m), e = u * u, letter = g.from.size * (1 - .35 * e), w = width(g.row.said, letter);
    write(g.row.said, g.from.x + (to.x - w / 2 - g.from.x) * e, g.from.y + (to.y - g.from.y) * e, letter, .75 * (1 - e * .7));
  }
  if (flying) {
    const text = flying.row.said, u = Math.min(1, Math.max(0, (world - flying.born) / .5)), e = 1 - (1 - u) ** 3, letter = flying.from.size + (big(text, m) - flying.from.size) * e, w = width(text, letter);
    const x = flying.from.x + (m.x - w / 2 - flying.from.x) * e, y = flying.from.y + (m.y - flying.from.y) * e, z = calm ? 0 : Math.max(0, 1 - (flying.until - world) / .15);
    if (u < 1) for (let i = 3; i > 0; i--) write(text, x - i * 30 * (1 - u), y, letter, .12);
    write(text, x + (Math.random() - .5) * 8 * z, y + (Math.random() - .5) * 8 * z, letter, 1);
  }
  if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash * .3})`; c.fillRect(m.r.left, m.r.top, m.r.width, m.r.height); flash -= dt * 7; }
}
requestAnimationFrame(frame);

// ---- Beginning and end ----
function clear() {
  coming = []; crowd = []; ghosts = []; flying = centre = null; beats = {}; glow = round = 0; night = human = closing = deer = null; rain = []; done.clear(); hands.clear(); $('sign').classList.remove('in'); dark.style.opacity = sky.style.opacity = $('below').style.opacity = ''; under.clearRect(0, 0, dark.width, dark.height); shift = Infinity;
  $('story').textContent = ''; places.forEach((p, who) => { p.classList.remove('in', 'done'); }); $('note').className = '';
}
function end(why) {
  if (!playing) return;
  playing = false; stopIt(); world.close(); flying = null; ghosts = []; coming = [];
  const old = A; setTimeout(() => old.close(), 1500);
  $('call').classList.remove('off'); $('call').classList.toggle('after', crowd.length > 0); $('go').dataset.say = 'again_button'; speak($('go'));
  if ($('note').className !== 'wrong') { if (why === 'nobody_looked') $('note').dataset.say = why; $('note').textContent = say(why ?? ''); }
}
let world = new Ayaz('@cezeri.@concert');
$('go').onclick = async () => {
  $('call').classList.remove('after'); clear(); window.boat.rest(); window.boat.big(true, true); open(); A.resume(); playing = true;
  $('call').classList.add('off'); $('note').textContent = ''; delete $('note').dataset.say;
  const wrong = why => { $('note').textContent = why; $('note').className = 'wrong'; end(); };
  try { await learn(); } catch (error) { wrong(error.message); return; }

  world = new Ayaz('@cezeri.@concert');
  // The time of the world is told with every message. The one that came quickest is right.
  world.heard = m => { if (m.now !== undefined) shift = Math.min(shift, A.currentTime - m.now); };
  world.opened = pages => { show(pages); const what = missing(pages); if (what) wrong(what); };
  world.stepped = hear;
  world.closed = why => why ? wrong(why) : playing && !crowd.length ? wrong('Nobody is behind the stage. Press F5 in VS Code, or: ayaz serve .') : end();
  stopIt = playShow(world, hear, () => A.currentTime - shift);
  if (isHome) {
    // The first page of the notebook: nobody is here yet, and nothing is over.
    for (const question of ['Player.is_here()', 'Deer.is_near()', 'Boat.is_still()', 'Curtain.is_closed()']) world.at('@cezeri.@stage').set(question, false);
    world.set('boat.round()', 0);
    // Somebody stands behind it: Ayaz, right now.
    await world.open();
    world.fire('curtain.opened');
  } else {
    // What Ayaz said once, message by message. Everything else happens anew.
    const all = await (await fetch('record.json')).json(), from = A.currentTime + .1, stop = stopIt;
    let i = 0;
    const every = setInterval(() => { while (playing && i < all.length && (all[i].now ?? 0) <= A.currentTime - from) world.hear(all[i++]); }, 5);
    stopIt = () => { stop(); clearInterval(every); };
  }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) end('nobody_looked'); });
}
