// 2.119 (4 Dec 2026): "See how it's solved" links to the chapter of that day's answers video on YouTube.
// Loaded lazily (level-end-watch.js on game pages, the earlier-day list on home), so no page grows by more than a line.
// The nightly video run writes /answer-videos.json into the public site (shorts/answer-links.mjs):
//   { "2026-12-04": { "video": "<YouTube id>", "from": "<when the video goes public, ISO>", "at": { "sudoku": 202, … } } }
// Nothing is loaded from YouTube: the player taps a plain link that opens in a new tab. No list, no link.
// Rules: dailies only, seven games (no Memory Mischief, no Twists), never in kids mode, never before the video is public.
// Finish screen, earlier-day list, home card and Videos page: only once that date is over on the player's own calendar (2.122.1).
// Help: as soon as the video is public, also on today's puzzle; tapping it there counts as help, like Show me the answer.
export const GAMES = ['search', 'crossword', 'weaver', 'lock', 'arrows', 'sudoku', 'sums'];
const NAMES = { search: 'Word Search', crossword: 'Crossword', weaver: 'Word Cloud', lock: 'Letter Lock', arrows: 'Arrow Escape', sudoku: 'Sudoku', sums: 'Sum Spark' };
const DAY = 864e5;
// 2.122 (6 Dec 2026): Ziggle launched, and the answer videos began, on 28 Nov 2026: no video card or link for an earlier day.
export const FIRST_VIDEO_DAY = '2026-11-28';
export const endedEverywhere = (date, now = Date.now()) => now >= Date.parse(`${date}T12:00:00Z`) + DAY;
// 2.122.1: a day's answers show once that day is over on this
// player's own calendar (yesterday from midnight), no longer once it is over everywhere. Today's answers never show.
export const localDay = (now = Date.now()) => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const isOver = (date, now = Date.now(), today = localDay(now)) => date < today;
// 2.122: the days a visitor may watch in full (over on the player's calendar, already public), newest first, with the tall Short when the list names one.
export function days(list, now = Date.now(), today = localDay(now)) {
  return Object.keys(list || {}).filter(date => videoFor(list, '', date, { now, today, whole: true })).sort().reverse()
    .map(date => ({ date, video: list[date].video, short: /^[\w-]{6,20}$/.test(list[date].short || '') ? list[date].short : null,
      at: Object.fromEntries(GAMES.filter(id => Number.isInteger(list[date].at?.[id])).map(id => [id, list[date].at[id]])) }));
}
// "Yesterday's", "Friday's" or "Dec 3's", from the visitor's own calendar.
export function dayName(date, now = Date.now()) {
  const local = new Date(now), key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const back = n => key(new Date(local.getFullYear(), local.getMonth(), local.getDate() - n));
  if (date === back(1)) return 'Yesterday’s';
  const when = new Date(`${date}T12:00:00Z`);
  for (let n = 2; n < 7; n++) if (date === back(n)) return `${when.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })}’s`;
  return `${when.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}’s`;
}
export const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
// The pure rule, tested in answer-link.test.js. `whole` asks for the start of the video instead of one game's chapter.
export function videoFor(list, game, date, { now = Date.now(), today = localDay(now), live = false, whole = false } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || date < FIRST_VIDEO_DAY || (!whole && !GAMES.includes(game))) return null;
  const day = list && Object.hasOwn(list, date) ? list[date] : null;
  if (!day || typeof day.video !== 'string' || !/^[\w-]{6,20}$/.test(day.video)) return null;
  const from = Date.parse(day.from || '');
  if (day.from && !(now >= from)) return null;
  if (!live && !isOver(date, now, today)) return null;
  const at = whole ? 0 : day.at?.[game];
  if (!Number.isInteger(at) || at < 0 || at > 3600) return null;
  return { url: `https://www.youtube.com/watch?v=${day.video}${at ? `&t=${at}s` : ''}`, at: clock(at), name: NAMES[game] || '', games: GAMES.filter(id => Number.isInteger(day.at?.[id])).length };
}

const Z = () => globalThis.Ziggle;
const kids = () => document.documentElement.dataset.kids === 'true' || Boolean(Z()?.profile?.().kidsMode);
let list;
const load = () => (list ??= fetch('/answer-videos.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({})));
let styled = false;
function style() {
  if (styled) return; styled = true;
  if (document.querySelector('link[href*="answer-link.css"]')) return;
  const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = new URL('./answer-link.css', import.meta.url).href; document.head.append(link);
}
const niceDate = date => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
function row(video, title, note, onOpen) {
  style();
  const a = document.createElement('a');
  a.className = 'answer-link'; a.href = video.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.innerHTML = '<span class="answer-play" aria-hidden="true">▶</span><span class="answer-text"><b></b><small></small></span><span class="answer-out" aria-hidden="true">↗</span>';
  a.querySelector('b').textContent = title; a.querySelector('small').textContent = note;
  a.setAttribute('aria-label', `${title}: ${note} Opens YouTube in a new tab.`);
  if (onOpen) a.addEventListener('click', onOpen);
  return a;
}

// The game page's current puzzle, from play-assist.js: [game, date, is it a daily].
const current = () => globalThis.ZiggleHelpFor?.() || null;

async function addToHelp(dialog) {
  const now = current(); dialog.querySelector('.answer-link')?.remove();
  if (!now || !now[2] || kids()) return;
  const [game, date] = now, video = videoFor(await load(), game, date, { live: true });
  if (!video || !dialog.open || dialog.querySelector('.answer-link')) return;
  const live = !isOver(date);
  const link = row(video, 'Still stuck? Watch it solved', `${niceDate(date)} answers video, ${video.name} part (${video.at}).${live ? ' Counts as help, like seeing the answer.' : ''}`,
    // Like "Show me the answer": the daily keeps the streak but gives no points or leaderboard place.
    live ? () => Z()?.markGuided?.(game, false, date) : null);
  dialog.querySelector('.assist-actions')?.after(link);
}

// 2.122: the finish popup plays this puzzle's own part right there after one tap, win or lose (CLAUDE.md rule 38).
async function addToFinish(dialog) {
  const now = current(); dialog.querySelector('.answer-link')?.remove(); dialog.querySelector('.vplayer,.vnote')?.remove();
  if (!now || !now[2] || kids()) return;
  const [game, date] = now, videos = await load(), lost = dialog.dataset.outcome === 'loss';
  // 2.122.1 (win or lose): that puzzle's own part, today's too, once the video is public. No stand-in from another day
  // (nobody who just played today wants yesterday's answer). After a loss, watching today's counts as help, like the Help link.
  const video = videoFor(videos, game, date, { live: true }), title = lost ? 'Watch it solved' : 'See how it’s solved', day = date;
  const help = lost && !isOver(date);
  if (!video || !dialog.open || dialog.querySelector('.answer-link')) return;
  const start = videos[day].at[game], id = videos[day].video;
  // The chapter ends where the next puzzle's starts (the last one runs to the video's end).
  const end = Math.min(...Object.values(videos[day].at).filter(t => Number.isInteger(t) && t > start), Infinity);
  const button = row(video, title, `${video.name} part, from ${video.at} · plays right here${help ? ' · counts as help' : ''}`);
  button.setAttribute('aria-label', `${title}. The video plays here, from YouTube.`); button.querySelector('.answer-out')?.remove();
  button.addEventListener('click', async event => {
    event.preventDefault();
    if (help) Z()?.markGuided?.(game, false, date);
    const { player, note } = await import('./video-player.js');
    const box = player({ id, start, end: Number.isFinite(end) ? end : 0, title: `${niceDate(day)} answers, ${video.name}`, games: [game] });
    if (!box) return;
    button.replaceWith(box, note(id, start)); box.querySelector('.vposter').click();
  });
  dialog.querySelector('.le-actions')?.after(button);
}

// Home: the "Puzzles solved" band. The newest finished day's tall Short (or its wide video), behind a poster.
async function homeBand(band) {
  if (kids()) { band.classList.remove('has-video'); return; }
  const [day] = days(await load());
  if (!day || kids()) return;
  const { player, note } = await import('./video-player.js');
  const tall = Boolean(day.short), id = day.short || day.video, games = GAMES.filter(g => g in day.at);
  const name = dayName(day.date);
  const box = player({ id, tall, title: `${name} puzzles, solved`, badge: tall ? 'Short' : `${games.length} puzzles`, games });
  if (!box) return;
  band.querySelector('[data-watch-title]').textContent = `${name} puzzles, solved`;
  band.querySelector('[data-watch-text]').textContent = `All ${games.length} of ${niceDate(day.date)}’s dailies, one after another, step by step. Today’s answers are never shown here.`;
  band.querySelector('[data-watch-player]').replaceChildren(box, note(id, 0, tall));
  band.classList.add('has-video');
}

// Home: the earlier-day list. A small ▶ beside each game played that day, and the whole video at the bottom.
export async function archive(listEl, date, done = {}) {
  listEl.parentNode.querySelector('.answer-link')?.remove();
  listEl.querySelectorAll('.answer-chip').forEach(chip => { chip.closest('li')?.classList.remove('has-answer'); chip.remove(); });
  if (kids()) return;
  const videos = await load();
  if (listEl.dataset.answersFor && listEl.dataset.answersFor !== date) return;
  const whole = videoFor(videos, '', date, { whole: true });
  if (!whole) return;
  style();
  for (const item of listEl.children) {
    const href = item.querySelector('a')?.getAttribute('href') || '';
    const game = GAMES.find(id => href.includes(id === 'search' || id === 'crossword' ? `game=${id}` : id === 'arrows' ? '/play/index.html' : `/play/${{ weaver: 'weaver', lock: 'lock', sudoku: 'sudoku', sums: 'sums' }[id]}.html`));
    const video = game && done[game] ? videoFor(videos, game, date) : null;
    if (!video) continue;
    const chip = document.createElement('a');
    chip.className = 'answer-chip'; chip.href = video.url; chip.target = '_blank'; chip.rel = 'noopener noreferrer';
    chip.setAttribute('aria-label', `Watch ${video.name} solved on YouTube (${video.at}), opens a new tab`);
    chip.innerHTML = '<span aria-hidden="true">▶</span>';
    item.classList.add('has-answer'); item.append(chip);
  }
  listEl.after(row(whole, 'Watch the whole day solved', `${niceDate(date)} answers · ${whole.games} puzzles`));
}

if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
  const check = dialog => {
    if (!dialog.open) return;
    if (dialog.classList.contains('assist-dialog')) addToHelp(dialog);
    else if (dialog.classList.contains('level-end')) addToFinish(dialog);
  };
  new MutationObserver(records => { for (const r of records) if (r.target.matches?.('dialog.assist-dialog,dialog.level-end')) check(r.target); })
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  document.querySelectorAll('dialog.assist-dialog[open],dialog.level-end[open]').forEach(check);
  const band = document.getElementById('watch');
  if (band) homeBand(band).catch(() => {});
}
