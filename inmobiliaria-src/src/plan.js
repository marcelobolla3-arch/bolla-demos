export function renderPins(target) {
  if (target) target.innerHTML = "";
}

export function bindCadViewer(viewport, frame) {
  const view = { scale: 1, x: 0, y: 0, dragging: false, px: 0, py: 0 };

  function apply() {
    frame.style.transform = `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`;
  }

  function zoomBy(delta, cx, cy) {
    const next = Math.min(3.2, Math.max(1, view.scale + delta));
    if (next === view.scale) return;
    const rect = viewport.getBoundingClientRect();
    const ox = (cx ?? rect.width / 2) - rect.width / 2;
    const oy = (cy ?? rect.height / 2) - rect.height / 2;
    const ratio = next / view.scale;
    view.x = ox - (ox - view.x) * ratio;
    view.y = oy - (oy - view.y) * ratio;
    view.scale = next;
    if (view.scale === 1) {
      view.x = 0;
      view.y = 0;
    }
    apply();
  }

  viewport.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const rect = viewport.getBoundingClientRect();
      zoomBy(event.deltaY > 0 ? -0.16 : 0.16, event.clientX - rect.left, event.clientY - rect.top);
    },
    { passive: false }
  );

  viewport.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".cad-pin")) return;
    view.dragging = true;
    view.px = event.clientX;
    view.py = event.clientY;
    viewport.setPointerCapture?.(event.pointerId);
  });

  viewport.addEventListener("pointermove", (event) => {
    if (!view.dragging) return;
    view.x += event.clientX - view.px;
    view.y += event.clientY - view.py;
    view.px = event.clientX;
    view.py = event.clientY;
    apply();
  });

  const endDrag = () => {
    view.dragging = false;
  };
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  return {
    zoomIn() {
      zoomBy(0.24);
    },
    zoomOut() {
      zoomBy(-0.24);
    },
    reset() {
      view.scale = 1;
      view.x = 0;
      view.y = 0;
      apply();
    },
  };
}
