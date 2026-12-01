//// The drawings that a browser with no saved library starts with: each one's
//// name and source.

pub const all = [
  #(
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {
  let rays = 20 + shape_slider / 2
  fan(rays, Point(-200, -200), 0)
}

fn fan(n: Int, start: Point, i: Int) -> List(Path) {
  case n > 0 {
    True -> {
      let t = i * 2
      [
        Path(Line(start, Point(n * 10, 200)), t, t + 2, 3),
        ..fan(n - 1, start, i + 1)
      ]
    }
    False -> []
  }
}
",
  ),
  #(
    "square_spiral",
    "fn draw(shape_slider: Int) -> List(Path) {
  let turns = 20 + shape_slider / 4
  spiral(Point(0, 0), Point(1, 0), 0, turns)
}

fn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let len = { i / 2 + 1 } * 24
      let q = Point(p.x + d.x * len, p.y + d.y * len)
      [
        Path(Line(p, q), i * 3, i * 3 + 3, 3),
        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)
      ]
    }
  }
}
",
  ),
  #(
    "string_art",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 8 + shape_slider / 10
  list.flatten([
    quadrant(1, 1, n, 0),
    quadrant(-1, 1, n, n + 1),
    quadrant(-1, -1, n, { n + 1 } * 2),
    quadrant(1, -1, n, { n + 1 } * 3),
  ])
}

fn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  strings(0, sx, sy, n, base)
}

fn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  case i > n {
    True -> []
    False -> {
      let a = Point(sx * 420 * i / n, 0)
      let b = Point(0, sy * 420 * { n - i } / n)
      let t = { base + i } * 2
      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]
    }
  }
}
",
  ),
  #(
    "tree",
    "fn draw(shape_slider: Int) -> List(Path) {
  let depth = 4 + shape_slider / 20
  branch(Point(0, 420), Point(0, -220), 0, depth)
}

fn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {
  case level == depth {
    True -> []
    False -> {
      let q = Point(p.x + d.x, p.y + d.y)
      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)
      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)
      [
        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),
        ..list.append(
          branch(q, left, level + 1, depth),
          branch(q, right, level + 1, depth),
        )
      ]
    }
  }
}
",
  ),
  #(
    "nixos",
    "fn draw(shape_slider: Int) -> List(Path) {
  let thick = 3 + shape_slider / 25
  // Origins are bottom-left of each glyph (+y is down on the canvas).
  list.flatten([
    letter_n(Point(-360, 90), 0, thick),
    letter_i(Point(-200, 90), 8, thick),
    letter_x(Point(-100, 90), 16, thick),
    letter_o(Point(40, 90), 24, thick),
    letter_s(Point(200, 90), 32, thick),
  ])
}

fn seg(a: Point, b: Point, t: Int, thick: Int) -> Path {
  Path(Line(a, b), t, t + 6, thick)
}

fn letter_n(o: Point, t: Int, thick: Int) -> List(Path) {
  let w = 100
  let h = 180
  [
    seg(Point(o.x, o.y), Point(o.x, o.y - h), t, thick),
    seg(Point(o.x, o.y - h), Point(o.x + w, o.y), t + 2, thick),
    seg(Point(o.x + w, o.y), Point(o.x + w, o.y - h), t + 4, thick),
  ]
}

fn letter_i(o: Point, t: Int, thick: Int) -> List(Path) {
  let h = 180
  [
    seg(Point(o.x + 20, o.y - h - 50), Point(o.x + 20, o.y - h - 30), t, thick),
    seg(Point(o.x + 20, o.y), Point(o.x + 20, o.y - h + 20), t + 2, thick),
  ]
}

fn letter_x(o: Point, t: Int, thick: Int) -> List(Path) {
  let w = 100
  let h = 180
  [
    seg(Point(o.x, o.y), Point(o.x + w, o.y - h), t, thick),
    seg(Point(o.x + w, o.y), Point(o.x, o.y - h), t + 3, thick),
  ]
}

fn letter_o(o: Point, t: Int, thick: Int) -> List(Path) {
  let w = 110
  let h = 180
  [
    seg(Point(o.x, o.y), Point(o.x + w, o.y), t, thick),
    seg(Point(o.x + w, o.y), Point(o.x + w, o.y - h), t + 2, thick),
    seg(Point(o.x + w, o.y - h), Point(o.x, o.y - h), t + 4, thick),
    seg(Point(o.x, o.y - h), Point(o.x, o.y), t + 6, thick),
  ]
}

fn letter_s(o: Point, t: Int, thick: Int) -> List(Path) {
  let w = 110
  let h = 180
  let mid = o.y - h / 2
  [
    seg(Point(o.x + w, o.y - h), Point(o.x, o.y - h), t, thick),
    seg(Point(o.x, o.y - h), Point(o.x, mid), t + 2, thick),
    seg(Point(o.x, mid), Point(o.x + w, mid), t + 4, thick),
    seg(Point(o.x + w, mid), Point(o.x + w, o.y), t + 6, thick),
    seg(Point(o.x + w, o.y), Point(o.x, o.y), t + 8, thick),
  ]
}
",
  ),
]
