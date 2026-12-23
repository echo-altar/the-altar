// The row of cards: starts with the newest release in the middle, and can be dragged with a mouse.
const el = document.getElementById('row');
let moved = false, from = null, dragged = false;
const centre = () => { if (!moved) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; };
['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((e) => el.addEventListener(e, () => { moved = true; }, { passive: true }));
el.addEventListener('dragstart', (e) => e.preventDefault());
el.addEventListener('pointerdown', (e) => {
  dragged = false;
  from = e.pointerType === 'mouse' && e.button === 0 ? { x: e.clientX, left: el.scrollLeft } : null;
});
el.addEventListener('pointermove', (e) => {
  if (!from) return;
  if (!(e.buttons & 1)) { from = null; return; }
  const d = e.clientX - from.x;
  if (!dragged && Math.abs(d) > 5) { dragged = true; el.setPointerCapture(e.pointerId); }
  if (dragged) el.scrollLeft = from.left - d;
});
el.addEventListener('pointerup', () => { from = null; });
// A drag never opens the card under it.
el.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
const watch = new ResizeObserver(centre);
watch.observe(el);
watch.observe(el.firstElementChild);
centre();
