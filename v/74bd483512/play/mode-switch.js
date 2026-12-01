// Today / Practice for games that open today's puzzle by address (2.26): word search, crossword and Sudoku. The same pair of buttons
// sits in every daily game's title bar; here a press reloads the page with or without ?daily=1. Loaded on demand by the game frame.
// The address is read live: a game may tidy it after loading (the Games menu's ?resume=1 becomes ?daily=1 or plain), then says so with "ziggle:address".
const box = document.querySelector('.game-bar [data-url-switch]');
if (box) {
  const [today, practice] = box.querySelectorAll('button');
  const now = () => new URL(location.href), onToday = () => now().searchParams.has('daily') && !now().searchParams.has('date');
  const show = () => { today.setAttribute('aria-pressed', String(onToday())); practice.setAttribute('aria-pressed', String(!onToday())); };
  show(); addEventListener('ziggle:address', show);
  const go = daily => { const url = now(); url.searchParams.delete('date'); url.searchParams.delete('resume'); if (daily) url.searchParams.set('daily', '1'); else url.searchParams.delete('daily'); location.assign(url); };
  today.addEventListener('click', () => { if (!onToday()) go(true); });
  practice.addEventListener('click', () => { if (onToday() || now().searchParams.has('date')) go(false); });
}
// Arrow Escape's third choice (2.78): Today, Practice and Twists share one switch across its two pages; a button with data-go opens that page.
for (const button of document.querySelectorAll('.game-bar .mode-switch [data-go]')) button.addEventListener('click', () => location.assign(button.dataset.go));

// The game bar's sound button comes with this file (it costs the pages nothing up front).
import('./sound-switch.js').catch(() => {});

// One "Today ▾" menu button (2.111), like Games ▾ and Train ▾ in the header: the bar shows where you are, and the menu offers Today,
// Practice (and Twists on Arrow Escape). The game's own buttons move into the menu, so every game keeps its own handlers. Esc closes it.
const NOTES = { daily: 'Today’s puzzle, counts for your streak', practice: 'Fresh puzzles, as many as you like', twists: 'Arrows that bend and turn' };
function buildMenus() {
for (const group of document.querySelectorAll('.game-bar .mode-switch')) {
  const buttons = [...group.querySelectorAll('button')];
  if (!buttons.length) continue;
  const holder = document.createElement('div'); holder.className = 'mode-menu';
  const opener = document.createElement('button');
  opener.type = 'button'; opener.className = 'mode-menu-button'; opener.setAttribute('aria-haspopup', 'true'); opener.setAttribute('aria-expanded', 'false');
  opener.innerHTML = '<span class="mode-menu-label"></span><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const panel = document.createElement('div');
  panel.className = 'mode-menu-panel'; panel.id = 'mode-menu-panel'; panel.hidden = true; opener.setAttribute('aria-controls', panel.id);
  // The button sits in the bar itself (not inside the squeezed list of stats beside the title), so its label never gets cut.
  const bar = group.closest('.game-bar'), host = [...bar.children].find(child => child.contains(group));
  if (host === group) group.before(holder); else host.after(holder);
  holder.append(opener); panel.append(group); document.body.append(panel);
  // Sizes the full-screen bar gave the pair while it sat there no longer apply inside the menu.
  group.removeAttribute('style'); for (const button of buttons) button.removeAttribute('style');
  for (const button of buttons) {
    const kind = /twists/.test(button.id) ? 'twists' : /daily/.test(button.id) ? 'daily' : 'practice';
    const name = button.textContent.trim();
    button.dataset.modeName = name;
    button.innerHTML = `<strong class="mode-name">${name}</strong><span class="mode-note">${NOTES[kind]}</span>`;
  }
  const current = () => buttons.find(button => button.getAttribute('aria-pressed') === 'true');
  const label = () => {
    const now = current();
    opener.querySelector('.mode-menu-label').textContent = now?.dataset.modeName || buttons[0].dataset.modeName;
    opener.setAttribute('aria-label', `${now?.dataset.modeName || 'Mode'}: choose Today${buttons.length > 2 ? ', Practice or Twists' : ' or Practice'}`);
  };
  label();
  new MutationObserver(label).observe(group, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
  const isOpen = () => !panel.hidden;
  const place = () => {
    const box = opener.getBoundingClientRect(), width = Math.min(300, innerWidth - 16);
    panel.style.top = `${Math.round(box.bottom + 8)}px`;
    panel.style.left = `${Math.round(Math.max(8, Math.min(box.left, innerWidth - width - 8)))}px`;
    panel.style.width = `${width}px`;
  };
  const close = (focus = true) => {
    if (!isOpen()) return;
    panel.hidden = true; opener.setAttribute('aria-expanded', 'false');
    if (focus) opener.focus({ preventScroll: true });
  };
  const open = () => {
    place(); panel.hidden = false; opener.setAttribute('aria-expanded', 'true');
    (current() || buttons[0]).focus({ preventScroll: true });
  };
  opener.addEventListener('click', () => (isOpen() ? close() : open()));
  // A choice closes the menu; the game's own handler (heard first) does the rest.
  group.addEventListener('click', event => { if (event.target.closest('button')) close(false); });
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
    if (event.key === 'Tab') { close(false); return; }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault(); event.stopPropagation();
    const at = buttons.indexOf(document.activeElement), last = buttons.length - 1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? last : event.key === 'ArrowDown' ? (at + 1) % buttons.length : (at - 1 + buttons.length) % buttons.length;
    buttons[next].focus();
  });
  opener.addEventListener('keydown', event => { if (event.key === 'ArrowDown' && !isOpen()) { event.preventDefault(); open(); } });
  document.addEventListener('pointerdown', event => { if (isOpen() && !panel.contains(event.target) && !opener.contains(event.target)) close(false); }, true);
  addEventListener('resize', () => { if (isOpen()) place(); });
  addEventListener('scroll', () => { if (isOpen()) place(); }, { passive: true });
}
}
// Its styles come first, so the button never shows unstyled; the plain Today / Practice pair stays until then.
if (document.querySelector('.game-bar .mode-switch')) {
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet'; sheet.href = '/play/mode-menu.css';
  sheet.addEventListener('load', () => { buildMenus(); document.documentElement.dataset.modeMenu = ''; dispatchEvent(new Event('ziggle:mode-menu')); }, { once: true }); // 2.112: desktop-read.css keeps the plain pair out of sight until then
  document.head.append(sheet);
}
