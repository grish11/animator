// Mini-terminal animations and helpers for Animator.

let animTimer = null;
let animRaf = null;
let chromeBound = false;

export function focusInput() {
  const el = document.getElementById("term-input");
  if (el && !el.disabled) {
    el.focus({ preventScroll: true });
    const len = el.value.length;
    try {
      el.setSelectionRange(len, len);
    } catch (_) {}
  }
  scrollToBottom();
}

export function scrollToBottom() {
  const scroll = document.querySelector(".term-scroll");
  if (scroll) scroll.scrollTop = scroll.scrollHeight;
}

/** Click-to-focus + SE resize handle. Safe to call more than once. */
export function mountChrome() {
  if (chromeBound) return;
  chromeBound = true;
  // Capture phase so we win over other handlers and focus is synchronous.
  document.addEventListener("mousedown", onTermPointer, true);
  document.addEventListener("click", onTermClick, true);
}

function onTermClick(e) {
  const win = e.target.closest?.(".term-window");
  if (!win) return;
  if (e.target.closest("button") || e.target.closest(".term-resize")) return;
  focusInput();
}

function onTermPointer(e) {
  if (e.button !== 0) return;
  const win = e.target.closest?.(".term-window");
  if (!win) return;

  if (e.target.closest(".term-resize")) {
    e.preventDefault();
    e.stopPropagation();
    startResize(win, e);
    return;
  }

  if (e.target.closest("button")) return;
  // Alt+drag is owned by the WM mover — don't steal it.
  if (e.altKey) return;

  // Focus immediately on press (not after Lustre round-trip).
  focusInput();
}

function startResize(win, e) {
  const app = document.querySelector(".app");
  if (!app) return;
  const appRect = app.getBoundingClientRect();
  const rect = win.getBoundingClientRect();

  // Pin top/left so growing width/height expands down-right.
  win.style.left = `${rect.left - appRect.left}px`;
  win.style.top = `${rect.top - appRect.top}px`;
  win.style.right = "auto";
  win.style.bottom = "auto";
  win.style.width = `${rect.width}px`;
  win.style.height = `${rect.height}px`;
  win.style.maxWidth = "none";

  const startX = e.clientX;
  const startY = e.clientY;
  const startW = rect.width;
  const startH = rect.height;
  const maxW = app.clientWidth - 16;
  const maxH = app.clientHeight - 16;

  document.body.classList.add("term-resizing");

  const onMove = (ev) => {
    const w = Math.min(maxW, Math.max(280, startW + (ev.clientX - startX)));
    const h = Math.min(maxH, Math.max(160, startH + (ev.clientY - startY)));
    win.style.width = `${w}px`;
    win.style.height = `${h}px`;
  };
  const onUp = () => {
    document.body.classList.remove("term-resizing");
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
    focusInput();
  };
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
}

export function stopAnim() {
  if (animTimer != null) {
    clearInterval(animTimer);
    animTimer = null;
  }
  if (animRaf != null) {
    cancelAnimationFrame(animRaf);
    animRaf = null;
  }
}

export function calendarText() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startPad = first.getDay(); // 0=Sun
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const title = `${months[month]} ${year}`;
  const width = 20;
  const pad = Math.max(0, Math.floor((width - title.length) / 2));
  const lines = [
    " ".repeat(pad) + title,
    "Su Mo Tu We Th Fr Sa",
  ];
  let row = "   ".repeat(startPad);
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = String(d).padStart(2, " ");
    row += cell;
    const dow = (startPad + d - 1) % 7;
    if (dow === 6 || d === daysInMonth) {
      lines.push(row.trimEnd());
      row = "";
    } else {
      row += " ";
    }
  }
  return lines.join("\n");
}

/** Fastfetch-style (also spelled `fasfetch`) sysinfo for the mini-term. */
export function fasfetchText() {
  const mem = (() => {
    try {
      const m = performance.memory;
      if (m && m.usedJSHeapSize) {
        return `${Math.round(m.usedJSHeapSize / 1048576)}MiB / ${Math.round(m.jsHeapSizeLimit / 1048576)}MiB`;
      }
    } catch (_) {}
    return "plenty / ∞";
  })();
  const res = `${window.innerWidth}x${window.innerHeight}`;
  const lines = [
    "          ▗▄▄▄       user@animator",
    "         ▜███▛       -------------",
    "          ▀▀▀        OS: AnimatorOS (NixOS-flavoured)",
    "   ▗▄████▄▄          Host: gleam-dev :8000",
    "  ▟██▛  ▜██▙         Kernel: lustre-wm",
    " ▐██▘    ▝██▌        Uptime: since gleam dev",
    " ▐██  ██  ██▌        Packages: paths, points, vibes",
    " ▐██▙    ▟██▘        Shell: mini-term",
    "  ▝██▙  ▟██▛         Resolution: " + res,
    "   ▝▀████▀▘          DE: Animator tiled WM",
    "                     WM: hypr-gaps (sharp)",
    "                     Terminal: user@animator:~/>",
    "                     CPU: JS event loop @ ∞GHz",
    "                     Memory: " + mem,
    "                     Font: JetBrains Mono",
    "                     Theme: #c4b5fd borders",
  ];
  return lines.join("\n");
}

export function cowsayText(message) {
  const msg = (message && message.trim()) || "moo from animator";
  const width = Math.min(40, Math.max(msg.length, 8));
  const top = " " + "_".repeat(width + 2);
  const bot = " " + "-".repeat(width + 2);
  const line = `| ${msg.padEnd(width, " ")} |`;
  return [
    top,
    line,
    bot,
    "        \\   ^__^",
    "         \\  (oo)\\_______",
    "            (__)\\       )\\/\\",
    "                ||----w |",
    "                ||     ||",
  ].join("\n");
}

const SL_FRAMES = [
  [
    "      ====        ________                ___________ ",
    "  _D _|  |_______/        \\__I_I_____===__|_________| ",
    "   |(_)---  |   H\\________/ |   |        =|___ ___|   ",
    "   /     |  |   H  |  |     |   |         ||_| |_||   ",
    "  |      |  |   H  |__--------------------| [___] |   ",
    "  | ________|___H__/__|_____/[][]~\\_______|       |   ",
    "  |/ |   |-----------I_____I [][] []  D   |=======|__ ",
  ],
  [
    "         ====     ________                ___________ ",
    "     _D _|  |____/        \\__I_I_____===__|_________| ",
    "      |(_)---  | H\\________/ |   |        =|___ ___|  ",
    "      /     |  | H  |  |     |   |         ||_| |_||  ",
    "     |      |  | H  |__--------------------| [___] |  ",
    "     | ________| H__/__|_____/[][]~\\_______|       |  ",
    "     |/ |   |----------I_____I [][] []  D   |=======|_",
  ],
  [
    "            ====  ________                ___________ ",
    "        _D _|  |_/        \\__I_I_____===__|_________| ",
    "         |(_)--- |\\________/ |   |        =|___ ___|  ",
    "         /     | |  |  |     |   |         ||_| |_||  ",
    "        |      | |  |__--------------------| [___] |  ",
    "        | _______|__/__|_____/[][]~\\_______|       |  ",
    "        |/ |   |---------I_____I [][] []  D   |======",
  ],
];

export function runSl(onFrame, onDone) {
  stopAnim();
  let i = 0;
  const shift = (frame, n) =>
    frame.map((line) => " ".repeat(n) + line).join("\n");
  onFrame(shift(SL_FRAMES[0], 0));
  animTimer = setInterval(() => {
    i += 1;
    const frame = SL_FRAMES[i % SL_FRAMES.length];
    const x = Math.min(i * 2, 28);
    onFrame(shift(frame, x));
    if (i >= 18) {
      stopAnim();
      onDone();
    }
  }, 120);
}

export function runMatrix(onFrame, onDone) {
  stopAnim();
  const rows = 12;
  const cols = 48;
  const chars = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ0123456789ABCDEF";
  const colsState = Array.from({ length: cols }, () => ({
    y: Math.floor(Math.random() * rows),
    speed: 1 + Math.floor(Math.random() * 2),
  }));
  let ticks = 0;
  const paint = () => {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(" "));
    for (let c = 0; c < cols; c++) {
      const col = colsState[c];
      col.y = (col.y + col.speed) % (rows + 8);
      for (let trail = 0; trail < 5; trail++) {
        const r = col.y - trail;
        if (r >= 0 && r < rows) {
          grid[r][c] = chars[Math.floor(Math.random() * chars.length)];
        }
      }
    }
    onFrame(grid.map((row) => row.join("")).join("\n"));
    ticks += 1;
    if (ticks > 40) {
      stopAnim();
      onDone();
      return;
    }
    animTimer = setTimeout(() => {
      animRaf = requestAnimationFrame(paint);
    }, 80);
  };
  paint();
}
