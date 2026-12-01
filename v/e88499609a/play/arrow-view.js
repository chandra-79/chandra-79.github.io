const viewport = document.getElementById('board-viewport');
const canvas = document.getElementById('board-canvas');
const board = document.getElementById('board');
const layout = document.querySelector('.play-layout');
const maximize = document.getElementById('board-maximize');
const zoomIn = document.getElementById('board-zoom-in');
const zoomOut = document.getElementById('board-zoom-out');
const zoomFit = document.getElementById('board-zoom-fit');
const zoomLabel = document.getElementById('board-zoom-level');
let zoom = 1, boardSize = 0, viewWidth = 0, viewHeight = 0, maximized = false;
let backgroundStates = [], pointing = false;
// Arrow IDs (computers only) find their own clear spot; loaded on demand to keep the page light.
if (board && globalThis.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches) import('./arrow-labels.js').catch(() => {});

// The board is the player's (2.104.4): zoom keeps the point under the finger or pointer (or the middle) where it was.
function resizeBoard(center = true, ax = viewWidth / 2, ay = viewHeight / 2) {
  const previousLeft = Math.max(12, (viewWidth - boardSize) / 2);
  const x = boardSize ? (viewport.scrollLeft + ax - previousLeft) / boardSize : .5;
  const y = boardSize ? (viewport.scrollTop + ay - 12) / boardSize : .5;
  const same = ax === viewWidth / 2 && ay === viewHeight / 2;
  viewWidth = viewport.clientWidth;
  viewHeight = viewport.clientHeight;
  if (same) { ax = viewWidth / 2; ay = viewHeight / 2; }
  const available = Math.max(1, Math.min(viewWidth, viewHeight) - 24);
  boardSize = Math.round(available * zoom);
  canvas.style.width = `${boardSize}px`;
  canvas.style.height = `${boardSize}px`;
  const nextLeft = Math.max(12, (viewWidth - boardSize) / 2);
  viewport.scrollLeft = center ? Math.max(0, x * boardSize + nextLeft - ax) : 0;
  viewport.scrollTop = center ? Math.max(0, y * boardSize + 12 - ay) : 0;
  zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
  zoomIn.disabled = zoom >= MAX_ZOOM;
  zoomOut.disabled = zoom <= 1;
}

let MAX_ZOOM = 3;
function setZoom(value, ax, ay) {
  zoom = Math.min(MAX_ZOOM, Math.max(1, value));
  resizeBoard(zoom !== 1, ax, ay);
}

zoomIn.addEventListener('click', () => setZoom(zoom + .25));
zoomOut.addEventListener('click', () => setZoom(zoom - .25));
zoomFit.addEventListener('click', () => setZoom(1));

function setMaximized(value) {
  if (value === maximized || !document.getElementById('modal-root').hidden) return;
  maximized = value;
  if (value) {
    const shell = document.querySelector('.game-shell');
    const background = [...document.querySelectorAll('header, .collection-nav'),
      ...shell.children].filter(element => element !== layout);
    backgroundStates = background.map(element => [element, Boolean(element.inert)]);
    for (const [element] of backgroundStates) element.inert = true;
    const menu = document.querySelector('.collection-menu');
    if (menu) menu.open = false;
  } else {
    for (const [element, inert] of backgroundStates) element.inert = inert;
    backgroundStates = [];
  }
  document.body.classList.toggle('arrow-maximized', value);
  maximize.setAttribute('aria-pressed', String(value));
  maximize.innerHTML = value ? '<span aria-hidden="true">↙</span> Restore' : '<span aria-hidden="true">⛶</span> Maximize';
  maximize.setAttribute('aria-label', value ? 'Restore board size (Escape)' : 'Maximize arrow board');
  requestAnimationFrame(() => { resizeBoard(); maximize.focus({ preventScroll: true }); });
}
maximize.addEventListener('click', () => setMaximized(!maximized));

document.addEventListener('keydown', event => {
  pointing = false;
  if (!maximized || !document.getElementById('modal-root').hidden || event.isComposing) return;
  if (event.key === 'Escape') {
    event.preventDefault(); event.stopImmediatePropagation(); setMaximized(false);
  } else if (event.key === 'Tab') {
    const controls = [...layout.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')]
      .filter(control => control.getClientRects().length && !control.closest('[inert]'));
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && (document.activeElement === first || !layout.contains(document.activeElement))) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !layout.contains(document.activeElement))) { event.preventDefault(); first?.focus(); }
  }
}, true);

// Only keyboard play follows the chosen arrow; a tap or click never moves the board the player placed.
viewport.addEventListener('pointerdown', () => { pointing = true; }, true);
function revealArrow(arrow) {
  if (!arrow || zoom <= 1 || pointing) return;
  const marker = arrow.querySelector('.arrow-head') || arrow;
  let bounds = marker.getBoundingClientRect();
  const label = (arrow.querySelector('.arrow-label') || (arrow.dataset?.id && board.querySelector?.(`.label-layer [data-for="${arrow.dataset.id}"]`)))?.getBoundingClientRect();
  if (label?.width && label.height) bounds = {
    left: Math.min(bounds.left, label.left), right: Math.max(bounds.right, label.right),
    top: Math.min(bounds.top, label.top), bottom: Math.max(bounds.bottom, label.bottom),
  };
  const frame = viewport.getBoundingClientRect();
  const left = frame.left + viewport.clientLeft + 12, top = frame.top + viewport.clientTop + 12;
  const right = left + viewport.clientWidth - 24, bottom = top + viewport.clientHeight - 24;
  if (bounds.left < left) viewport.scrollLeft += bounds.left - left;
  else if (bounds.right > right) viewport.scrollLeft += bounds.right - right;
  if (bounds.top < top) viewport.scrollTop += bounds.top - top;
  else if (bounds.bottom > bottom) viewport.scrollTop += bounds.bottom - bottom;
}

viewport.addEventListener('focusin', event => {
  revealArrow(event.target.closest('[data-id]'));
});

let previousSelection = null;
new MutationObserver(() => {
  fitNewBoard();
  const selected = board.querySelector('.arrow-group.selected');
  if (selected !== previousSelection) {
    previousSelection = selected;
    revealArrow(selected);
  }
}).observe(board, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-across'] });

let resizeQueued = false;
new ResizeObserver(() => {
  if (resizeQueued) return;
  resizeQueued = true;
  requestAnimationFrame(() => {
    resizeQueued = false;
    // A small window or bar change (a phone's address bar, a longer message line) keeps the board the size the player chose.
    const fit = Math.max(1, Math.min(viewport.clientWidth, viewport.clientHeight) - 24);
    if (zoom > 1 && boardSize && Math.abs(fit / Math.max(1, Math.min(viewWidth, viewHeight) - 24) - 1) < .15) zoom = Math.min(MAX_ZOOM, Math.max(1, boardSize / fit));
    resizeBoard();
  });
}).observe(viewport);
let lastAcross = 0;
function fitNewBoard() {
  const across = Number(board.dataset?.across) || 0;
  if (!across || across === lastAcross) return;
  lastAcross = across;
  const available = Math.max(1, Math.min(viewport.clientWidth, viewport.clientHeight) - 24);
  MAX_ZOOM = Math.max(3, Math.min(8, (40 * across) / available));
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  const start = Math.max(1, Math.min(MAX_ZOOM, ((coarse ? 14 : 18) * across) / available));
  if (start > 1) { setZoom(start); viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2; viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2; }
  else { zoom = 1; resizeBoard(false); }
}

resizeBoard(false);
// The board may already be drawn before this file runs: size it now, so a first tap never lands on a board that then grows.
fitNewBoard();

// Pinch, drag and wheel zoom load on demand (the page is at its size budget).
import('./arrow-pan.js').then(m => m.default({ viewport, setZoom, zoom: () => zoom })).catch(() => {});
