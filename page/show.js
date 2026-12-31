// What each order of Ayaz means, and for which moment it is meant. How it looks and sounds stands in stage.js.
{
// An order is given a little before it is heard, and a work is over a little before its sound is. So the next one is always there in time, whatever else the computer does.
const Round = 2, Ahead = .15, Early = .15, Least = .03;

/** One show from beginning to end. 'tell' takes what is to be seen and heard, 'clock' gives the seconds of the world. */
window.playShow = function (world, tell, clock) {
  // When each player has finished what he was told, and what is due when.
  const until = {}, due = [];
  let rounds = 0, turns = 0, next = 0, begin = 0, turning = null;

  const later = (at, act) => { due.push({ at, act }); due.sort((a, b) => a.at - b.at); };
  const wait = end => new Promise(done => later(end - Ahead - Early, done));
  const say = message => tell({ ...message, now: clock() });

  /** What somebody plays stands right behind what he played last. 'value' is null for silence. */
  function play(who, length, value, { script, line }) {
    // Whoever has a place keeps it, also when the order came late; only when it is too late altogether he begins anew.
    const place = Math.max(begin, until[who] ?? 0), at = place >= clock() + Least ? place : clock() + Ahead;
    until[who] = at + length;
    say({ play: who, value, at, length, script, line });
    return wait(at + length);
  }
  function move(what, how, length) { say({ [what]: how, length }); return wait(clock() + length); }
  /** The line flies to the middle and lands when the boat has gone round again. */
  function land(who, fromDeer, { script, line }) {
    const now = Math.max(begin, clock()), lands = next > now ? next : now + Round;
    until[who] = lands;
    say({ bring: who, fromDeer, script, line, until: lands });
    // Whoever stops for it has to know it before he begins once more.
    later(lands - Ahead - Early - .05, () => world.set(`${who}.is_here()`));
    return wait(lands);
  }

  // What one can say to them stands in the package of the stage, and who is there in the one of the concert, where this page is at home.
  world.at('@cezeri.@stage')
    .on('Player.rest', (who, length, call) => play(who, length, null, call))
    .on('Drum.strike', (who, strength, length, call) => play(who, length, strength, call))
    .on('Rattle.shake', (who, strength, length, call) => play(who, length, strength, call))
    .on('Flute.play', (who, note, length, call) => play(who, length, note, call))
    .on('Harp.pluck', (who, note, length, call) => play(who, length, note, call))
    .on('Bow.pluck', (who, note, length, call) => play(who, length, note, call))
    .on('Fire.burn', (who, length, call) => play(who, length, 1, call))
    .on('HandDrum.dum', (who, length, call) => play(who, length, 1, call))
    .on('HandDrum.tek', (who, length, call) => play(who, length, .5, call))
    .on('Stage.bring', (stage, who, call) => land(who, false, call))
    .on('Stage.make', (stage, who, deer, call) => land(who, true, call))
    .on('Stage.write', (stage, story) => say({ write: story }))
    .on('Teller.tell', (teller, story) => say({ tell: story }))
    .on('Sky.appear', (sky, length) => { say({ sky: length }); return wait(clock() + length); })
    .on('Human.sit', () => say({ human: 'sit' }))
    .on('Human.rise', (who, length) => move('human', 'rise', length))
    .on('Human.look_up', (who, length) => move('human', 'look_up', length))
    .on('Human.aim', (who, length) => move('human', 'aim', length))
    .on('Deer.come', (deer, length) => { world.set(`${deer}.is_near()`); return move('deer', 'come', length); })
    .on('Deer.lie_down', (deer, length) => move('deer', 'lie', length))
    .on('Deer.become_stars', (deer, length) => move('deer', 'stars', length))
    .on('Curtain.close', (curtain, length) => { say({ close: length }); world.set(`${curtain}.is_closed()`); return wait(clock() + length + .5); })
    // All four musicians begin in the same moment: when the water has reached the axle.
    .on('Boat.wake_up', (boat, length) => { begin = clock() + length; say({ boat: 'wake', length, until: begin }); return wait(begin); })
    .on('Boat.rise', (boat, length) => { say({ boat: 'rise', length }); return wait(clock() + length); })
    .on('Boat.play', (boat, count) => {
      if (turning) return false;
      [rounds, turns, next] = [count, 0, clock() + .5];
      return new Promise(done => turning = done);
    });

  /** What has come to its end, and whether the boat has gone round again. */
  function look() {
    const now = clock();
    // Before the last ones ask whether they shall go on.
    if (turning && turns === rounds && now >= next - Ahead - Early - .05) world.set('boat.is_still()');
    while (due.length && due[0].at <= now) due.shift().act();
    if (!turning || now < next - Ahead - .05) return;
    begin = next;
    if (turns === rounds) { say({ boat: 'still', until: begin }); turning(); turning = null; return; }
    turns++; next += Round;
    say({ round: turns, at: begin });
    world.set('boat.round()', turns);
    world.fire('boat.turned');
  }
  const looks = setInterval(look, 5);
  return () => clearInterval(looks);
};
}
