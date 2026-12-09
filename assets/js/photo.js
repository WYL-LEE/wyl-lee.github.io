const filmGallery = document.querySelector(".photo-gallery");
const filmViewer = document.querySelector("#film-viewer");
const filmImage = document.querySelector("#film-image");
const filmThumbnails = document.querySelector("#film-thumbnails");
const photoAlbums = document.querySelector("#photo-albums");
const photoAlbum = document.querySelector("#photo-album");
const photoTitle = document.querySelector("#photo-album-title");
const photoEmpty = document.querySelector("#photo-empty");
const photoAutoscrollButton = document.querySelector("#photo-autoscroll");
const albumButtons = [...photoAlbums.querySelectorAll("[data-album]")];
const phoneWidth = matchMedia("(max-width: 600px)");
const tabletWidth = matchMedia("(max-width: 1024px)");
let activeAlbum = "";
let phoneAutoscroll = false;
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
  filmThumbnails.setAttribute("aria-label", filmLabel("照片縮圖", "Photo thumbnails"));
  if (filmViewer.open) {
    renderFilmThumbnails();
    showFilm(filmIndex);
  }
}

function renderFilmThumbnails() {
  filmThumbnails.replaceChildren(...albumPhotos().map((photo, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", photo[lang] || filmLabel(`第 ${index + 1} 張照片`, `Photo ${index + 1}`));
    const image = new Image();
    image.src = photo.src;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    button.append(image);
    button.onclick = () => showFilm(index);
    return button;
  }));
}

function showFilm(index) {
  const photos = albumPhotos();
  if (!photos.length) return;
  filmIndex = (index + photos.length) % photos.length;
  const photo = photos[filmIndex];
  filmImage.src = photo.src;
  filmImage.alt = photo[lang] || filmLabel("街景照片", "Street photograph");
  const caption = [photo[lang], photo.desc?.[lang]].filter(Boolean).join(" · ");
  filmViewer.querySelector("#film-caption").textContent = caption;
  filmViewer.querySelector("#film-caption").hidden = !caption;
  filmViewer.querySelector("#film-count").textContent = `${filmIndex + 1} / ${photos.length}`;
  filmThumbnails.querySelector("[aria-current]")?.removeAttribute("aria-current");
  const current = filmThumbnails.children[filmIndex];
  if (current) {
    current.setAttribute("aria-current", "true");
    const offset = current.getBoundingClientRect().left - filmThumbnails.getBoundingClientRect().left;
    filmThumbnails.scrollLeft += offset - (filmThumbnails.clientWidth - current.offsetWidth) / 2;
  }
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
    renderFilmThumbnails();
    filmViewer.showModal();
    showFilm(index);
  };
  return tile;
}

function renderFilmGallery() {
  updateFilmLanguage();
  if (!activeAlbum) return;
  filmGallery.dataset.album = activeAlbum;
  const button = albumButtons.find((item) => item.dataset.album === activeAlbum);
  photoTitle.textContent = button.querySelector("span").dataset[lang];
  const photos = albumPhotos();
  photoEmpty.hidden = photos.length > 0;
  const isPhoneAlbum = activeAlbum === "phone";
  const autoscroll = isPhoneAlbum && phoneAutoscroll;
  photoAutoscrollButton.hidden = !isPhoneAlbum || photos.length === 0;
  photoAutoscrollButton.textContent = filmLabel("自動滾動", "Auto-scroll");
  photoAutoscrollButton.setAttribute("aria-pressed", String(autoscroll));
  filmGallery.toggleAttribute("data-autoscroll", autoscroll);
  if (activeAlbum === "film" && photoLoadState === "loading") {
    photoEmpty.textContent = filmLabel("底片照片載入中…", "Loading film photos…");
  } else if (activeAlbum === "film" && photoLoadState === "failed") {
    photoEmpty.textContent = filmLabel("照片暫時無法載入，請重新整理頁面。", "Photos could not load. Please refresh.");
  } else {
    photoEmpty.textContent = filmLabel("照片整理中", "Photos coming soon");
  }
  if (isPhoneAlbum && !autoscroll) {
    filmGallery.replaceChildren(...photos.map((photo, index) => createPhotoTile(photo, index, false, index < 2)));
    return;
  }
  const count = phoneWidth.matches ? 2 : tabletWidth.matches && !isPhoneAlbum ? 3 : 4;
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

function getPhotoDrift(target) {
  const column = target.closest(".photo-column-moving");
  const track = column?.firstElementChild;
  const animation = track?.getAnimations().find((item) => item.animationName === "photo-drift");
  const distance = track?.firstElementChild.getBoundingClientRect().height;
  if (!animation || distance <= column.clientHeight) return;

  const { duration, direction } = animation.effect.getTiming();
  return { column, animation, duration, direction, distance };
}

function movePhotoDrift(drift, pixels) {
  const { animation, duration, direction, distance } = drift;
  const offset = pixels * duration / distance;
  const time = animation.currentTime + (direction === "reverse" ? -offset : offset);
  animation.currentTime = ((time % duration) + duration) % duration;
}

filmGallery.addEventListener("wheel", (event) => {
  if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const drift = getPhotoDrift(event.target);
  if (!drift || !event.cancelable) return;

  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? drift.column.clientHeight : 1;
  event.preventDefault();
  movePhotoDrift(drift, event.deltaY * unit);
}, { passive: false });

let photoTouch;

function finishPhotoTouch() {
  photoTouch?.drift.animation.effect.target.style.removeProperty("animation-play-state");
  photoTouch = undefined;
}

filmGallery.addEventListener("touchstart", (event) => {
  finishPhotoTouch();
  if (event.touches.length !== 1) return;
  const drift = getPhotoDrift(event.target);
  if (!drift) return;

  const { clientX, clientY } = event.touches[0];
  drift.animation.effect.target.style.animationPlayState = "paused";
  photoTouch = { drift, x: clientX, y: clientY, dragging: false };
}, { passive: true });

filmGallery.addEventListener("touchmove", (event) => {
  if (!photoTouch || !event.cancelable || event.touches.length !== 1) return;
  const { clientX, clientY } = event.touches[0];
  const deltaY = photoTouch.y - clientY;
  if (!photoTouch.dragging && (Math.abs(deltaY) < 6 || Math.abs(deltaY) <= Math.abs(photoTouch.x - clientX))) return;

  event.preventDefault();
  photoTouch.dragging = true;
  movePhotoDrift(photoTouch.drift, deltaY);
  photoTouch.y = clientY;
}, { passive: false });

filmGallery.addEventListener("touchend", finishPhotoTouch);
filmGallery.addEventListener("touchcancel", finishPhotoTouch);

photoAutoscrollButton.onclick = () => {
  phoneAutoscroll = !phoneAutoscroll;
  renderFilmGallery();
};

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
  filmGallery.querySelectorAll(".photo-gallery > .photo-tile, .photo-strip:not(.photo-repeat) .photo-tile")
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
