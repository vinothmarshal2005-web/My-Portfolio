// Mobile nav toggle
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const list = document.querySelector(".nav ul");
  if (toggle && list) {
    toggle.addEventListener("click", () => {
      list.classList.toggle("open");
    });
  }

  const canvas = document.getElementById("node-canvas");
  if (canvas) initNodeField(canvas);
});

// Signature element: a quiet neural-node field, standing in for the
// pattern-detection thread that runs through the CNN / MRI staging work.
function initNodeField(canvas) {
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let w, h, dpr;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const COUNT = 26;
  const nodes = Array.from({ length: COUNT }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.0006,
    vy: (Math.random() - 0.5) * 0.0006,
    r: Math.random() * 1.6 + 1.2,
    phase: Math.random() * Math.PI * 2,
  }));

  const LINK_DIST = 0.22;
  const teal = "69,217,192";
  const amber = "242,166,90";

  let mouse = { x: 0.5, y: 0.25, active: false };
  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - rect.left) / rect.width;
    mouse.y = (e.clientY - rect.top) / rect.height;
    mouse.active = true;
  });
  canvas.addEventListener("pointerleave", () => (mouse.active = false));

  function step(t) {
    ctx.clearRect(0, 0, w, h);

    if (!reduceMotion) {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > 1) n.vx *= -1;
        if (n.y < 0 || n.y > 1) n.vy *= -1;
      }
    }

    // links
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK_DIST) {
          const alpha = (1 - d / LINK_DIST) * 0.35;
          ctx.strokeStyle = `rgba(${teal},${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x * w, a.y * h);
          ctx.lineTo(b.x * w, b.y * h);
          ctx.stroke();
        }
      }
      // link to pointer, evokes a signal being picked up
      if (mouse.active) {
        const dx = nodes[i].x - mouse.x, dy = nodes[i].y - mouse.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK_DIST * 1.4) {
          const alpha = (1 - d / (LINK_DIST * 1.4)) * 0.5;
          ctx.strokeStyle = `rgba(${amber},${alpha})`;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x * w, nodes[i].y * h);
          ctx.lineTo(mouse.x * w, mouse.y * h);
          ctx.stroke();
        }
      }
    }

    // nodes
    for (const n of nodes) {
      const pulse = reduceMotion ? 1 : 0.6 + 0.4 * Math.sin(t / 900 + n.phase);
      ctx.beginPath();
      ctx.arc(n.x * w, n.y * h, n.r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${teal},${0.55 + 0.35 * pulse})`;
      ctx.fill();
    }

    if (!reduceMotion) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
