(() => {
  const root = document.querySelector("#travel-explorer");
  if (!root) return;
  let items = [],
    routes = {},
    active = null,
    map,
    layer,
    year = "all",
    category = "travel";
  const q = (s) => root.querySelector(s),
    en = () => document.documentElement.lang === "en",
    t = (a, b) => (en() ? b : a);
  const el = (tag, txt) => {
    const e = document.createElement(tag);
    if (txt) e.textContent = txt;
    return e;
  };
  function initMap() {
    if (!window.L || map) return;
    map = L.map(q("#travel-map")).setView([51, 12], 4);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);
    layer = L.layerGroup().addTo(map);
  }
  function draw() {
    initMap();
    if (!map) return;
    map.invalidateSize();
    layer.clearLayers();
    const r = routes[active?.id] || {},
      stops = (r.stops || []).filter(
        (s) => Number.isFinite(s.lat) && Number.isFinite(s.lng),
      );
    const pts = stops.map((s) => [s.lat, s.lng]);
    stops.forEach((s, i) => {
      const m = L.marker(pts[i]).addTo(layer);
      const b = el("div", s.name);
      const a = el("a", t("閱讀旅行", "Read trip"));
      a.href = active.href;
      b.append(el("br"), a);
      m.bindPopup(b);
      m.on("click", () => {
        q("#travel-detail").scrollIntoView({ block: "nearest" });
        q("#travel-stop").textContent = s.name;
      });
    });
    if (r.confirmed && pts.length > 1)
      L.polyline(pts, { color: "#bd5836", weight: 4, dashArray: "7 5" }).addTo(layer);
    if (pts.length > 1) map.fitBounds(pts, { padding: [35, 35], maxZoom: 9 });
    else if (pts.length) map.setView(pts[0], 8);
    else map.setView([51, 12], 4);
  }
  function select(x) {
    active = x;
    render();
  }
  function render() {
    const group = items.filter((x) => (x.category || "travel") === category);
    const visible = group.filter((x) => year === "all" || x.start.startsWith(year));
    q("#travel-general").textContent = t("一般旅行", "Travel");
    q("#travel-christmas").textContent = t("聖誕市集篇", "Christmas markets");
    for (const [id, v] of [
      ["#travel-general", "travel"],
      ["#travel-christmas", "christmas"],
    ])
      q(id).setAttribute("aria-pressed", String(category === v));
    if (!visible.includes(active)) active = visible[0];
    root.querySelectorAll("[data-travel-year]").forEach((b) => {
      b.textContent =
        b.dataset.travelYear === "all" ? t("全部時間", "All time") : b.dataset.travelYear;
      b.setAttribute("aria-pressed", String(b.dataset.travelYear === year));
    });
    q("#travel-layout").className = category;
    const cards = q("#travel-cards");
    const scroll = cards.scrollTop;
    cards.className = category;
    cards.replaceChildren();
    visible.forEach((x) => {
      const b = el("button");
      b.type = "button";
      b.className = "travel-card" + (x === active ? " selected" : "");
      b.setAttribute("aria-pressed", String(x === active));
      const im = el("img");
      im.src = x.src;
      im.alt = "";
      im.loading = "lazy";
      im.onerror = () => {
        im.style.visibility = "hidden";
      };
      const pic = el("div");
      pic.className = "travel-cover";
      pic.append(im);
      b.append(
        pic,
        el("strong", en() ? x.en : x.zh),
        el(
          "small",
          x.end
            ? x.start === x.end
              ? x.start
              : x.start + " — " + x.end
            : t("日期待補", "Date pending"),
        ),
      );
      b.onclick = () => select(x);
      cards.append(b);
    });
    cards.scrollTop = scroll;
    const p = q("#travel-feature");
    p.replaceChildren();
    if (active) {
      const pic = el("div");
      pic.className = "travel-feature-image";
      const im = el("img");
      im.src = active.src;
      im.alt = en() ? active.en : active.zh;
      im.onerror = () => {
        im.remove();
        pic.textContent = t("封面待補", "Cover pending");
      };
      pic.append(im);
      p.append(
        pic,
        el("h3", en() ? active.en : active.zh),
        el(
          "p",
          active.end
            ? active.start === active.end
              ? active.start
              : active.start + " — " + active.end
            : t("日期待補", "Date pending"),
        ),
      );
      const desc = active.desc;
      if (desc)
        p.append(el("p", typeof desc === "string" ? desc : en() ? desc.en : desc.zh));
      const link = el("a", t("閱讀完整旅行紀錄 →", "Read travel diary →"));
      link.href = active.href;
      p.append(link);
      const nav = el("div");
      nav.className = "travel-controls";
      for (const [delta, label] of [
        [-1, t("← 上一段", "← Previous")],
        [1, t("下一段 →", "Next →")],
      ]) {
        const btn = el("button", label);
        btn.disabled = !visible[visible.indexOf(active) + delta];
        btn.onclick = () => select(visible[visible.indexOf(active) + delta]);
        nav.append(btn);
      }
      p.append(nav);
    } else p.append(el("p", t("尚無紀錄", "No entries")));
    const d = q("#travel-detail");
    d.replaceChildren();
    if (active) {
      d.append(el("h3", en() ? active.en : active.zh));
      const r = routes[active.id] || {};
      if (r.origin)
        d.append(
          el("p", t("出發地：", "Departure: ") + (en() ? r.origin.en : r.origin.name)),
        );
      d.append(
        el(
          "p",
          r.confirmed
            ? t("已確認站點順序；連線為示意", "Confirmed stop order; schematic lines")
            : t(
                "已知地點；移動順序及交通方式待補",
                "Known destinations; route order pending",
              ),
        ),
      );
      const stop = el("div");
      stop.id = "travel-stop";
      d.append(stop);
      (r.stops || []).forEach((s) => {
        const b = el("button", s.name);
        b.onclick = () => {
          stop.textContent = s.name;
          if (map) map.setView([s.lat, s.lng], 10);
        };
        d.append(b);
      });
      const a = el("a", t("閱讀完整旅行紀錄 →", "Read travel diary →"));
      a.href = active.href;
      d.append(a);
    }
    draw();
  }
  q("#travel-general").onclick = () => {
    category = "travel";
    year = "all";
    render();
  };
  q("#travel-christmas").onclick = () => {
    category = "christmas";
    year = "all";
    render();
  };
  root.querySelectorAll("[data-travel-year]").forEach(
    (b) =>
      (b.onclick = () => {
        year = b.dataset.travelYear;
        render();
      }),
  );
  Promise.all([
    fetch("trips/index.json", { cache: "no-cache" }).then((r) => r.json()),
    fetch("trips/routes.json")
      .then((r) => r.json())
      .catch(() => ({})),
  ])
    .then(([a, b]) => {
      items = a;
      routes = b;
      render();
    })
    .catch(() => {
      q("#travel-detail").textContent = "旅行資料暫時無法載入";
    });
  addEventListener("hashchange", () => {
    if (location.hash === "#trip") requestAnimationFrame(draw);
  });
  document
    .querySelector("#lang")
    ?.addEventListener("click", () => requestAnimationFrame(render));
})();
