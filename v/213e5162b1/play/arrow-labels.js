// Arrow Escape: arrow ID labels find a clear spot of their own (30 Nov 2026).
// Before, every label sat just above its arrowhead, so on busy boards labels piled on top of each other
// and later arrows were drawn over earlier labels. Loaded on demand by arrow-view.js on computers only
// (IDs never show on touch screens), so the Arrow Escape page itself carries none of this.
// Each label moves into one layer drawn above every arrow, then a small search puts it next to its own
// arrowhead where it overlaps no other label, no arrow and no badge, staying nearer its own head than
// any other. Selected, hinted and keyboard-focused arrows still light their label up.

const NS = 'http://www.w3.org/2000/svg';
// Sizes on screen, in CSS pixels: labels keep one small size however far the board is zoomed
// (before, a 16-unit label grew to about 26 px on zoomed big boards). Text stays at 11 px, the smallest the site allows.
const SIZE = { h: 14, font: 11, base: 3.9, w0: 4, per: 6.6 };
let scale = 1, placedAt = 0;
const board = globalThis.document?.getElementById('board');

const overlap = (a, b) => Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)) * Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
const box = (cx, cy, w, h) => ({ x1: cx - w / 2, y1: cy - h / 2, x2: cx + w / 2, y2: cy + h / 2 });
const grow = (b, pad) => ({ x1: b.x1 - pad, y1: b.y1 - pad, x2: b.x2 + pad, y2: b.y2 + pad });
const reach = (b, [x, y]) => Math.hypot(Math.max(b.x1 - x, 0, x - b.x2), Math.max(b.y1 - y, 0, y - b.y2));
const near = (a, b, d) => a.x1 < b.x2 + d && b.x1 < a.x2 + d && a.y1 < b.y2 + d && b.y1 < a.y2 + d;

function pointsOf(group) {
  const numbers = (group.querySelector('.arrow-hit')?.getAttribute('d') || '').match(/-?\d+(?:\.\d+)?/g)?.map(Number) || [];
  const points = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) points.push([numbers[i], numbers[i + 1]]);
  return points;
}

function bboxOf(element, pad) {
  try { const b = element.getBBox(); return b.width || b.height ? grow({ x1: b.x, y1: b.y, x2: b.x + b.width, y2: b.y + b.height }, pad) : null; } catch { return null; }
}

/** Places every label of the board. Exported for tests. */
export function placeLabels(arrows, bounds) {
  // arrows: [{ id, points, head:[x,y], dir:[dx,dy], w, h, step, obstacles:[box] }]
  const all = arrows.flatMap(a => a.obstacles.map(o => ({ o, id: a.id, weight: o.weight || 20 })));
  const heads = arrows.map(a => ({ id: a.id, head: a.head }));
  const options = arrows.map(arrow => {
    const { points, head, w, h, step, dir } = arrow, gap = 1.5;
    const anchors = [head];
    // A few spots back along the arrow, in case its head is crowded.
    for (let i = points.length - 1, walked = 0; i > 0 && anchors.length < 2; i--) {
      const [ax, ay] = points[i], [bx, by] = points[i - 1], length = Math.hypot(bx - ax, by - ay);
      for (let t = step; walked + t <= step && t <= length + 0.01 && anchors.length < 2; t += step) anchors.push([ax + (bx - ax) * t / length, ay + (by - ay) * t / length]);
      walked += length;
    }
    const spots = [];
    anchors.forEach((anchor, rank) => {
      for (const ring of [0, 1]) for (const [ux, uy] of [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
        const push = 3 + ring * step * 0.5;
        const b = box(anchor[0] + ux * (w / 2 + gap + push), anchor[1] + uy * (h / 2 + gap + push), w, h);
        const inside = b.x1 >= bounds.x1 && b.y1 >= bounds.y1 && b.x2 <= bounds.x2 && b.y2 <= bounds.y2;
        if (!inside) continue;
        const own = reach(b, head);
        // Prefer the spot the arrow points at, then beside its head, and least behind it (on its own body).
        const facing = ux * dir[0] + uy * dir[1];
        let cost = own * 3 + rank * 20 + (facing > 0 ? 0 : facing < 0 ? 10 : 4) + (ux && uy ? 2 : 0);
        for (const { o, weight } of all) if (near(b, o, 0)) cost += overlap(b, o) * weight;
        // Stay nearer our own head than any other arrow's head, so the label reads as ours.
        for (const other of heads) if (other.id !== arrow.id) {
          const d = reach(b, other.head);
          if (d < own + 3) cost += (own + 3 - d) * 15;
        }
        spots.push({ b, cost });
      }
    });
    if (!spots.length) spots.push({ b: box(head[0], head[1] - h, w, h), cost: 0 });
    return spots.sort((a, b) => a.cost - b.cost).slice(0, 40);
  });
  // Greedy, most crowded first, then a few rounds of improvement against the labels already placed.
  const chosen = new Array(arrows.length);
  const order = arrows.map((_, i) => i).sort((a, b) => options[b][0].cost - options[a][0].cost);
  const costWith = (i, spot) => {
    let cost = spot.cost;
    for (let j = 0; j < chosen.length; j++) if (j !== i && chosen[j] && near(spot.b, chosen[j].b, 1.5)) cost += (overlap(grow(spot.b, 0.75), grow(chosen[j].b, 0.75)) + 1) * 400;
    return cost;
  };
  for (let round = 0; round < 4; round++) {
    let moved = false;
    for (const i of order) {
      let best = chosen[i], bestCost = best ? costWith(i, best) : Infinity;
      for (const spot of options[i]) { if (spot.cost >= bestCost) break; const c = costWith(i, spot); if (c < bestCost) { best = spot; bestCost = c; } }
      if (best !== chosen[i]) { chosen[i] = best; moved = true; }
    }
    if (!moved) break;
  }
  return chosen.map((spot, i) => spot || options[i][0]).map(spot => [(spot.b.x1 + spot.b.x2) / 2, (spot.b.y1 + spot.b.y2) / 2]);
}

let layer = null;

function place(force) {
  const groups = [...board.querySelectorAll(':scope > .arrow-group')];
  const loose = groups.filter(group => group.querySelector('.arrow-label'));
  if (!loose.length && !force) return;
  const shown = board.getBoundingClientRect().width;
  if (!shown) return;
  scale = board.viewBox.baseVal.width / shown;
  placedAt = shown;
  if (!layer || !board.contains(layer)) { layer = document.createElementNS(NS, 'g'); layer.setAttribute('class', 'label-layer'); layer.setAttribute('aria-hidden', 'true'); }
  board.append(layer);
  const view = board.viewBox.baseVal, bounds = { x1: view.x + 2, y1: view.y + 2, x2: view.x + view.width - 2, y2: view.y + view.height - 2 };
  const aw = parseFloat(getComputedStyle(board).getPropertyValue('--aw')) || 4;
  const arrows = [], labels = [];
  for (const group of groups) {
    const label = group.querySelector('.arrow-label') || layer.querySelector(`[data-for="${group.dataset.id}"]`);
    if (!label) continue;
    const points = pointsOf(group);
    if (points.length < 2) continue;
    // Smaller than before (30 Nov 2026: they were too big): a snug box just round the digits.
    const rect = label.querySelector('rect'), text = label.querySelector('text'), digits = (text?.textContent || '').length || 1;
    const w = (SIZE.w0 + digits * SIZE.per) * scale, h = SIZE.h * scale;
    rect?.setAttribute('x', -w / 2); rect?.setAttribute('y', -h / 2); rect?.setAttribute('width', w); rect?.setAttribute('height', h); rect?.setAttribute('rx', 4 * scale); rect?.style.setProperty('stroke-width', `${scale}px`);
    if (text) { text.setAttribute('y', SIZE.base * scale); text.setAttribute('textLength', (digits * SIZE.per - 1) * scale); text.style.fontSize = `${SIZE.font * scale}px`; }
    const head = points.at(-1), before = points.at(-2);
    const step = Math.min(...points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1])).filter(Boolean));
    const obstacles = [];
    for (let i = 1; i < points.length; i++) obstacles.push(Object.assign(grow({ x1: Math.min(points[i - 1][0], points[i][0]), y1: Math.min(points[i - 1][1], points[i][1]), x2: Math.max(points[i - 1][0], points[i][0]), y2: Math.max(points[i - 1][1], points[i][1]) }, aw / 2 + 1.5), { weight: 1.5 }));
    for (const piece of group.querySelectorAll('.arrow-head, .badge, .colour-mark, .link-ring')) { const b = bboxOf(piece, piece.classList.contains('arrow-head') ? aw / 2 + 1.5 : 1); if (b) obstacles.push(b); }
    arrows.push({ id: group.dataset.id, points, head, dir: [Math.sign(head[0] - before[0]), Math.sign(head[1] - before[1])], w, h, step, obstacles });
    labels.push(label);
  }
  const step = Math.max(8, Math.min(...arrows.map(a => a.step)));
  for (const arrow of arrows) arrow.step = step;
  let spots;
  try { spots = placeLabels(arrows, bounds); } catch { spots = arrows.map(a => [a.head[0], a.head[1] - a.h]); }
  labels.forEach((label, i) => {
    label.dataset.for = arrows[i].id;
    label.setAttribute('transform', `translate(${spots[i][0].toFixed(1)},${spots[i][1].toFixed(1)})`);
    layer.append(label);
  });
  sync();
}

/** Mirrors what used to come from the label sitting inside its arrow: shown when selected, hinted or focused; accent when selected. */
function sync() {
  if (!layer) return;
  const dark = document.documentElement.dataset.appearance === 'dark';
  for (const label of layer.children) {
    const group = board.querySelector(`:scope > .arrow-group[data-id="${label.dataset.for}"]`);
    if (!group || group.classList.contains('escaping')) { label.remove(); continue; }
    const selected = group.classList.contains('selected');
    let focused = false;
    try { focused = group.matches(':focus-visible'); } catch {}
    const lit = selected || focused || group.classList.contains('hinted');
    if (lit) label.style.setProperty('display', 'block', 'important'); else label.style.removeProperty('display');
    const rect = label.querySelector('rect'), text = label.querySelector('text');
    for (const [el, prop, value] of [[rect, 'fill', 'var(--accent)'], [rect, 'stroke', 'var(--accent)'], [text, 'fill', dark ? 'var(--paper)' : '#fff']]) {
      if (!el) continue;
      if (selected) el.style.setProperty(prop, value); else el.style.removeProperty(prop);
    }
  }
}

if (board) {
  new MutationObserver(records => {
    // Only a fresh drawing of the board (new arrows) needs placing; our own layer moving in does not.
    if (records.some(r => r.type === 'childList' && r.target === board && [...r.addedNodes].some(n => n.classList?.contains('arrow-group')))) place();
    else if (records.some(r => r.type === 'childList' && r.removedNodes.length && [...r.removedNodes].some(n => n.classList?.contains('arrow-label')))) sync();
    sync();
  }).observe(board, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  board.addEventListener('focusin', sync);
  board.addEventListener('focusout', sync);
  // Zooming or resizing changes how big a board unit is on screen: place again so labels keep their size.
  let timer = 0;
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { const shown = board.getBoundingClientRect().width; if (shown && Math.abs(shown - placedAt) > 2) place(true); }, 120); }).observe(board);
  place();
}
