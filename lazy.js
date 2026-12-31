// Fetch the geometry and shaders only when a shopper requests a model.
export function mountViewer(stage, controls, options) {
  let draw, latest;
  const pending = document.createElement('span');
  pending.className = 'loading-model';
  pending.setAttribute('role', 'status');
  pending.textContent = 'Loading 3D view…';
  stage.replaceChildren(pending);
  controls.hidden = true;
  import('./viewer.js?v=10')
    .then((module) => {
      if (!stage.isConnected || !pending.isConnected) return;
      controls.hidden = false;
      draw = module.mountViewer(stage, controls, options);
      draw(latest);
      if (options && stage.dataset.renderer === 'canvas')
        stage.closest('.photo-well').querySelector('.view-title').textContent = 'Turntable';
    })
    .catch(() => {
      pending.textContent = '3D unavailable. Return to the image and try again.';
    });
  return (colours) => {
    latest = colours;
    draw?.(colours);
  };
}
