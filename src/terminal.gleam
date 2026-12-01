//// Mini terminal overlay helpers: static command text + animated FFI runners.

import gleam/string
import lustre/effect.{type Effect}

@external(javascript, "./terminal_ffi.mjs", "calendarText")
fn do_calendar() -> String

@external(javascript, "./terminal_ffi.mjs", "fasfetchText")
fn do_fasfetch() -> String

@external(javascript, "./terminal_ffi.mjs", "cowsayText")
fn do_cowsay(message: String) -> String

@external(javascript, "./terminal_ffi.mjs", "runSl")
fn do_run_sl(on_frame: fn(String) -> Nil, on_done: fn() -> Nil) -> Nil

@external(javascript, "./terminal_ffi.mjs", "runMatrix")
fn do_run_matrix(on_frame: fn(String) -> Nil, on_done: fn() -> Nil) -> Nil

@external(javascript, "./terminal_ffi.mjs", "stopAnim")
fn do_stop_anim() -> Nil

@external(javascript, "./terminal_ffi.mjs", "focusInput")
fn do_focus_input() -> Nil

@external(javascript, "./terminal_ffi.mjs", "scrollToBottom")
fn do_scroll_to_bottom() -> Nil

@external(javascript, "./terminal_ffi.mjs", "mountChrome")
fn do_mount_chrome() -> Nil

/// Banner shown when the terminal opens.
pub fn welcome() -> String {
  "Animator shell — type a command and press Enter.

  help       list commands
  sl         steam locomotive
  cal        calendar
  cmatrix    digital rain
  fasfetch   fastfetch-style sysinfo
  cowsay     ASCII cow (cowsay hi)
  clear      clear the screen
  exit       close the terminal"
}

pub fn calendar() -> String {
  do_calendar()
}

pub fn fasfetch() -> String {
  do_fasfetch()
}

pub fn cowsay(message: String) -> String {
  do_cowsay(message)
}

pub fn stop() -> Effect(msg) {
  effect.from(fn(_dispatch) { do_stop_anim() })
}

pub fn focus() -> Effect(msg) {
  effect.from(fn(_dispatch) { do_focus_input() })
}

pub fn scroll() -> Effect(msg) {
  effect.from(fn(_dispatch) { do_scroll_to_bottom() })
}

/// Bind click-to-focus + resize handle (idempotent).
pub fn mount_chrome() -> Effect(msg) {
  effect.from(fn(_dispatch) { do_mount_chrome() })
}

pub fn run_sl(
  on_frame: fn(String) -> msg,
  on_done: msg,
) -> Effect(msg) {
  effect.from(fn(dispatch) {
    do_run_sl(
      fn(frame) { dispatch(on_frame(frame)) },
      fn() { dispatch(on_done) },
    )
  })
}

pub fn run_matrix(
  on_frame: fn(String) -> msg,
  on_done: msg,
) -> Effect(msg) {
  effect.from(fn(dispatch) {
    do_run_matrix(
      fn(frame) { dispatch(on_frame(frame)) },
      fn() { dispatch(on_done) },
    )
  })
}

/// Split a command line into the command name and the rest of the args string.
pub fn parse(line: String) -> #(String, String) {
  let trimmed = string.trim(line)
  case string.split_once(trimmed, on: " ") {
    Ok(#(cmd, rest)) -> #(string.lowercase(cmd), string.trim(rest))
    Error(Nil) -> #(string.lowercase(trimmed), "")
  }
}
