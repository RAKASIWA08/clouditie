const detail = document.querySelector("#detail");
const detailContent = document.querySelector("#detail-content");
const backButton = document.querySelector("#detail-back");
const closeButton = document.querySelector("#detail-close");
let currentId = "";
let opener;

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function artwork(file, className, alt = "") {
  const image = make("img", className);
  image.src = `assets/${file}`;
  image.alt = alt;
  image.decoding = "async";
  return image;
}

function thumbnail(item) {
  const image = artwork(item.image, "entry-media");
  if (item.video) {
    image.addEventListener("error", () => {
      image.src = `assets/${item.image}`;
    }, { once: true });
    image.src = `https://i.ytimg.com/vi/${item.video}/hqdefault.jpg`;
  }
  return image;
}

function entryLink(id) {
  const item = catalog[id];
  const anchor = make("a", "entry");
  anchor.href = `#${id}`;
  if (item.image) anchor.append(thumbnail(item));
  const copy = make("span", "entry-copy");
  copy.append(make("span", "entry-label", item.label), make("span", "entry-title", item.title));
  anchor.append(copy);
  return anchor;
}

function videoPlayer(item) {
  const player = make("div", "player");
  const image = thumbnail(item);
  const button = make("button");
  button.type = "button";
  button.append(make("span", "", "▶ Play preview"));
  player.append(image, button);
  button.addEventListener("click", () => {
    const video = make("iframe");
    video.src = `https://www.youtube-nocookie.com/embed/${item.video}?autoplay=1&playsinline=1`;
    video.title = item.title;
    video.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    video.allowFullscreen = true;
    player.replaceChildren(video);
    video.focus();
  });
  return player;
}

function actionsFor(item) {
  const group = make("div", "dialog-actions");
  for (const [index, [label, url]] of item.actions.entries()) {
    const link = make("a", `pill ${index === 0 ? "primary" : "secondary"}`, label);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.href = url;
    group.append(link);
  }
  return group;
}

function getRoute() {
  const id = location.hash.slice(1);
  return Object.hasOwn(catalog, id) ? id : "";
}

function getTrail() {
  return history.state?.portfolioTrail ?? [];
}

function renderRoute() {
  const id = getRoute();
  if (currentId === id) return;
  currentId = id;
  if (!id) {
    detail.close();
    detailContent.replaceChildren();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = undefined;
    return;
  }

  const item = catalog[id];
  const banner = make("div", "dialog-banner");
  if (item.position) {
    const cover = artwork(item.image);
    cover.style.objectPosition = item.position;
    banner.append(cover);
  }
  const title = make("h2", "", item.title);
  title.id = "detail-title";
  title.tabIndex = -1;
  banner.append(make("p", "eyebrow", item.label), title);

  const body = make("div", "dialog-body");
  body.append(make("p", "dialog-description", item.description));
  if (item.entries) {
    const entries = make("div", "entry-grid");
    entries.append(...item.entries.map(entryLink));
    body.append(entries);
  }
  if (item.gallery) {
    const frame = make("div", "detail-art");
    frame.append(artwork(item.image, "", item.alt));
    body.append(frame);
  }
  if (item.video) body.append(videoPlayer(item));
  if (item.actions) body.append(actionsFor(item));
  detailContent.replaceChildren(banner, body);
  backButton.hidden = getTrail().length < 2;
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
  title.focus({ preventScroll: true });
}

function closeDetail() {
  const trail = getTrail();
  if (trail.length) {
    history.go(-trail.length);
    return;
  }
  history.replaceState(null, "", currentId === "katoji" ? "#about" : "#explore");
  renderRoute();
  document.querySelector(location.hash).scrollIntoView({ behavior: "instant" });
}

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = event.target.closest('a[href^="#"]');
  const id = anchor?.hash.slice(1);
  if (!id || !Object.hasOwn(catalog, id)) return;
  event.preventDefault();
  if (!detail.open) opener = anchor;
  history.pushState({ portfolioTrail: [...getTrail(), id] }, "", `#${id}`);
  renderRoute();
});

closeButton.addEventListener("click", closeDetail);
backButton.addEventListener("click", () => history.back());
detail.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeDetail();
});
let backdropPress = false;
detail.addEventListener("pointerdown", (event) => {
  backdropPress = event.target === detail;
});
detail.addEventListener("click", (event) => {
  if (backdropPress && event.target === detail) closeDetail();
  backdropPress = false;
});
window.addEventListener("hashchange", renderRoute);
window.addEventListener("popstate", renderRoute);
renderRoute();
