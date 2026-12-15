(() => {
  const home = document.getElementById("home"),
    flip = document.getElementById("flip");
  if (!home || !flip) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const space = document.createElement("div");
  space.style.height = "clamp(65px,7vw,110px)";
  home.append(space);
  const footer = document.querySelector("footer");
  const style = document.createElement("style");
  style.textContent = `
    #home .quick, #home .flip {
      position:relative; z-index:7;
    }
    #home .quick { pointer-events:none }
    #home .quick a { pointer-events:auto }
    body:has(#home.on) footer {
      position:relative; z-index:7; pointer-events:none;
      text-shadow:0 0 4px var(--bg),0 0 8px var(--bg);
    }
  `;
  document.head.append(style);
  canvas.style.cssText =
    "position:absolute;left:0;top:0;width:100%;pointer-events:none;z-index:5";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  let handles = [],
    images = [],
    frame = 0,
    token = 0,
    w = 0,
    h = 0,
    active = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ready = fetch("content/rain.json")
    .then((r) => r.json())
    .catch(() => [
      "images/decor/draw-2.png",
      "images/decor/draw-3.png",
      "images/decor/draw-5.png",
      "images/decor/draw-6.png",
      "images/decor/draw-7.png",
      "images/decor/draw-9.png",
      "images/decor/draw-10.png",
      "images/decor/draw-11.png",
      "images/decor/draw-12.png",
      "images/decor/draw-14.png",
      "images/decor/draw-20.png",
      "images/decor/draw-21.png",
      "images/decor/draw-26.png",
      "images/decor/draw-27.png",
      "images/decor/draw-29.png",
      "images/decor/draw-31.png",
      "images/decor/draw-34.png",
      "images/decor/draw-39.png",
      "images/decor/draw-44.png",
    ])
    .then((paths) =>
      Promise.all(
        paths.map(
          (src) =>
            new Promise((resolve) => {
              const im = new Image();
              im.onload = () => resolve(im);
              im.onerror = () => resolve(null);
              im.src = src;
            }),
        ),
      ),
    )
    .then((a) => (images = a.filter(Boolean)));
  function floorHeight() {
    return Math.max(document.documentElement.clientHeight,
      Math.ceil((footer || space).getBoundingClientRect().bottom + scrollY));
  }
  function size() {
    w = document.documentElement.clientWidth;
    h = floorHeight();
    canvas.style.height = h + "px";
    canvas.hidden = false;
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * d;
    canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function stop() {
    for (const el of handles) el.remove();
    handles = [];
    token++;
    cancelAnimationFrame(frame);
    active = false;
  }
  async function start() {
    stop();
    const id = token;
    await ready;
    if (id !== token || !home.classList.contains("on") || !images.length) return;
    size();
    if (!w || !h) return;
    active = true;
    const mobile = w < 600;
    const count = images.length;
    const shuffled = [...images].sort(() => Math.random() - 0.5);
    const p = [];
    let spawned = 0,
      tick = 0,
      drag = null,
      until = 0;
    const radius = Math.min(mobile ? 30 : 52, w / Math.max(8, Math.sqrt(count) * 3));
    function spawn() {
      const im = shuffled[spawned % count],
        r = radius * (0.48 + Math.random() * 0.95);
      p.push({
        im,
        r,
        x: r + Math.random() * (w - 2 * r),
        y: -r,
        vx: (Math.random() - 0.5) * 2,
        vy: 0,
        a: Math.random() * 6,
        va: (Math.random() - 0.5) * 0.1,
      });
      const a = p[p.length - 1];
      const el = document.createElement("div");
      el.setAttribute("aria-hidden", "true");
      el.style.cssText =
        "position:absolute;z-index:6;touch-action:none;cursor:grab;background:transparent;border-radius:50%;";
      document.body.append(el);
      handles.push(el);
      a.el = el;
      let lastX = 0,
        lastY = 0,
        lastT = 0,
        offsetX = 0,
        offsetY = 0;
      el.addEventListener("pointerdown", (e) => {
        if (drag || e.button !== 0) return;
        e.preventDefault();
        drag = a;
        el.setPointerCapture(e.pointerId);
        el.style.cursor = "grabbing";
        offsetX = a.x - e.pageX;
        offsetY = a.y - e.pageY;
        lastX = e.pageX;
        lastY = e.pageY;
        lastT = performance.now();
        a.vx = a.vy = 0;
        until = tick + 300;
        if (!active) {
          active = true;
          loop();
        }
      });
      el.addEventListener("pointermove", (e) => {
        if (drag !== a) return;
        const now = performance.now(),
          dt = Math.max(8, now - lastT);
        a.x = Math.max(a.r, Math.min(w - a.r, e.pageX + offsetX));
        a.y = Math.max(a.r, Math.min(h - a.r, e.pageY + offsetY));
        a.vx = Math.max(-20, Math.min(20, ((e.pageX - lastX) * 16) / dt));
        a.vy = Math.max(-20, Math.min(20, ((e.pageY - lastY) * 16) / dt));
        lastX = e.pageX;
        lastY = e.pageY;
        lastT = now;
      });
      function release() {
        if (drag !== a) return;
        if (performance.now() - lastT > 100) a.vx = a.vy = 0;
        drag = null;
        a.va = a.vx * 0.012;
        el.style.cursor = "grab";
        until = tick + Math.ceil(Math.sqrt((2 * h) / 0.22)) + 260;
      }
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
      el.addEventListener("lostpointercapture", release);
      spawned++;
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const a of p) {
        a.el.style.left = a.x - a.r + "px";
        a.el.style.top = a.y - a.r + "px";
        a.el.style.width = a.el.style.height = 2 * a.r + "px";
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.a);
        const scale = (2 * a.r) / Math.max(a.im.naturalWidth, a.im.naturalHeight);
        const iw = a.im.naturalWidth * scale,
          ih = a.im.naturalHeight * scale;
        ctx.drawImage(a.im, -iw / 2, -ih / 2, iw, ih);
        ctx.restore();
      }
    }
    function loop() {
      if (id !== token) return;
      if (spawned < count && tick % 8 === 0) spawn();
      tick++;
      for (const a of p) {
        if (a === drag) continue;
        a.vy += 0.22;
        a.x += a.vx;
        a.y += a.vy;
        a.a += a.va;
        if (a.x < a.r || a.x > w - a.r) {
          a.x = Math.max(a.r, Math.min(w - a.r, a.x));
          a.vx *= -0.4;
        }
        if (a.y > h - a.r) {
          a.y = h - a.r;
          a.vy *= -0.18;
          a.vx *= 0.88;
          a.va *= 0.85;
        }
      }
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < p.length; i++)
          for (let j = 0; j < i; j++) {
            const a = p[i],
              b = p[j],
              dx = a.x - b.x,
              dy = a.y - b.y,
              d = Math.hypot(dx, dy) || 0.001,
              m = (a.r + b.r) * 0.9;
            if (d < m) {
              const nx = dx / d,
                ny = dy / d,
                o = (m - d) / 2;
              if (a !== drag) {
                a.x += nx * o;
                a.y += ny * o;
              }
              if (b !== drag) {
                b.x -= nx * o;
                b.y -= ny * o;
              }
              const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
              if (v < 0) {
                a.vx -= v * nx * 0.52;
                a.vy -= v * ny * 0.52;
                b.vx += v * nx * 0.52;
                b.vy += v * ny * 0.52;
              }
            }
          }
        for (const a of p) {
          a.x = Math.max(a.r, Math.min(w - a.r, a.x));
          a.y = Math.min(h - a.r, a.y);
        }
      }
      draw();
      if (
        drag ||
        tick < Math.max(until, count * 8 + Math.ceil(Math.sqrt((2 * h) / 0.22)) + 260)
      )
        frame = requestAnimationFrame(loop);
      else active = false;
    }
    if (reduced.matches) {
      for (let i = 0; i < count; i++) {
        spawn();
        p[i].x = radius + (i % Math.max(1, Math.floor(w / (radius * 2)))) * radius * 2;
        p[i].y =
          h -
          radius -
          Math.floor(i / Math.max(1, Math.floor(w / (radius * 2)))) * radius * 2;
      }
      draw();
      active = false;
    } else loop();
  }
  let resizeTimer;
  function resize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (home.classList.contains("on") && w &&
          (w !== document.documentElement.clientWidth || h !== floorHeight())) start();
    }, 150);
  }
  addEventListener("resize", resize);
  const observer = new ResizeObserver(resize);
  observer.observe(home);
  observer.observe(document.body);
  addEventListener("hashchange", () => {
    if (home.classList.contains("on")) start();
    else {
      stop();
      canvas.hidden = true;
    }
  });
  if (home.classList.contains("on")) start();
  else canvas.hidden = true;
})();
