//// Window-manager chrome for the two panes: follow-mouse focus borders,
//// Alt+drag to float/move, Alt+T to retile, plus the tiled resize gutter.

import lustre/effect.{type Effect}

@external(javascript, "./pane_split_ffi.mjs", "mount")
fn do_mount() -> Nil

/// Attach WM + gutter listeners (safe to call more than once).
pub fn mount() -> Effect(msg) {
  effect.from(fn(_dispatch) { do_mount() })
}
