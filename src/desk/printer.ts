// Local coordinates are X along the carriage, Y up, Z towards the front of the bed.
// The point attributes are position, material brightness, part and path distance.
const fixed = 0,
  bed = 1,
  filament = 2,
  rail = 3,
  carriage = 4,
  cable = 5,
  trophy = 6
const turn = Math.PI * 2
const plateHeight = 94
type Position = [number, number, number]

export function buildPrinter() {
  const points: number[] = []
  let part = fixed
  function dot(x: number, y: number, z: number, shade: number, parameter = 0) {
    points.push(x, y, z, shade, part, parameter)
  }
  // Sample the three visible faces. The camera always sees the left side.
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    value: number,
    radius = 0
  ) {
    // Roll the casing edges into the adjacent face so that they catch light.
    function sample(u: number, v: number, t: number, shade: number) {
      if (!radius) return dot(u, v, t, shade)
      const dx =
        Math.max(0, Math.abs(u - x) - w / 2 + radius) * Math.sign(u - x)
      const dy =
        Math.max(0, Math.abs(v - y) - h / 2 + radius) * Math.sign(v - y)
      const dz =
        Math.max(0, Math.abs(t - z) - d / 2 + radius) * Math.sign(t - z)
      const k = radius / Math.hypot(dx, dy, dz)
      const rim = ((0.28 * dy + 0.1 * dz - 0.11 * dx) * k) / radius
      dot(
        u + dx * (k - 1),
        v + dy * (k - 1),
        t + dz * (k - 1),
        value * (0.75 + rim)
      )
    }
    const nx = Math.ceil(w / 1.65),
      ny = Math.ceil(h / 1.65),
      nz = Math.ceil(d / 1.65)
    const left = x - w / 2,
      bottom = y - h / 2,
      front = z + d / 2
    for (let i = 0; i <= nx; i++) {
      const u = left + (w * i) / nx
      for (let j = 0; j <= ny; j++)
        sample(
          u,
          bottom + (h * j) / ny,
          front,
          value * (0.78 + (0.22 * j) / ny) + (i === 0 || j === ny ? 0.16 : 0)
        )
      for (let k = 1; k <= nz; k++)
        sample(u, y + h / 2, front - (d * k) / nz, value * 1.17)
    }
    for (let k = 1; k <= nz; k++)
      for (let j = 0; j <= ny; j++)
        sample(
          left,
          bottom + (h * j) / ny,
          front - (d * k) / nz,
          value * 0.55 + (k === nz ? 0.1 : 0)
        )
  }
  // A solid platform, recessed feet, rails, and a small angled control panel.
  for (const x of [-128, 128])
    for (const z of [-78, 78]) box(x, 6, z, 43, 12, 32, 0.09)
  box(0, 37, 0, 323, 54, 208, 0.69, 10)
  box(0, 65, 0, 318, 4, 202, 0.13)
  box(0, 70, 0, 307, 7, 195, 0.6)
  for (const x of [-45, 45]) box(x, 76, 0, 14, 9, 230, 0.38)
  for (let i = 0; i < 12; i++) box(-70 + i * 6, 34, 105, 2, 19, 2, 0.28)
  box(-110, 33, 105, 24, 7, 2, 0.15)
  box(-89, 33, 105, 9, 7, 2, 0.12)
  box(-116, 53, 105, 38, 3, 2, 1.3)
  for (let j = 0; j < 57; j++) {
    for (let i = 0; i < 85; i++) {
      const outside = Math.hypot(
        Math.max(0, Math.abs(i - 42) - 34),
        Math.max(0, Math.abs(j - 28) - 20)
      )
      if (outside > 8) continue
      const border = outside > 2
      const screen = j > 16 && j < 20 && i > 17 && i < 68
      if (screen) {
        dot(i + 62, 10 + j, 139 - j * 0.54, 1.12, (i - 17) / 51)
        continue
      }
      dot(i + 62, 10 + j, 139 - j * 0.54, border ? 0.68 : 0.05)
    }
  }
  // The printer in the desk photo uses a single upright with a cantilevered rail.
  box(143, 240, -45, 49, 350, 68, 0.58, 6)
  box(143, 240, -10, 28, 350, 4, 0.09)
  for (const x of [126, 160]) box(x, 240, -6, 6, 346, 5, 0.67)
  box(143, 241, -5, 7, 345, 6, 0.45)
  for (let j = 92; j < 400; j += 7) box(143, j, -1, 8, 2, 3, 0.18)
  box(143, 416, -45, 50, 14, 69, 0.19)
  box(143, 85, -45, 53, 36, 70, 0.67)
  for (const y of [100, 390]) box(128, y, -3, 4, 4, 6, 0.12)

  part = bed
  box(0, 85, 0, 214, 11, 166, 0.14)
  box(0, 92, 0, 223, 4, 177, 0.32)
  box(0, 89, 90, 54, 6, 9, 0.16)

  // Each closed contour contributes both a deposited strand and a motion path.
  // Non-extruding travel connects separate legs and ears without stringing.
  part = filament
  const path: Position[] = []
  function contour(x: number, y: number, z: number, rx: number, rz: number) {
    const count = Math.ceil(Math.PI * (rx + rz))
    const last = path.at(-1)
    if (last) {
      const travel = Math.ceil(
        Math.hypot(x + rx - last[0], z - last[2], y - last[1]) / 2
      )
      for (let j = 1; j < travel; j++)
        path.push([
          last[0] + ((x + rx - last[0]) * j) / travel,
          last[1] + ((y - last[1]) * j) / travel,
          last[2] + ((z - last[2]) * j) / travel,
        ])
    }
    for (let i = 0; i <= count; i++) {
      const a = (i / count) * turn
      const p: Position = [x + rx * Math.cos(a), y, z + rz * Math.sin(a)]
      path.push(p)
      dot(...p, 0.77 + 0.18 * Math.sin(a) - 0.12 * Math.cos(a), path.length - 1)
      dot(p[0], y - 0.85, p[2], 0.59 + 0.2 * Math.sin(a), path.length - 1)
    }
  }
  for (let y = 2; y <= 134; y += 2) {
    if (y < 39) {
      for (const x of [-30, 30])
        for (const z of [-11, 11])
          contour(x, y, z, y < 8 ? 10 : 8 + y * 0.046, 7)
    } else if (y <= 76) {
      const width = Math.sqrt(1 - ((y - 58) / 24) ** 2)
      contour(0, y, 0, 36 + width * 14, width * 23)
    } else if (y <= 102) {
      contour(33 + (y - 76) * 0.18, y, 0, 18 - (y - 76) * 0.2, 14)
    } else if (y <= 120) {
      contour(y < 114 ? 48 : 41, y, 0, y < 114 ? 23 : 16, 15)
    } else {
      for (const z of [-9, 9])
        contour(37 - (y - 120) * 0.18, y, z, 7 - (y - 120) * 0.36, 4)
    }
  }

  part = rail
  box(144, 47, -25, 64, 69, 110, 0.74, 6)
  box(143, 53, 31, 37, 5, 4, 0.29)
  box(147, 39, 31, 19, 3, 4, 0.32)
  box(-20, 45, -19, 293, 26, 25, 0.5)
  box(-20, 45, -5, 285, 9, 4, 0.12)
  box(-20, 55, -4, 290, 3, 3, 0.94)
  box(-164, 45, -19, 14, 34, 32, 0.16)
  for (let i = -135; i <= 103; i += 21) box(i, 45, -1, 5, 5, 3, 0.27)
  for (const x of [142, 165]) box(x, 84, -30, 10, 14, 12, 0.17)

  // Flexible Bowden tube. The vertex shader binds its ends to frame and head.
  part = cable
  for (const loop of [0, 1, 2])
    for (let i = 0; i < 560; i++)
      for (let j = -2; j <= 2; j++)
        dot(j, 0, 0, loop === 1 ? 0.51 : 0.12, loop + i / 560)
  part = carriage
  box(0, 6, 0, 7, 11, 7, 0.98)
  box(0, 15, 0, 40, 14, 29, 0.18)
  box(0, 48, 3, 66, 59, 46, 0.91, 8)
  box(0, 80, 3, 60, 8, 36, 0.46)
  for (const x of [-11, 11]) box(x, 89, 3, 10, 21, 11, 0.2)
  for (let i = -21; i <= 21; i++)
    for (let j = -21; j <= 21; j++) {
      const r = Math.hypot(i, j)
      if (r > 21) continue
      const spoke = Math.cos(7 * Math.atan2(j, i) + r * 0.14)
      dot(
        i,
        49 + j,
        27,
        r > 19 ? 0.46 : r < 6 ? 0.29 : spoke > 0.56 ? 0.23 : 0.045
      )
    }
  box(0, 25, 27, 19, 2, 2, 1.5)

  // Turned brass cup, flared rim and two curved handles on a dark plinth.
  part = trophy
  box(0, 12, 0, 95, 24, 65, 0.09)
  box(0, 14, 33, 57, 12, 2, 0.76)
  for (const side of [-1, 1])
    for (let i = 0; i < 160; i++) {
      const a = (turn * i) / 160
      for (let r = -4; r <= 4; r++)
        dot(
          side * (48 + (25 + r) * Math.cos(a)),
          121 + (32 + r) * Math.sin(a),
          0,
          0.76 + 0.29 * Math.sin(a)
        )
    }
  const profile = [
    [24, 37],
    [30, 37],
    [36, 23],
    [46, 12],
    [64, 9],
    [70, 16],
    [78, 13],
    [83, 20],
    [94, 34],
    [112, 44],
    [140, 50],
    [152, 56],
    [156, 57],
    [159, 56],
  ]
  for (let i = 1; i < profile.length; i++) {
    const [y0, r0] = profile[i - 1],
      [y1, r1] = profile[i]
    for (let y = y0; y < y1; y++) {
      const r = r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)
      for (let j = 0; j < 150; j++) {
        const a = (j / 149) * Math.PI
        const stripe = Math.pow(0.5 + 0.5 * Math.cos(a * 6 + y * 0.022), 5)
        dot(
          Math.cos(a) * r,
          y,
          Math.sin(a) * r,
          0.47 + 0.14 * Math.sin(a) + stripe * 0.62 + (i % 3 === 0 ? 0.19 : 0)
        )
      }
    }
  }
  const vertices = new Float32Array(points)
  const duration = 30
  function pose(seconds: number) {
    const t = (seconds + duration * 0.74) % (duration + 5)
    const position = Math.min(t / duration, 1) * (path.length - 1)
    const index = Math.floor(position),
      a = path[index],
      b = path[Math.min(index + 1, path.length - 1)]
    const mix = (axis: number) =>
      a[axis] + (b[axis] - a[axis]) * (position - index)
    const park = Math.min(1, Math.max(0, (t - duration) / 0.52))
    const reset = Math.min(1, Math.max(0, t - duration - 4))
    const start = path[0]
    const parkedX = 76
    const x =
      mix(0) +
      (parkedX - mix(0)) * park +
      (start[0] - parkedX) * Math.max(0, reset * 4 - 3)
    const y =
      mix(1) + 25 * park - (134 + 25 - start[1]) * Math.min(1, reset * 1.5)
    const z = mix(2) * (1 - park) + start[2] * reset
    return [
      x,
      plateHeight + y,
      z,
      position,
      Math.min(1, Math.max(0, t - duration - 3)),
    ]
  }
  return { vertices, pose, pathLength: path.length - 1 }
}
