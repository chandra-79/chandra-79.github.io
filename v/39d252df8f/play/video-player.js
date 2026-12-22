// 2.122 (6 Dec 2026): Ziggle's own answer videos play right on the page, but only after a tap.
// Until the tap nothing comes from YouTube: the poster is drawn from Ziggle's own game art. The tap loads YouTube's
// privacy-enhanced player (youtube-nocookie.com), the one outside frame the CSP allows (frame-src in security-headers.mjs).
// Callers: answer-link.js (finish popup, home "Puzzles solved" band) and videos.js (the Videos page). Never in kids mode.
const ID = /^[\w-]{6,20}$/;
// end (2.122.1): stop at the end of that puzzle's chapter, so a finish popup plays only its own puzzle.
export const embedUrl = (id, start = 0, end = 0) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1${start > 0 ? `&start=${start}` : ''}${end > start ? `&end=${end}` : ''}`;
export const watchUrl = (id, start = 0, tall = false) => tall ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}${start > 0 ? `&t=${start}s` : ''}`;
const ART = ['search', 'crossword', 'weaver', 'lock', 'arrows', 'sudoku', 'sums'];
let styled = false;
export function style() {
  if (styled || document.querySelector('link[href*="answer-link.css"]')) { styled = true; return; }
  styled = true;
  const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = new URL('./answer-link.css', import.meta.url).href; document.head.append(link);
}
const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text) node.textContent = text; return node; };

// { id, start, end, tall, title, badge, games: ['sudoku'] } → a poster button that turns into the player when tapped.
export function player({ id, start = 0, end = 0, tall = false, title, badge = '', games = ART }) {
  if (!ID.test(id || '')) return null;
  style();
  const box = el('div', `vplayer ${tall ? 'is-tall' : 'is-wide'}`);
  const poster = el('button', 'vposter');
  poster.type = 'button';
  poster.setAttribute('aria-label', `Play ${title}. The video plays here, from YouTube.`);
  const art = el('span', `vposter-art n${Math.min(games.length, 7)}`);
  art.setAttribute('aria-hidden', 'true');
  for (const game of games.filter(game => ART.includes(game) || game === 'memory')) {
    const img = new Image(64, 64); img.alt = ''; img.decoding = 'async'; img.src = `/play/art/still/${game}.svg`; art.append(img);
  }
  const play = el('span', 'vposter-play'); play.setAttribute('aria-hidden', 'true');
  poster.append(art, play);
  if (badge) poster.append(el('span', 'vposter-badge', badge));
  poster.addEventListener('click', () => {
    if (navigator.onLine === false) { box.dataset.offline = ''; poster.setAttribute('aria-label', 'Videos need an internet connection.'); return; }
    const frame = document.createElement('iframe');
    frame.src = embedUrl(id, start, end);
    frame.title = title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    poster.replaceWith(frame);
    box.classList.add('is-playing');
    frame.focus({ preventScroll: true });
  });
  box.append(poster);
  return box;
}

// The line under every player: where it plays from, and a plain link for anyone who would rather open YouTube.
export function note(id, start = 0, tall = false) {
  const p = el('p', 'vnote', 'Plays from YouTube when you tap. ');
  const a = el('a', '', 'Open on YouTube');
  a.href = watchUrl(id, start, tall); a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.append(Object.assign(el('span', '', ' ↗'), { ariaHidden: 'true' }));
  p.append(a);
  return p;
}
