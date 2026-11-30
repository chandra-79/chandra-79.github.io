// Memory Mischief is an original Ziggle game. All rounds are generated locally.
export const BUDDIES = Object.freeze([
  Object.freeze({ id: 'star', name: 'Star', emoji: '⭐', color: '#e9b949' }),
  Object.freeze({ id: 'moon', name: 'Moon', emoji: '🌙', color: '#6fb7c9' }),
  Object.freeze({ id: 'leaf', name: 'Leaf', emoji: '🌿', color: '#75ad82' }),
  Object.freeze({ id: 'berry', name: 'Berry', emoji: '🍓', color: '#dc8093' }),
  Object.freeze({ id: 'cloud', name: 'Cloud', emoji: '☁️', color: '#75abc6' }),
  Object.freeze({ id: 'comet', name: 'Comet', emoji: '☄️', color: '#e79c65' }),
]);

// Special days (2.72): on a day that themes the Word Search daily, the six friends of the Memory
// Mischief daily dress as the day. Pictures and names only: the trail, the shuffle, the seed and the score are untouched.
const DAY_FRIENDS = Object.freeze({
  space: '🚀 Rocket|🪐 Saturn|🌙 Moon|⭐ Star|🛰️ Satellite|☄️ Comet',
  science: '🔬 Microscope|🧪 Test tube|🧲 Magnet|🧬 DNA|🔭 Telescope|💡 Bulb',
  animals: '🦁 Lion|🐘 Elephant|🦒 Giraffe|🐼 Panda|🦊 Fox|🐧 Penguin',
  nature: '🌲 Pine|🍄 Mushroom|🏔️ Mountain|🍂 Leaf|🦋 Butterfly|🌈 Rainbow',
  ocean: '🦐 Shrimp|🐬 Dolphin|🦀 Crab|🐠 Fish|🐳 Whale|🐚 Shell',
  art: '🎨 Palette|🖌️ Brush|🖼️ Painting|✏️ Pencil|🎭 Masks|🧵 Thread',
  garden: '🌻 Sunflower|🐝 Bee|🌷 Tulip|🐞 Ladybird|🥕 Carrot|🐌 Snail',
  music: '🎸 Guitar|🥁 Drum|🎹 Piano|🎺 Trumpet|🎻 Violin|🎤 Mic',
  kitchen: '☕ Coffee|🍳 Pan|🥄 Spoon|🧁 Cupcake|🫖 Teapot|🥐 Croissant',
  festivals: '🎃 Pumpkin|👻 Ghost|🦇 Bat|🕷️ Spider|🍬 Sweet|🧹 Broom',
  weather: '❄️ Snowflake|⛄ Snowman|🌧️ Rain|☀️ Sun|🌈 Rainbow|⚡ Lightning',
  movies: '🎬 Clapper|🍿 Popcorn|🎥 Camera|🎟️ Ticket|⭐ Star|📽️ Projector',
});
export const DAY_FRIEND_THEMES = Object.freeze(Object.keys(DAY_FRIENDS));
/** The six friends for a day theme as [[picture, name], …], or null for no theme (the six usual friends). */
export const dayFriends = theme => (Object.hasOwn(DAY_FRIENDS, theme) ? DAY_FRIENDS[theme].split('|').map(row => { const at = row.indexOf(' '); return [row.slice(0, at), row.slice(at + 1)]; }) : null);

// A new six every day (2.101, 30 Nov 2026): on a day with no special theme, Today's friends come from one of
// these sets, the same for everyone that day. Pictures and names only: the trail, the shuffle, the seed and the score
// are untouched. `classic` is the six drawn friends, one set among the rest. No purple pictures.
const DAILY_SETS = Object.freeze({
  classic: null,
  bakery: '🥐 Croissant|🧁 Cupcake|🥨 Pretzel|🍩 Donut|🍪 Cookie|🥞 Pancakes',
  pets: '🐱 Cat|🐶 Dog|🐰 Rabbit|🐹 Hamster|🐢 Turtle|🐠 Goldfish',
  farm: '🐄 Cow|🐖 Pig|🐑 Sheep|🐓 Rooster|🐴 Horse|🦆 Duck',
  fruit: '🍎 Apple|🍌 Banana|🍒 Cherries|🍉 Watermelon|🍍 Pineapple|🍋 Lemon',
  veggies: '🥕 Carrot|🥦 Broccoli|🌽 Corn|🍅 Tomato|🥔 Potato|🥒 Cucumber',
  sports: '⚽ Soccer ball|🏀 Basketball|🎾 Tennis ball|🏈 Football|⚾ Baseball|🏓 Ping-pong',
  wheels: '🚗 Car|🚌 Bus|🚂 Train|✈️ Plane|🚲 Bike|⛵ Sailboat',
  safari: '🦁 Lion|🦓 Zebra|🦒 Giraffe|🐘 Elephant|🦛 Hippo|🦏 Rhino',
  bugs: '🐝 Bee|🐞 Ladybug|🦋 Butterfly|🐜 Ant|🐛 Caterpillar|🦗 Cricket',
  birds: '🦉 Owl|🦜 Parrot|🐧 Penguin|🦩 Flamingo|🦅 Eagle|🦢 Swan',
  toys: '🧸 Teddy|🪀 Yo-yo|🪁 Kite|🎈 Balloon|🧩 Puzzle|🎲 Dice',
  beach: '🏖️ Beach|🐚 Shell|🦀 Crab|🍦 Ice cream|🌴 Palm tree|🕶️ Sunglasses',
  snacks: '🍕 Pizza|🍔 Burger|🌭 Hot dog|🍟 Fries|🌮 Taco|🍿 Popcorn',
  sweets: '🍫 Chocolate|🍭 Lollipop|🍮 Pudding|🍰 Cake|🍯 Honey|🥧 Pie',
  camping: '⛺ Tent|🔥 Campfire|🔦 Flashlight|🧭 Compass|🌲 Pine tree|🎒 Backpack',
  toolbox: '🔨 Hammer|🔧 Wrench|✂️ Scissors|🔩 Bolt|📏 Ruler|🧰 Toolbox',
  school: '✏️ Pencil|📚 Books|📐 Triangle|🖍️ Crayon|🔔 Bell|🎨 Paints',
  deep: '🦈 Shark|🐬 Dolphin|🦑 Squid|🐡 Pufferfish|🦞 Lobster|🐳 Whale',
  forest: '🦊 Fox|🦔 Hedgehog|🦌 Deer|🐿️ Squirrel|🦇 Bat|🍄 Mushroom',
  flowers: '🌻 Sunflower|🌷 Tulip|🌹 Rose|🌸 Blossom|🌼 Daisy|🌵 Cactus',
  sky: '☀️ Sun|🌙 Moon|⭐ Star|☁️ Cloud|🌈 Rainbow|⚡ Lightning',
  band: '🎸 Guitar|🥁 Drum|🎹 Piano|🎺 Trumpet|🎻 Violin|🎷 Sax',
  space: '🚀 Rocket|🪐 Saturn|🛸 UFO|🌍 Earth|☄️ Comet|👽 Alien',
  legends: '🐉 Dragon|🏰 Castle|🦖 T. rex|🦕 Long-neck|🧞 Genie|🧜 Mermaid',
  breakfast: '🥚 Egg|🥓 Bacon|🧇 Waffle|🥯 Bagel|🥛 Milk|☕ Coffee',
  closet: '👕 T-shirt|👖 Jeans|🧢 Cap|🧣 Scarf|🧤 Gloves|👟 Sneaker',
  party: '🎉 Popper|🎁 Gift|🎂 Birthday cake|🎈 Balloon|🎊 Confetti|🕯️ Candle',
  home: '🛋️ Couch|🛏️ Bed|🚪 Door|🪑 Chair|🕰️ Clock|💡 Lamp',
  champions: '🏆 Trophy|🥇 Medal|🛹 Skateboard|⛸️ Skate|🎳 Bowling|🏹 Bow',
  scaly: '🐢 Turtle|🐸 Frog|🦎 Lizard|🐊 Crocodile|🐍 Snake|🦖 Dino',
});
export const DAILY_SET_NAMES = Object.freeze(Object.keys(DAILY_SETS));
/** Days before this keep the six drawn friends, so the archive shows what was played then. */
export const DAILY_SETS_FROM = '2026-11-30';
const rows = text => text.split('|').map(row => { const at = row.indexOf(' '); return [row.slice(0, at), row.slice(at + 1)]; });
const dayIndex = date => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date)); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : null; };
const cycleOrder = cycle => shuffle(DAILY_SET_NAMES, randomFor(`memory-sets|${cycle}`));
/**
 * The set for a day with no special theme: every set once per cycle, in a seeded order (Fisher–Yates), so the same
 * set never comes round two days running, even where one cycle meets the next. Null before DAILY_SETS_FROM.
 */
export function dailySetName(date) {
  const day = dayIndex(date);
  if (day === null || !(date >= DAILY_SETS_FROM)) return null;
  const count = DAILY_SET_NAMES.length, cycle = Math.floor(day / count), place = day - cycle * count;
  const order = cycleOrder(cycle);
  if (order[0] === cycleOrder(cycle - 1).at(-1)) [order[0], order[1]] = [order[1], order[0]];
  return order[place];
}
/** Today's six as [[picture, name], …]: a special day's friends first, else the day's set; null means the six drawn friends. */
export function dailyFriends(date, theme = null) {
  if (theme && Object.hasOwn(DAY_FRIENDS, theme)) return dayFriends(theme);
  const name = dailySetName(date);
  return name && DAILY_SETS[name] ? rows(DAILY_SETS[name]) : null;
}

// The practice catalog is frozen once released, so its two purple pictures are swapped as they are shown.
const NOT_PURPLE = Object.freeze({ '🐙': ['🦐', 'Shrimp'], '☂️': ['🌊', 'Wave'] });
/** A practice set's rows with any purple picture swapped for a friendlier one (pictures and names only). */
export const withoutPurple = list => (Array.isArray(list) ? list.map(row => (Array.isArray(row) && Object.hasOwn(NOT_PURPLE, row[0]) ? [...NOT_PURPLE[row[0]]] : row)) : list);

const mode = (label, description, lengths, reverseRounds, watchMs) => Object.freeze({
  label, description, lengths: Object.freeze(lengths),
  reverseRounds: Object.freeze(reverseRounds), watchMs,
});

export const MODES = Object.freeze({
  cozy: mode('Cozy', 'A gentle start. Follow the trail at your own pace.', [3, 3, 4, 4, 5], [], 950),
  curious: mode('Curious', 'A little shuffle, a little rewind, a lot of aha.', [3, 4, 4, 5, 5], [3, 5], 750),
  daring: mode('Daring', 'Longer trails and more mischievous rewinds.', [4, 5, 5, 6, 7], [2, 4, 5], 600),
});

function randomFor(seed) {
  let state = 2166136261;
  for (const char of String(seed)) {
    state = Math.imul(state ^ char.codePointAt(0), 16777619) >>> 0;
  }
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

function shuffle(values, random) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

// Every buddy changes places. Avoid repeating an earlier layout in this session.
function shiftedLayouts(ids, random, count) {
  const layouts = [];
  for (let round = 0; round < count; round++) {
    let layout;
    for (let attempt = 0; attempt < 100; attempt++) {
      const candidate = shuffle(ids, random);
      if (candidate.every((id, index) => id !== ids[index]) &&
        !layouts.some(previous => previous.every((id, index) => id === candidate[index]))) {
        layout = candidate;
        break;
      }
    }
    // Five nonzero rotations provide a bounded, always-valid fallback.
    if (!layout) {
      for (let offset = 1; offset < ids.length; offset++) {
        const candidate = [...ids.slice(offset), ...ids.slice(0, offset)];
        if (!layouts.some(previous => previous.every((id, index) => id === candidate[index]))) {
          layout = candidate;
          break;
        }
      }
    }
    layouts.push(layout);
  }
  return layouts;
}

/**
 * Round is 1-based (1–5). Use a shared string such as "daily-2026-11-02"
 * for a daily challenge, or a new random seed for a fresh adventure.
 * A sequence may revisit a buddy, but never twice in a row.
 */
export function createRound({ mode: modeId = 'curious', round = 1, seed = 1, ease = 0 } = {}) {
  if (!Object.hasOwn(MODES, modeId)) throw new RangeError('Unknown memory difficulty.');
  if (!Number.isInteger(round) || round < 1 || round > 5) throw new RangeError('Memory round must be an integer from 1 to 5.');
  if (!['string', 'number'].includes(typeof seed) || (typeof seed === 'number' && !Number.isFinite(seed))) {
    throw new TypeError('Memory seed must be a string or a finite number.');
  }
  if (!Number.isInteger(ease) || ease < 0 || ease > 2) throw new RangeError('Memory ease must be 0, 1 or 2.');
  const settings = MODES[modeId];
  const initialLayout = BUDDIES.map(buddy => buddy.id);
  const random = randomFor(`${seed}|${modeId}|sequence|${round}`);
  const sequence = [];
  // A fresh adventure can ease a trail by up to two friends (never below three); a shorter trail is the start of the longer one.
  for (let index = 0; index < Math.max(3, settings.lengths[round - 1] - ease); index++) {
    const choices = initialLayout.filter(id => id !== sequence.at(-1));
    sequence.push(choices[Math.floor(random() * choices.length)]);
  }
  const layout = shiftedLayouts(initialLayout, randomFor(`${seed}|${modeId}|layouts`), round).at(-1);
  const rule = settings.reverseRounds.includes(round) ? 'reverse' : 'echo';
  return {
    mode: modeId, round, sequence, initialLayout, layout, rule,
    answer: rule === 'reverse' ? [...sequence].reverse() : [...sequence],
    watchMs: settings.watchMs,
  };
}

/** Five perfect rounds earn 500 sparks. Longer trails forgive a little more. */
export function scoreRound({ length, mistakes = 0, peeks = 0 } = {}) {
  if (!Number.isInteger(length) || length < 1 ||
    !Number.isInteger(mistakes) || mistakes < 0 ||
    !Number.isInteger(peeks) || peeks < 0) {
    throw new RangeError('Scoring needs a positive trail length and nonnegative whole-number mistakes and peeks.');
  }
  return Math.max(0, 100 - mistakes * Math.ceil(60 / length) - peeks * 20);
}

// ---- An adventure under way: kept in the save's `active` field so Back, a reload or a dropped tab loses nothing.
// Only what cannot be rebuilt is kept: the trail and the shuffle come back from the seed, so a saved round can never
// hold a different board. `phase` is 'watch' (the trail is shown again, as after a pause), 'recall' (carry on at
// `cursor`, with no second look) or 'done' (the round is scored; the next one is waiting).
const whole = (value, max) => Number.isInteger(value) && value >= 0 && value <= max;
const TIERS = ['easy', 'medium', 'hard'];
export function saveRound({ day, mode: modeId, seed, daily = false, archive = false, climb = null, round, phase, cursor = 0, score = 0, mistakes = 0, peeks = 0, strain = 0, ease = 0, perfect = false, reverse = false, friends = null }) {
  return { v: 1, day, mode: modeId, seed, daily: Boolean(daily), archive: Boolean(archive), climb: climb ? { tier: climb.tier, index: climb.index, count: climb.count, daily: Boolean(climb.daily), step: climb.step } : null, round, phase, cursor: phase === 'recall' ? cursor : 0, score, mistakes, peeks, strain, ease, perfect: Boolean(perfect), reverse: Boolean(reverse), friends };
}
/**
 * Read a saved adventure back, or null when it is missing, damaged, or a daily or ladder trail from another day
 * (yesterday's half-played daily is never today's). Archive and practice adventures keep; the page decides where they fit.
 */
export function loadRound(raw, today) {
  const s = raw;
  if (!s || typeof s !== 'object' || s.v !== 1 || !Object.hasOwn(MODES, s.mode) || typeof s.seed !== 'string' || s.seed.length > 120) return null;
  if (typeof s.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.day) || !whole(s.round, 5) || s.round < 1 || !['watch', 'recall', 'done'].includes(s.phase)) return null;
  const daily = s.daily === true, archive = daily && s.archive === true;
  let climb = null;
  if (s.climb && !archive) {
    const c = s.climb;
    if (typeof c !== 'object' || !TIERS.includes(c.tier) || !whole(c.index, 100000) || !whole(c.step, 100000) || Boolean(c.daily) !== daily) return null;
    climb = { tier: c.tier, index: c.index, count: Number.isFinite(c.count) ? c.count : Infinity, daily, step: c.step };
  }
  if (!archive && (daily || climb) && s.day !== today) return null;
  const practice = !daily && !climb;
  if (!s.seed.startsWith(daily ? `daily:${s.day}` : climb ? `climb:${s.day}:${climb.tier}:${climb.index}` : 'fresh:')) return null;
  const done = s.phase === 'done', ease = s.ease === 1 && practice ? 1 : 0;
  if (done && s.round === 5) return null;
  const length = createRound({ mode: s.mode, round: s.round, seed: s.seed, ease }).answer.length;
  if (!whole(s.cursor, length - 1) || !whole(s.score, (s.round - (done ? 0 : 1)) * 100) || !whole(s.mistakes, 9999) || !whole(s.peeks, 9999) || !whole(s.strain, 5)) return null;
  let friends = null;
  if (practice && Array.isArray(s.friends) && s.friends.length === 6 && s.friends.every(row => Array.isArray(row) && row.length >= 2 && row.slice(0, 2).every(text => typeof text === 'string' && text.length > 0 && text.length <= 40))) friends = s.friends.map(row => [row[0], row[1]]);
  return { day: s.day, mode: s.mode, seed: s.seed, daily, archive, climb, round: s.round, phase: s.phase, cursor: s.phase === 'recall' ? s.cursor : 0, score: s.score, mistakes: s.mistakes, peeks: s.peeks, strain: s.strain, ease, perfect: s.perfect === true, reverse: s.reverse === true, friends };
}
