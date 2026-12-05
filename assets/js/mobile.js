(() => {
  const mobile = matchMedia("(max-width:760px)");
  const top = document.createElement("button");
  top.className = "mobile-top";
  top.type = "button";
  top.textContent = "↑";
  top.setAttribute("aria-label", "返回頂端 / Back to top");
  top.hidden = true;
  document.body.append(top);
  top.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  function update() {
    top.hidden =
      !mobile.matches ||
      scrollY < 350 ||
      !!document.querySelector("#menu.open,#lb.on,dialog[open]");
  }
  addEventListener("scroll", update, { passive: true });
  addEventListener("hashchange", update);
  document.addEventListener("click", () => requestAnimationFrame(update));
  mobile.addEventListener("change", update);
  update();
  document
    .querySelectorAll(".swipe img,#body img")
    .forEach((im) => (im.loading = "lazy"));
  const map = document.querySelector("#travel-map");
  if (map) {
    const hint = document.createElement("p");
    hint.style.cssText = "color:#FFF9EB;font-size:.85rem;margin:8px 0";
    hint.textContent = "手機可用雙指縮放地圖 / Pinch to zoom";
    map.before(hint);
    const sync = () => (hint.hidden = !mobile.matches);
    mobile.addEventListener("change", sync);
    sync();
  }
})();
