# İsmail el-Cezerî

*Imagined by Alper Atay, coded with [Claude](https://claude.ai). Claude is an artificial intelligence and can make mistakes. So can we.*

A show named after [Ismail al-Jazari](https://en.wikipedia.org/wiki/Ismail_al-Jazari), in Turkish [İsmail el-Cezerî](https://tr.wikipedia.org/wiki/Cezer%C3%AE). It begins with a copy of his musical boat, and then comes the first age of music, played and shown by scripts in the language [Ayaz](https://github.com/ayaz-lang/ayaz-script-language): stone, wood and fire, then the rattle of those who gather and the bow of those who hunt. From the bone comes a flute and from the skin a drum, and in the end only the fire is left. 

**The boat.** Eight hundred years ago he built four musicians of copper that played in a boat on the pool of a palace: a flute, a harp and two tambourines. A tank empties into a bucket, the bucket tips over, the water turns a wheel, and pegs on its axle lift the arms. Here every order of a script is a peg: it appears on the axle, lifts the arm at its moment, and goes round with it. The boat plays its own tune first. Then it goes up above the stage, keeps time for all, and its musicians move with whatever sounds.

The picture follows his book, and it is simpler: the friends of the ruler and the oars are left out. The tune is our own, because no notes of his are known to us. How the boat worked stands in [The Musical Boat](https://aljazaribook.com/en/2019/08/07/the-musical-boat-en/), and who he was in the [TDV İslâm Ansiklopedisi](https://islamansiklopedisi.org.tr/cezeri-ismail-b-rezzaz).

Open `Concert.ayaz` in VS Code and press F5, or:

```
git clone https://github.com/ayaz-lang/ayaz-lang-project-cezeri
ayaz serve ayaz-lang-project-cezeri
```

The command comes from [Ayaz](https://github.com/ayaz-lang/ayaz-script-language): `cargo install --git https://github.com/ayaz-lang/ayaz-script-language ayaz-command`. There is no other program here: the scripts are Ayaz, and what they command is done by a page in JavaScript.

A page opens in the browser, at `http://localhost:1206`. Press Başla (start); it has sound.

**It is no video.** On the left stand the scripts. A line that is being done lights up, tears itself off and flies to the screen in the middle, bursts into the 1 and 0 of its own letters, and becomes what it speaks of. Behind it is the night that somebody looked up to. On the right stands the story, in the language that is chosen at the top; above floats the boat, and below stand those that go on playing. Change an `.ayaz` file, save it, and press the button again: that is the next show.

| File | What stands in it |
|---|---|
| [Stage.ayaz](src/cezeri/stage/Stage.ayaz) | who is there, and what one can say to them |
| [Concert.ayaz](src/cezeri/concert/Concert.ayaz) | the plan, the notes, and fourteen scripts |
| [words](page/words) | what is told, one file for each language |
| [show.js](page/show.js) | what each command means, and for which moment it is meant; turns the axle of the boat |
| [boat.js](page/boat.js) | draws the boat: the water, the pegs and the arms |
| [stage.js](page/stage.js) | draws and makes the sound, and decides nothing |

What it is to become stands in [docs/film.md](docs/film.md): the history of mankind, told while the song plays.

## What to try

| Change in `Concert.ayaz` | What one sees and hears |
|---|---|
| `log_comes` from 7 to 2 | the log is there at once, and nobody feels it come |
| `await stage.bring(stones)` to `(fire)` | the line becomes a fire |
| in `HarpTune`, `high_do` to `low_la` | the harp of the boat falls down in the middle of its tune |
| `re`, from 587.33 to 293.66 | the flute falls down where it should come home |
| the two `strike(soft, ...)` of the stones to `rest(...)` | one stone alone; the wood has to carry the beat |

`ayaz serve . --record record.json`, in this folder, writes down what Ayaz says in the next show. Put on the web with that file and [ayaz.js](https://github.com/ayaz-lang/ayaz-script-language/blob/main/rust/ayaz-command/page/ayaz.js) beside it, the page plays without anybody behind it.

## Another language

Copy `page/words/en.json` to `page/words/de.json`, and say everything in it anew; the names on the left stay. In `named_after` stands the name of the master as that language writes it, and the page about him in that language. Then write `"de": "Deutsch"` into `page/words/languages.json`, with the name that the language has for itself. It appears in the list at the top right. Whoever looks fetches only the language that he has chosen, so there is room for all the languages of the world. If a language does not say everything, the show does not begin, and the stage says what is missing.

Ayaz never speaks a language himself: `teller.tell(bow_story)` says what is told, and the file says how.

## Code the next age

The show ends with the first age on purpose. What comes after it is for whoever wants to: the clay tablet, the lyre, the water organ of Alexandria, the clocks of al-Jazari, steam, the synthesizer. [docs/film.md](docs/film.md) has a list, and nobody has to keep to it.

1. **Say who is new,** in `Stage.ayaz`: a `type` with the trait `Player`, and what one can tell it.
2. **Write its script,** in `Concert.ayaz`: wait for a round of the boat, tell its story, bring it on the stage, and let it play.
3. **Say what it means,** in `page/show.js`: one line for each new command.
4. **Give it a shape and a voice,** in `page/stage.js`: its name in `players`, a small picture in `paint`, a sound in `sound`.
5. **Tell it in every language,** in `page/words`.

The bow is a good one to copy: look for `bow` in these files. Three things are asked of every age: show what people did and hurt nobody, put a source beside every fact, and use only music that is your own or free.

## How it keeps time

- **All tasks begin together, and each waits for its round:** `wait until boat.round() = log_comes`. Then `repeat until boat.is_still()`.
- **Nothing stumbles.** A command comes a little before it is heard, and says for which moment it is meant. The browser plays it by the clock of the sound.
- **To be silent is a command too,** `sticks.rest(half)`, as in written music.
