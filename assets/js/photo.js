const filmGallery = document.querySelector(".photo-gallery");
const filmViewer = document.querySelector("#film-viewer");
const filmImage = document.querySelector("#film-image");
const photoAlbums = document.querySelector("#photo-albums");
const photoAlbum = document.querySelector("#photo-album");
const photoTitle = document.querySelector("#photo-album-title");
const photoEmpty = document.querySelector("#photo-empty");
const albumButtons = [...photoAlbums.querySelectorAll("[data-album]")];
const phoneWidth = matchMedia("(max-width: 600px)");
const tabletWidth = matchMedia("(max-width: 1024px)");
let activeAlbum = "";
let photoLoadState = "loading";
let filmIndex = 0;

function albumPhotos() {
  return ITEMS.photo.filter((photo) => photo.src && (photo.album || "film") === activeAlbum);
}
let filmPointerStart;

function filmLabel(zh, en) {
  return lang === "zh" ? zh : en;
}

function updateFilmLanguage() {
  filmViewer.querySelector("#film-close").setAttribute("aria-label", filmLabel("關閉照片", "Close photo"));
  filmViewer.querySelector("#film-prev").setAttribute("aria-label", filmLabel("上一張", "Previous photo"));
  filmViewer.querySelector("#film-next").setAttribute("aria-label", filmLabel("下一張", "Next photo"));
  filmViewer.setAttribute("aria-label", filmLabel("照片瀏覽", "Photo viewer"));
  if (filmViewer.open) showFilm(filmIndex);
}

function showFilm(index) {
  const photos = albumPhotos();
  filmIndex = (index + photos.length) % photos.length;
  const photo = photos[filmIndex];
  filmImage.src = photo.src;
  filmImage.alt = photo[lang] || filmLabel("街景照片", "Street photograph");
  const caption = [photo[lang], photo.desc?.[lang]].filter(Boolean).join(" · ");
  filmViewer.querySelector("#film-caption").textContent = caption;
  filmViewer.querySelector("#film-caption").hidden = !caption;
  filmViewer.querySelector("#film-count").textContent = `${filmIndex + 1} / ${photos.length}`;
}

function createPhotoTile(photo, index, repeated, priority) {
  const tile = document.createElement("button");
  tile.className = "photo-tile";
  tile.type = "button";
  if (repeated) {
    tile.tabIndex = -1;
    tile.setAttribute("aria-hidden", "true");
  }
  const image = new Image();
  image.alt = photo[lang] || filmLabel(`街景照片 ${index + 1}`, `Street photograph ${index + 1}`);
  image.loading = priority ? "eager" : "lazy";
  image.decoding = "async";
  if (photo.width && photo.height) {
    image.width = photo.width;
    image.height = photo.height;
  }
  image.src = photo.src;
  tile.append(image);
  tile.onclick = () => {
    showFilm(index);
    filmViewer.showModal();
  };
  return tile;
}

function renderFilmGallery() {
  updateFilmLanguage();
  if (!activeAlbum) return;
  const button = albumButtons.find((item) => item.dataset.album === activeAlbum);
  photoTitle.textContent = button.querySelector("span").dataset[lang];
  const photos = albumPhotos();
  photoEmpty.hidden = photos.length > 0;
  if (activeAlbum === "film" && photoLoadState === "loading") {
    photoEmpty.textContent = filmLabel("底片照片載入中…", "Loading film photos…");
  } else if (activeAlbum === "film" && photoLoadState === "failed") {
    photoEmpty.textContent = filmLabel("照片暫時無法載入，請重新整理頁面。", "Photos could not load. Please refresh.");
  } else {
    photoEmpty.textContent = filmLabel("照片整理中", "Photos coming soon");
  }
  const count = phoneWidth.matches ? 2 : tabletWidth.matches ? 3 : 4;
  const columns = Array.from({ length: Math.min(count, photos.length) }, () => []);
  photos.forEach((photo, index) => columns[index % count].push({ photo, index }));
  filmGallery.replaceChildren(...columns.map((entries) => {
    const column = document.createElement("div");
    column.className = "photo-column";
    const track = document.createElement("div");
    track.className = "photo-track";
    track.style.setProperty("--duration", `${entries.length * 19}s`);
    // Short albums stay static until they have enough photos to fill a column.
    column.classList.toggle("photo-column-moving", entries.length >= 5);
    for (const repeated of [false, true]) {
      if (repeated && entries.length < 5) break;
      const strip = document.createElement("div");
      strip.className = repeated ? "photo-strip photo-repeat" : "photo-strip";
      strip.append(...entries.map(({ photo, index }, position) => createPhotoTile(photo, index, repeated, position < 4)));
      track.append(strip);
    }
    column.append(track);
    return column;
  }));
}

filmGallery.addEventListener("wheel", (event) => {
  if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const column = event.target.closest(".photo-column-moving");
  const track = column?.firstElementChild;
  const drift = track?.getAnimations().find((animation) => animation.animationName === "photo-drift");
  if (!drift || !event.cancelable) return;

  const distance = track.firstElementChild.getBoundingClientRect().height;
  if (distance <= column.clientHeight) return;
  const duration = drift.effect.getComputedTiming().duration;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? column.clientHeight : 1;
  const direction = drift.effect.getTiming().direction === "reverse" ? -1 : 1;
  const time = drift.currentTime + direction * event.deltaY * unit * duration / distance;
  event.preventDefault();
  drift.currentTime = ((time % duration) + duration) % duration;
}, { passive: false });

for (const breakpoint of [phoneWidth, tabletWidth]) {
  breakpoint.addEventListener("change", renderFilmGallery);
}
for (const button of albumButtons) {
  button.onclick = () => {
    activeAlbum = button.dataset.album;
    photoAlbums.hidden = true;
    photoAlbum.hidden = false;
    renderFilmGallery();
    photoTitle.focus();
  };
}
document.querySelector("#photo-back").onclick = () => {
  const button = albumButtons.find((item) => item.dataset.album === activeAlbum);
  activeAlbum = "";
  filmGallery.replaceChildren();
  photoAlbum.hidden = true;
  photoAlbums.hidden = false;
  button.focus();
};
filmViewer.addEventListener("close", () => {
  if (document.activeElement?.classList.contains("photo-tile")) return;
  filmGallery.querySelectorAll(".photo-strip:not(.photo-repeat) .photo-tile")
    .forEach((tile) => {
      if (tile.firstChild.getAttribute("src") === filmImage.getAttribute("src")) {
        tile.focus({ preventScroll: true });
      }
    });
});

filmViewer.querySelector("#film-close").onclick = () => filmViewer.close();
filmViewer.querySelector("#film-prev").onclick = () => showFilm(filmIndex - 1);
filmViewer.querySelector("#film-next").onclick = () => showFilm(filmIndex + 1);
filmViewer.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showFilm(filmIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
filmImage.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") {
    filmPointerStart = { x: event.clientX, y: event.clientY };
    filmImage.setPointerCapture(event.pointerId);
  }
});
filmImage.addEventListener("pointerup", (event) => {
  if (!filmPointerStart) return;
  const dx = event.clientX - filmPointerStart.x;
  const dy = event.clientY - filmPointerStart.y;
  filmPointerStart = undefined;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    showFilm(filmIndex + (dx < 0 ? 1 : -1));
  }
});
filmImage.addEventListener("pointercancel", () => { filmPointerStart = undefined; });

async function loadPhotoAlbums() {
  try {
    const response = await fetch("content/photo.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Photo list unavailable");
    const photos = await response.json();
    if (!Array.isArray(photos)) throw new Error("Invalid photo list");
    ITEMS.photo = photos;
    photoLoadState = "ready";
  } catch {
    photoLoadState = "failed";
  }
  renderFilmGallery();
}
