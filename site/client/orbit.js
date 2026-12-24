// Pointer and keyboard rotation with a little inertia. Speeds are in radians per second.

const PER_KEY = { ArrowLeft: [-1.5, 0], ArrowRight: [1.5, 0], ArrowUp: [0, -.9], ArrowDown: [0, .9] };

export function orbit(canvas, view, { min = -.35, max = 1.1, onMove }) {
  let vx = 0, vy = 0, x = 0, y = 0, at = 0, held = false;
  const turn = (dx, dy) => { view.yaw += dx; view.pitch = Math.min(max, Math.max(min, view.pitch + dy)); };
  const release = (e) => { held = false; if (e.timeStamp - at > 80) vx = vy = 0; };

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    held = true; vx = vy = 0; [x, y, at] = [e.clientX, e.clientY, e.timeStamp]; onMove();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!held) return;
    const k = 3.4 / canvas.clientHeight, dx = (e.clientX - x) * k, dy = (e.clientY - y) * k, dt = Math.max(4, e.timeStamp - at) / 1000;
    turn(dx, dy); vx += (dx / dt - vx) * .5; vy += (dy / dt - vy) * .5;
    [x, y, at] = [e.clientX, e.clientY, e.timeStamp]; onMove();
  });
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('keydown', (e) => {
    const v = PER_KEY[e.key];
    if (v) { e.preventDefault(); [vx, vy] = v; onMove(); }
  });
  return {
    get held() { return held; },
    stop() { vx = vy = 0; },
    /** Applies the remaining speed; returns true while the object is held or still coasting. */
    coast(dt) {
      if (held) return true;
      turn(vx * dt, vy * dt);
      const f = Math.exp(-dt * 4.2); vx *= f; vy *= f;
      return Math.abs(vx) + Math.abs(vy) > .012;
    },
  };
}
