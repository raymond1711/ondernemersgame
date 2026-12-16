const mountDistrictMap = (() => {
 const worldWidth = 1536;
 const worldHeight = 1024;
 let saved;

 return viewport => {
  if (!viewport) return;
  const world = viewport.querySelector('.district-world');
  const notice = viewport.parentElement.querySelector('.district-notice');
  const pointers = new Map();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, minimum, scale, x, y, gesture, frame;
  let suppressClick = false;

  function paint() {
   x = Math.min(Math.max(x, Math.min(0, width - worldWidth * scale)), Math.max(0, (width - worldWidth * scale) / 2));
   y = Math.min(Math.max(y, Math.min(0, height - worldHeight * scale)), Math.max(0, (height - worldHeight * scale) / 2));
   world.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
   world.style.setProperty('--map-inverse', 1 / scale);
   world.classList.toggle('detailed', scale >= .48);
   saved = { zoom: scale / minimum, x: (width / 2 - x) / scale, y: (height / 2 - y) / scale };
  }

  function resize() {
   cancelAnimationFrame(frame);
   width = viewport.clientWidth;
   height = viewport.clientHeight;
   minimum = Math.min(width / worldWidth, height / worldHeight);
   if (!minimum) return;
   scale = Math.min(1.25, minimum * (saved?.zoom ?? 1.65));
   x = width / 2 - (saved?.x ?? 805) * scale;
   y = height / 2 - (saved?.y ?? 500) * scale;
   paint();
  }

  function zoom(next, px, py) {
   next = Math.max(minimum, Math.min(1.25, next));
   x = px - (px - x) * next / scale;
   y = py - (py - y) * next / scale;
   scale = next;
   paint();
  }

  function gestureState() {
   const [first, second] = pointers.values();
   if (!second) return first;
   return {
    x: (first.x + second.x) / 2,
    y: (first.y + second.y) / 2,
    distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y))
   };
  }

  function point(event) {
   const rect = viewport.getBoundingClientRect();
   return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  viewport.addEventListener('pointerdown', event => {
   if (event.button !== 0 || event.target.closest('[data-map]') || pointers.size >= 2) return;
   cancelAnimationFrame(frame);
   if (!pointers.size) suppressClick = false;
   pointers.set(event.pointerId, point(event));
   gesture = gestureState();
   if (pointers.size === 2) suppressClick = true;
  });

  viewport.addEventListener('pointermove', event => {
   if (!pointers.has(event.pointerId)) return;
   pointers.set(event.pointerId, point(event));
   const next = gestureState();
   if (!suppressClick && Math.hypot(next.x - gesture.x, next.y - gesture.y) < 6) return;
   suppressClick = true;
   for (const id of pointers.keys()) viewport.setPointerCapture(id);
   x += next.x - gesture.x;
   y += next.y - gesture.y;
   zoom(next.distance ? scale * next.distance / gesture.distance : scale, next.x, next.y);
   gesture = next;
  });

  function release(event) {
   if (pointers.delete(event.pointerId)) gesture = gestureState();
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  const onDisconnect = new MutationObserver(() => {
   if (viewport.isConnected) return;
   cancelAnimationFrame(frame);
   observer.disconnect();
   window.removeEventListener('pointerup', release);
   window.removeEventListener('pointercancel', release);
   onDisconnect.disconnect();
  });

  viewport.addEventListener('wheel', event => {
   event.preventDefault();
   const cursor = point(event);
   cancelAnimationFrame(frame);
   zoom(scale * Math.exp(-event.deltaY * (event.deltaMode ? .035 : .002)), cursor.x, cursor.y);
  }, { passive: false });

  viewport.addEventListener('click', event => {
   if (suppressClick && event.detail && !event.target.closest('[data-map]')) {
    event.stopPropagation();
    return;
   }
   const action = event.target.closest('[data-map]')?.dataset.map;
   if (!action) return;
   cancelAnimationFrame(frame);
   if (action === 'west') {
    notice.hidden = false;
    notice.textContent = 'Deze straat loopt door naar de Woonwijk. Die wijk opent later.';
   }
   const from = scale;
   const to = action === 'west' ? minimum : Math.max(minimum, Math.min(1.25, scale * (action === 'in' ? 1.35 : 1 / 1.35)));
   const anchor = action === 'west' ? 0 : width / 2;
   const start = performance.now();

   function animate(now) {
    const progress = motion.matches ? 1 : Math.min(1, (now - start) / 230);
    zoom(from + (to - from) * (1 - (1 - progress) ** 3), anchor, height / 2);
    if (progress < 1) frame = requestAnimationFrame(animate);
   }

   frame = requestAnimationFrame(animate);
  }, true);

  const observer = new ResizeObserver(resize);
  observer.observe(viewport);
  onDisconnect.observe(document.body, { childList: true, subtree: true });
  resize();
 };
})();
