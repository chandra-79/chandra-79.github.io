// 2.122 (6 Dec 2026): the Videos page. Every finished day's answers, newest first: the tall Short (when the
// list names one) and the wide video with a button for each puzzle's part. Only days that are over everywhere
// (answer-link.js days()), so today's answers never show. Players load from YouTube only when tapped (video-player.js).
import { days, dayName, clock } from './answer-link.js';
import { player, note } from './video-player.js';

const NAMES = { search: 'Word Search', crossword: 'Crossword', weaver: 'Word Cloud', lock: 'Letter Lock', arrows: 'Arrow Escape', sudoku: 'Sudoku', sums: 'Sum Spark' };
const root = document.getElementById('videos');
const kids = () => document.documentElement.dataset.kids === 'true' || Boolean(globalThis.Ziggle?.profile?.().kidsMode);
const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text) node.textContent = text; return node; };
const longDate = date => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });

function dayBlock(day) {
  const games = Object.keys(day.at), wrap = el('div', 'videos-day');
  const pair = el('div', `videos-pair${day.short ? '' : ' wide-only'}`);
  if (day.short) {
    const tall = el('figure', 'videos-tall');
    tall.append(player({ id: day.short, tall: true, title: `${longDate(day.date)}: all the dailies, solved`, badge: 'Short', games }), el('figcaption', '', 'The Short: every puzzle, one after another'), note(day.short, 0, true));
    pair.append(tall);
  }
  const wide = el('figure', 'videos-wide');
  const slot = el('div', 'videos-slot');
  const show = (start = 0, autoplay = false) => {
    const box = player({ id: day.video, start, title: `${longDate(day.date)} answers`, badge: `${games.length} puzzles`, games });
    slot.replaceChildren(box); wide.querySelector('.vnote')?.replaceWith(note(day.video, start));
    if (autoplay) box.querySelector('.vposter').click();
  };
  const parts = el('div', 'videos-parts');
  parts.setAttribute('role', 'group'); parts.setAttribute('aria-label', 'Jump to a puzzle');
  for (const game of games) {
    const button = el('button', 'videos-part');
    button.type = 'button';
    const img = new Image(24, 24); img.alt = ''; img.src = `/play/art/still/${game}.svg`;
    button.append(img, el('span', '', NAMES[game]), el('small', '', clock(day.at[game])));
    button.setAttribute('aria-label', `Play the ${NAMES[game]} part, from ${clock(day.at[game])}`);
    button.addEventListener('click', () => show(day.at[game], true));
    parts.append(button);
  }
  show();
  wide.append(slot, el('figcaption', '', 'The wide video: tap a puzzle to jump to its part'), parts, note(day.video));
  pair.append(wide);
  wrap.append(pair);
  return wrap;
}

async function start() {
  if (!root) return;
  if (kids()) { root.replaceChildren(el('p', 'videos-wait', 'Videos are switched off in kids mode.')); return; }
  const list = await fetch('/answer-videos.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
  const all = days(list);
  if (!all.length) { root.replaceChildren(el('p', 'videos-wait', 'The first videos appear here once a day is over everywhere. Come back tomorrow!')); return; }
  const [latest, ...rest] = all;
  const first = el('section', 'videos-latest');
  first.setAttribute('aria-labelledby', 'videos-latest-title');
  const h2 = el('h2', '', `${dayName(latest.date)} puzzles, solved`); h2.id = 'videos-latest-title';
  first.append(h2, el('p', 'videos-date', longDate(latest.date)), dayBlock(latest));
  const earlier = el('section', 'videos-earlier');
  if (rest.length) {
    earlier.setAttribute('aria-labelledby', 'videos-earlier-title');
    const h = el('h2', '', 'Earlier days'); h.id = 'videos-earlier-title';
    earlier.append(h);
    for (const day of rest) {
      const details = el('details', 'videos-earlier-day');
      const summary = el('summary', '', longDate(day.date));
      summary.append(el('small', '', `${Object.keys(day.at).length} puzzles${day.short ? ' · Short and wide video' : ''}`));
      details.append(summary);
      details.addEventListener('toggle', () => { if (details.open && !details.querySelector('.videos-day')) details.append(dayBlock(day)); });
      earlier.append(details);
    }
  }
  const channel = el('p', 'videos-channel'), a = el('a', '', 'All of Ziggle’s videos on YouTube');
  a.href = 'https://www.youtube.com/@ziggleapp'; a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.append(Object.assign(el('span', '', ' ↗'), { ariaHidden: 'true' })); channel.append(a);
  root.replaceChildren(first, ...(rest.length ? [earlier] : []), channel);
}
start();
