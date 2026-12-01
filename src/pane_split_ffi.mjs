// Window-manager interactions for the two Animator panes:
// - follow-mouse focus (active border)
// - drag the code ↔ canvas gutter to resize (tiled)
// - Alt+Left drag to float + move a window (Hyprland-style)
// - Alt+T to snap both windows back to the tiled layout

let bound = false;
let zCounter = 30;

const WIN_SEL = ".code-col, .canvas-area, .term-window";

export function mount() {
  if (bound) return;
  bound = true;

  document.addEventListener("pointerover", onPointerOver, true);
  document.addEventListener("mousedown", onMouseDown);
  document.addEventListener("keydown", onKeyDown);
}

function windows() {
  return [...document.querySelectorAll(WIN_SEL)];
}

function focusWindow(win) {
  if (!win) return;
  for (const el of windows()) {
    el.classList.toggle("wm-focused", el === win);
  }
}

function onPointerOver(e) {
  if (document.body.classList.contains("wm-moving")) return;
  if (document.body.classList.contains("col-resizing")) return;
  const win = e.target.closest?.(WIN_SEL);
  if (!win) return;
  focusWindow(win);
}

function appEl() {
  return document.querySelector(".app");
}

function updateFloatingChrome() {
  const app = appEl();
  if (!app) return;
  const floating = windows().some((w) => w.classList.contains("wm-floating"));
  app.classList.toggle("wm-has-floating", floating);
}

function floatWindow(win) {
  if (win.classList.contains("wm-floating")) {
    win.style.zIndex = String(++zCounter);
    return;
  }
  const app = appEl();
  if (!app) return;
  const appRect = app.getBoundingClientRect();
  const rect = win.getBoundingClientRect();
  win.classList.add("wm-floating");
  win.style.position = "absolute";
  win.style.left = `${rect.left - appRect.left}px`;
  win.style.top = `${rect.top - appRect.top}px`;
  win.style.width = `${rect.width}px`;
  win.style.height = `${rect.height}px`;
  win.style.maxWidth = "none";
  win.style.zIndex = String(++zCounter);
  updateFloatingChrome();
  window.dispatchEvent(new Event("animator-col-resize"));
}

function retile() {
  for (const win of windows()) {
    win.classList.remove("wm-floating");
    win.style.position = "";
    win.style.left = "";
    win.style.top = "";
    win.style.width = "";
    win.style.height = "";
    win.style.maxWidth = "";
    win.style.zIndex = "";
  }
  updateFloatingChrome();
  window.dispatchEvent(new Event("animator-col-resize"));
}

function onKeyDown(e) {
  if (!e.altKey) return;
  // Alt+T: retile (ignore when typing in inputs — still ok as a WM chord)
  if (e.code === "KeyT" && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    retile();
  }
}

function onMouseDown(e) {
  // ── Alt + left drag: float and move ─────────────────────────────────────
  if (e.altKey && e.button === 0) {
    const win = e.target.closest?.(WIN_SEL);
    if (!win) return;
    // Don't steal Alt-clicks from Draw Studio overlay.
    if (e.target.closest?.(".draw-studio")) return;
    e.preventDefault();
    e.stopPropagation();
    focusWindow(win);
    floatWindow(win);
    startMove(win, e);
    return;
  }

  // ── Tiled gutter resize ─────────────────────────────────────────────────
  const handle = e.target.closest?.(".col-splitter");
  if (!handle) return;
  if (appEl()?.classList.contains("wm-has-floating")) return;
  e.preventDefault();
  const col = document.querySelector(".code-col");
  const app = appEl();
  if (!col || !app) return;

  handle.classList.add("dragging");
  document.body.classList.add("col-resizing");

  const onMove = (ev) => {
    const rect = app.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(app).paddingLeft) || 0;
    const x = ev.clientX - rect.left - pad;
    const min = 240;
    const max = Math.max(min + 40, rect.width * 0.8);
    const width = Math.min(max, Math.max(min, x));
    col.style.width = `${width}px`;
    col.style.maxWidth = "none";
    window.dispatchEvent(new Event("animator-col-resize"));
  };
  const onUp = () => {
    handle.classList.remove("dragging");
    document.body.classList.remove("col-resizing");
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
  };
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
}

function startMove(win, e) {
  const app = appEl();
  if (!app) return;
  const startX = e.clientX;
  const startY = e.clientY;
  const origLeft = parseFloat(win.style.left) || 0;
  const origTop = parseFloat(win.style.top) || 0;
  const winW = win.offsetWidth;
  const winH = win.offsetHeight;

  document.body.classList.add("wm-moving");
  win.classList.add("wm-dragging");

  const onMove = (ev) => {
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    let left = origLeft + dx;
    let top = origTop + dy;
    // Keep a sliver of the window visible inside the desktop.
    const maxLeft = Math.max(0, app.clientWidth - 48);
    const maxTop = Math.max(0, app.clientHeight - 48);
    left = Math.min(maxLeft, Math.max(8 - winW, left));
    top = Math.min(maxTop, Math.max(8 - winH, top));
    win.style.left = `${left}px`;
    win.style.top = `${top}px`;
  };
  const onUp = () => {
    document.body.classList.remove("wm-moving");
    win.classList.remove("wm-dragging");
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
  };
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
}
