// Focused play (2.21, always on from 2.31): on phones every game starts full screen: the site header, footer and welcome tip are hidden so
// the board has the whole screen, and the Ziggle logo sits at the left of the title bar (it leads home). The corner button in the title bar
// brings the header back (and puts it away again). Loaded on demand (game-frame.js), so
// it costs pages nothing up front. Arrow Escape also has its own full-screen button for big boards; the title-bar button hides itself then.
// Phones held sideways (short and wide) get the same full-screen play: this is the query fit.js uses for data-play-focus (2.41.2).
const compact = matchMedia('(max-width:650px), (max-height:520px) and (orientation:landscape)');
const sideways = matchMedia('(max-height:520px) and (orientation:landscape) and (min-width:651px)');
const bar = document.querySelector('.game-bar');
if (bar) {
  const root = document.documentElement;
  // 2.72.1: the footer is put away only on the games. Training pages (Word Builder, Typing, Emoji & flags, Memory palace, Cube, Lexicon Atlas)
  // keep it at the end of the page on every screen, and on a game it comes back with the header (data-header-back; see compact-focus.css).
  const trainer = Boolean(document.querySelector('main:is(.type-shell,.uni-shell,.pal-shell,.cube-shell)'));
  const hidden = () => [...document.querySelectorAll(trainer ? '.collection-welcome' : 'body>footer,.collection-welcome')];
  const icon = on => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'}"/></svg>`;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'drawer-button focus-toggle'; button.style.minWidth = '44px'; button.style.padding = '0 10px';
  // The Ziggle logo stays on screen while the header is away: a small link at the start of the title bar.
  const mark = document.createElement('a'), logo = document.createElement('img');
  mark.href = '/'; mark.className = 'bar-brand'; mark.setAttribute('aria-label', 'Ziggle home'); logo.src = '/play/art/still/ziggle.svg'; logo.alt = ''; logo.width = logo.height = 38; mark.append(logo);
  Object.assign(mark.style, { display: 'none', flex: 'none', alignItems: 'center', marginRight: '8px' }); bar.prepend(mark);
  let leftFullScreen = false, full = false;
  // Less on screen while you play (2.61): maximized, the level and puzzle pickers and the daily route move into More (the drawer), and come
  // back when the header is shown again. They are moved, not copied, so every button keeps working.
  // 2.77: Arrow Escape keeps only hearts, Paths and Hint by the board; its level picker, Restart, Style, Fit and Grid wait under More.
  const STOW = '.word-shell .puzzle-settings,.sudoku-main .puzzle-controls,#daily-route,.game-shell .game-heading,.game-shell .board-zoom-controls,.game-shell #grid-button,.game-shell .game-panel>.tools';
  const homes = new Map();
  // Arrow Escape's phone layout is only needed here, so its stylesheet loads with this script (same site, no inline styles).
  if (document.getElementById('board-viewport')) { const sheet = document.createElement('link'); sheet.rel = 'stylesheet'; sheet.href = '/play/arrow-phone.css'; document.head.append(sheet); }
  // Full screen on computers and tablets (2.96): only the pickers and headings above the board wait under More; the game's own tools stay.
  const WIDE_STOW = '#daily-route,.game-shell .game-heading';
  // Headings and the how-it-works strip are put away while full screen; the puzzle's own clues and word lists stay.
  const WIDE_HIDE = '.sudoku-main .puzzle-head,.memory-shell .adventure-topline,.word-shell .puzzle-heading,main .play-instructions,main .how-it-works';
  const stow = on => {
    const drawer = document.getElementById('game-drawer'), head = drawer?.querySelector('.drawer-head');
    if (!head) return;
    for (const el of document.querySelectorAll(full ? WIDE_STOW : STOW)) {
      if (on && !homes.has(el)) { const mark = document.createComment('stowed'); el.before(mark); homes.set(el, mark); head.after(el); el.dataset.stowed = ''; if (el.id === 'daily-route') el.open = true; }
      else if (!on && homes.has(el)) { homes.get(el).replaceWith(el); homes.delete(el); delete el.dataset.stowed; if (el.id === 'daily-route') el.open = false; }
    }
  };
  new MutationObserver(() => { if (root.hasAttribute('data-focused') || full) stow(true); }).observe(bar.parentElement, { childList: true });
  new MutationObserver(() => { if (root.hasAttribute('data-focused')) set(true); }).observe(root, { attributes: true, attributeFilter: ['data-daily-run'] });
  // A Help or More button that arrives after the bar was set up gets the same size as the rest.
  new MutationObserver(list => { if (root.hasAttribute('data-focused') && list.some(r => [...r.addedNodes].some(n => n.matches?.('.assist-open,.drawer-button')))) set(true); }).observe(bar, { childList: true });
  const set = on => {
    const tight = innerWidth < 320;
    on = on && compact.matches; mark.style.display = on ? 'flex' : 'none';
    // One standard bar on every game: logo, then the title (or the Today / Practice switch), then the corner button, Help and More, on a single row.
    const put = (el, rules) => { for (const [key, value] of Object.entries(rules)) { if (on && value) el.style.setProperty(key, value, 'important'); else el.style.removeProperty(key); } };
    // Arrow Escape's three-way switch (Today, Practice, Twists) takes a row of its own on an upright phone, so the labels never squeeze.
    const three = !sideways.matches && !!bar.querySelector('.mode-switch[data-three]');
    // 2.98: slim on every phone. Upright: 44 px buttons (touch height) with 5 px of room above and below (2.101), so they never sit on the bar's edge. Sideways, where height is scarce: 36 px, 32 px buttons.
    const low = sideways.matches, tall = low ? '32px' : '44px';
    put(bar, { display: 'flex', 'flex-wrap': three ? 'wrap' : 'nowrap', 'align-items': 'center', gap: tight ? '2px' : low ? '6px' : '8px', padding: three ? '5px 8px' : tight ? '4px 3px' : low ? '0 6px' : '5px 8px', 'min-height': low ? '36px' : '44px', height: 'auto', 'max-height': three ? 'none' : '', 'margin-bottom': low ? '2px' : '4px', 'max-width': '100%', 'box-sizing': 'border-box', overflow: 'hidden' });
    for (const el of bar.children) {
      if (el === mark) { put(el, { flex: 'none', margin: tight ? '0' : '0 2px 0 0' }); logo.width = logo.height = low ? 28 : 38; }
      else if (el.matches('.focus-toggle,.assist-open,.drawer-button')) put(el, { flex: 'none', margin: '0', width: 'auto', height: tall, 'min-height': tall, 'min-width': 'max-content', padding: tight ? '0 3px' : innerWidth <= 340 ? '0 6px' : '0 12px', 'font-size': '14px', 'box-sizing': 'border-box' });
      else if (el.matches('.mode-switch')) put(el, three ? { flex: '1 0 100%', order: '9', 'min-width': '0', margin: '0' } : { flex: '0 1 auto', order: '', 'min-width': '0', margin: '0 auto 0 0' }); // 2.59: its own width, not stretched across the bar (Arrow Escape)
      else if (el.matches('h1')) put(el, { flex: '1 1 0', 'min-width': '0', margin: '0' });
    }
    for (const el of bar.querySelectorAll('.mode-switch button')) put(el, { 'min-height': low ? '26px' : '36px', height: low ? '26px' : '36px' });
    // With the logo in the bar the title gives way: it shortens with … , and it is left to screen readers when the bar also holds the Today / Practice
    // switch (the row would be too crowded on a phone). The game's name is still the page's h1.
    const title = bar.querySelector('h1'), crowded = !three && [...bar.querySelectorAll('.mode-switch,[data-url-switch]')].some(el => el.getClientRects().length); // a hidden switch (the daily route) leaves room for the name
    if (title) { const look = !on ? {} : crowded ? { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', 'white-space': 'nowrap' } : { overflow: 'hidden', 'text-overflow': 'ellipsis', 'white-space': 'nowrap', 'min-width': '0', flex: '1 1 0' };
      for (const key of ['position', 'width', 'height', 'overflow', 'clip', 'white-space', 'text-overflow', 'min-width', 'flex']) { if (key in look) title.style.setProperty(key, look[key], 'important'); else title.style.removeProperty(key); } } // "important": the compact title-bar rules are
    for (const el of hidden()) el.style.setProperty('display', on ? 'none' : '', on ? 'important' : '');
    root.style.setProperty('--header-h', on ? '0px' : '');
    root.toggleAttribute('data-focused', on); root.toggleAttribute('data-header-back', !on && compact.matches);
    stow(on);
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? 'Show the page header' : 'Focus: hide the page header while you play');
    button.title = button.getAttribute('aria-label'); button.innerHTML = icon(on);
    dispatchEvent(new Event('resize'));
  };
  // Full screen on computers and tablets (2.96): the same button, labelled, puts the
  // site header, the footer and the pickers above the board away (data-full), and asks the browser for real full screen where it allows it.
  // Escape, the browser's own exit, or the button again bring everything back. Boards grow by themselves (--fit-top in fit.js).
  const wideLabel = on => `${icon(on)}<span>${on ? 'Exit full screen' : 'Full screen'}</span>`;
  const setWide = on => {
    if (on === full) return;
    if (on && !document.querySelector('link[href="/play/full-screen.css"]')) { const sheet = document.createElement('link'); sheet.rel = 'stylesheet'; sheet.href = '/play/full-screen.css'; document.head.append(sheet); }
    full = on; root.toggleAttribute('data-full', on);
    for (const el of [document.querySelector('body>.collection-header'), document.querySelector('body>footer'), ...hidden(), ...document.querySelectorAll(WIDE_HIDE)]) el?.style.setProperty('display', on ? 'none' : '', on ? 'important' : '');
    root.style.setProperty('--header-h', on ? '0px' : '');
    if (on) stow(true); else { full = true; stow(false); full = false; }
    if (on && typeof root.requestFullscreen === 'function' && !document.fullscreenElement) root.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? 'Exit full screen (Escape)' : 'Full screen: hide the page header while you play');
    button.title = button.getAttribute('aria-label'); button.innerHTML = wideLabel(on);
    scrollTo(0, 0); dispatchEvent(new Event('resize'));
  };
  // Computers and tablets (2.98): a slimmer site header, and the level and puzzle pickers sit in the game bar instead of above the board,
  // with the puzzle heading put away, so the board starts higher. They go back to their place on a phone-sized window.
  const PICK = '.word-shell .puzzle-settings,.sudoku-main .puzzle-controls', docked = new Map(), roomy = matchMedia('(min-width:1200px)'); // narrower windows keep the pickers above the board, so the bar stays one row
  const dock = on => {
    if (trainer) return;
    if (on && !document.querySelector('link[href="/play/wide-bar.css"]')) { const sheet = document.createElement('link'); sheet.rel = 'stylesheet'; sheet.href = '/play/wide-bar.css'; sheet.onload = () => dispatchEvent(new Event('resize')); document.head.append(sheet); }
    root.toggleAttribute('data-wide-bar', on);
    for (const el of document.querySelectorAll(PICK)) {
      if (on && roomy.matches && !docked.has(el) && !el.closest('#game-drawer')) { const mark = document.createComment('docked'); el.before(mark); docked.set(el, mark); const after = bar.querySelector(':scope>.game-bar-items,:scope>.mode-switch'); if (after) after.after(el); else bar.append(el); }
      else if ((!on || !roomy.matches) && docked.has(el)) { docked.get(el).replaceWith(el); docked.delete(el); }
    }
  };
  document.addEventListener('fullscreenchange', () => { if (full && !document.fullscreenElement) setWide(false); });
  const sync = () => {
    button.hidden = false;
    dock(!compact.matches);
    if (compact.matches) { setWide(false); button.style.marginInlineStart = ''; set(!leftFullScreen); }
    else { if (root.hasAttribute('data-focused')) set(false); button.style.marginInlineStart = 'auto'; button.setAttribute('aria-pressed', String(full)); button.setAttribute('aria-label', full ? 'Exit full screen (Escape)' : 'Full screen: hide the page header while you play'); button.title = button.getAttribute('aria-label'); button.innerHTML = wideLabel(full); }
  };
  button.addEventListener('click', () => { if (!compact.matches) { setWide(!full); return; } leftFullScreen = root.hasAttribute('data-focused'); set(!leftFullScreen); });
  addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]') || document.getElementById('game-drawer')?.classList.contains('open') || document.body.classList.contains('arrow-maximized')) return;
    if (full) setWide(false); else if (root.hasAttribute('data-focused')) { leftFullScreen = true; set(false); }
  });
  compact.addEventListener('change', sync); roomy.addEventListener('change', sync); sideways.addEventListener('change', sync);
  // Real full screen (2.60): on touch phones whose browser allows it (Android; iPhones do not for web pages), the first tap on the
  // puzzle also hides the browser's own bars. The corner button, the Back button or Escape leave it, and after that it is not asked again
  // on this visit. The installed app has no browser bars, so it is left alone.
  const canFill = typeof root.requestFullscreen === 'function' && matchMedia('(pointer:coarse) and (hover:none)').matches && !matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
  let declined = false, filled = false;
  if (canFill) {
    addEventListener('pointerup', event => {
      if (declined || document.fullscreenElement || !root.hasAttribute('data-focused') || !compact.matches) return;
      if (!(event.target instanceof Element) || !event.target.closest('main') || event.target.closest('.game-bar,#game-drawer,dialog,a[href]')) return;
      root.requestFullscreen({ navigationUI: 'hide' }).then(() => { filled = true; }, () => { declined = true; });
    }, true);
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && filled) { filled = false; declined = true; } dispatchEvent(new Event('resize')); });
    button.addEventListener('click', () => { if (!root.hasAttribute('data-focused') && document.fullscreenElement) document.exitFullscreen().catch(() => {}); else if (root.hasAttribute('data-focused')) declined = false; });
  }
  bar.insertBefore(button, bar.querySelector('.assist-open,[data-help-bar]') || bar.querySelector('.drawer-button'));
  sync();
}

// Help in the title bar (2.23): the trainers keep their "?" inside the card; give them the same Help button the games have.
if (bar && document.querySelector('main.type-shell,main.uni-shell,main.pal-shell,main.cube-shell') && !bar.querySelector('.assist-open,[data-help-bar]')) {
  const target = document.querySelector('.circle-button[id$="-help"]');
  if (target) {
    const help = document.createElement('button');
    help.type = 'button'; help.className = 'secondary-button assist-open'; help.dataset.helpBar = ''; help.textContent = 'Help'; help.setAttribute('aria-label', 'Help: how this works');
    help.addEventListener('click', () => target.click());
    bar.insertBefore(help, [...bar.querySelectorAll('.drawer-button')].find(button => !button.classList.contains('focus-toggle')) || null);
  }
}
