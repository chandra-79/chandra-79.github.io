// Arrow Escape's board gestures (2.104.4, loaded on demand by arrow-view.js). The board is the player's to move:
// pinch or Ctrl/trackpad zoom around the fingers or pointer, drag with a mouse whenever the board is bigger than its window.
export default function pan({ viewport, setZoom, zoom }) {
  const at = (x, y) => { const box = viewport.getBoundingClientRect(); return [x - box.left - viewport.clientLeft, y - box.top - viewport.clientTop]; };
  const pinch = new Map();
  let pinchStart = 0, pinchZoom = 1, pinchClick = false;
  const two = () => [...pinch.values()];
  const spread = () => { const [a, b] = two(); return Math.hypot(a.x - b.x, a.y - b.y); };
  viewport.addEventListener('pointerdown', event => {
    if (!pinch.size) pinchClick = false;
    if (event.pointerType !== 'touch') return;
    pinch.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch.size === 2) { pinchClick = true; pinchStart = spread(); pinchZoom = zoom(); }
  });
  viewport.addEventListener('pointermove', event => {
    if (!pinch.has(event.pointerId)) return;
    pinch.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch.size !== 2 || !(pinchStart > 0)) return;
    const [a, b] = two();
    setZoom(Math.round((pinchZoom * spread() / pinchStart) * 20) / 20, ...at((a.x + b.x) / 2, (a.y + b.y) / 2));
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) viewport.addEventListener(type, event => { pinch.delete(event.pointerId); if (pinch.size < 2) pinchStart = 0; });
  viewport.addEventListener('click', event => { if (pinchClick && event.detail !== 0) { pinchClick = false; event.preventDefault(); event.stopImmediatePropagation(); } }, true);

  // Ctrl + wheel, and a trackpad pinch (which browsers send as Ctrl + wheel), zoom around the pointer.
  viewport.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    setZoom(zoom() * Math.exp(-Math.max(-50, Math.min(50, event.deltaY)) / 120), ...at(event.clientX, event.clientY));
  }, { passive: false });

  let dragFrom = null, dragged = false;
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    if (viewport.scrollWidth <= viewport.clientWidth + 1 && viewport.scrollHeight <= viewport.clientHeight + 1) return;
    dragFrom = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop }; dragged = false;
  });
  document.addEventListener('pointermove', event => {
    if (!dragFrom || event.pointerType !== 'mouse') return;
    const dx = event.clientX - dragFrom.x, dy = event.clientY - dragFrom.y;
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    dragged = true; viewport.classList.add('panning');
    viewport.scrollLeft = dragFrom.left - dx; viewport.scrollTop = dragFrom.top - dy;
  });
  document.addEventListener('pointerup', () => { dragFrom = null; viewport.classList.remove('panning'); });
  viewport.addEventListener('click', event => { if (dragged) { event.stopPropagation(); event.preventDefault(); dragged = false; } }, true);
}
