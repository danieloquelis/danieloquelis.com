import { useEffect, useRef } from "react"

// Outlines and lit details in a shared 120 × 100 drawing space.
const sketches = {
  work: [
    "M12 17 Q12 12 17 12 H103 Q108 12 108 17 V67 Q108 72 103 72 H17 Q12 72 12 67 Z M12 62 H108 M52 72 L49 85 H71 L68 72 M40 86 H80",
    "M20 20 H100 V55 H20 Z M49 30 L40 37 L49 44 M71 30 L80 37 L71 44 M63 27 L57 47",
  ],
  xr: [
    "M16 45 Q14 13 60 13 Q106 13 104 45 M24 39 Q25 21 60 21 Q95 21 96 39 M16 48 H10 V66 H16 M104 48 H110 V66 H104 M60 35 C100 35 105 36 105 60 Q105 83 85 81 C70 80 70 69 60 69 C50 69 50 80 35 81 Q15 83 15 60 C15 36 20 35 60 35 Z",
    "M30 50 V64 M42 49 V62 M78 49 V62 M90 50 V64 M56 44 H64",
  ],
  awards: [
    "M34 14 H86 Q86 61 60 61 Q34 61 34 14 Z M34 22 H17 Q17 45 42 48 M86 22 H103 Q103 45 78 48 M56 61 Q56 77 44 77 H76 Q64 77 64 61 M40 78 H80 V87 H40 Z",
    "M60 22 L64 30 L74 31 L67 38 L69 47 L60 42 L51 47 L53 38 L46 31 L56 30 Z",
  ],
  code: [
    "M21 68 V19 Q21 15 25 15 H95 Q99 15 99 19 V68 Z M21 68 L8 80 Q8 85 16 85 H104 Q112 85 112 80 L99 68 M8 80 H112 M51 76 H69",
    "M28 22 H92 V61 H28 Z M38 33 L48 41 L38 49 M54 49 H72",
  ],
  print: [
    "M22 78 V14 H98 V78 M29 78 V21 H91 V78 M29 31 H91 M29 37 H91 M51 27 H69 V41 H51 Z M56 41 L60 47 L64 41 M17 78 H103 V88 H17 Z",
    "M60 50 L76 57 V70 L60 77 L44 70 V57 Z M44 57 L60 64 L76 57 M60 64 V77",
  ],
  peru: [
    "M8 77 L43 23 L64 53 L80 34 L111 77 Z M43 23 L47 49 L31 77 M64 53 L48 77 M80 34 L84 57 L74 77 M22 84 H98",
    "M30 43 L38 40 L44 47 L50 39 L56 42 M70 47 L76 46 L82 52 L87 46 M75 22 A9 9 0 1 1 57 22 A9 9 0 1 1 75 22",
  ],
  berlin: [
    "M11 85 H109 M15 85 V62 H36 V85 M21 62 V55 H30 V62 M54 85 L57 48 H63 L66 85 M73 85 V69 H85 V55 H100 V85 M92 55 V47 M60 7 V29 M55 28 H65",
    "M72 39 A12 11 0 1 1 48 39 A12 11 0 1 1 72 39 M48 39 H72 M60 10 V20 M22 70 H29 M22 77 H29 M91 64 H95 M91 72 H95",
  ],
  film: [
    "M16 38 H104 V83 H16 Z M16 38 L13 25 L98 9 L101 22 Z M16 49 H104",
    "M28 35 L36 21 M50 31 L58 17 M72 27 L80 13 M26 38 L35 49 M48 38 L57 49 M70 38 L79 49 M92 38 L101 49 M54 56 L72 66 L54 76 Z",
  ],
}

function sampleSketch(
  ctx: CanvasRenderingContext2D,
  id: keyof typeof sketches
) {
  // Sample the drawing once. Each point starts out in the surrounding dust.
  const [outline, detail] = sketches[id]
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.globalAlpha = 1
  ctx.lineWidth = 2
  ctx.strokeStyle = "white"
  ctx.stroke(new Path2D(outline))
  ctx.strokeStyle = "red"
  ctx.stroke(new Path2D(detail))
  const pixels = ctx.getImageData(0, 0, 120, 100).data
  const dots = []
  const accent = getComputedStyle(ctx.canvas).color
  for (let i = 0; i < pixels.length; i += 4) {
    const alpha = pixels[i + 3] / 255
    if (Math.random() > (alpha ? 0.88 : 0.023)) continue
    dots.push({
      x: (i / 4) % 120,
      y: Math.floor(i / 4 / 120),
      dx: (Math.random() - 0.5) * 148,
      dy: (Math.random() - 0.5) * 92,
      color: pixels[i + 1] > 128 && Math.random() > 0.45 ? "white" : accent,
      light: (alpha || 0.38) * (0.34 + Math.random() * 0.66),
      size: Math.random() + 0.55,
    })
  }
  return dots
}

export function ObjectSketch({ id }: { id: keyof typeof sketches }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dots = sampleSketch(ctx, id)
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const start = performance.now()
    let frame = 0
    const draw = (now: number) => {
      const t = motion.matches ? 1 : Math.min(1, (now - start) / 850)
      const spread = (1 - t) ** 3
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const dot of dots) {
        ctx.fillStyle = dot.color
        ctx.globalAlpha = dot.light
        ctx.fillRect(
          2 * (20 + dot.x + dot.dx * spread),
          2 * (10 + dot.y + dot.dy * spread),
          2 * dot.size,
          2 * dot.size
        )
      }
      if (t < 1) frame = requestAnimationFrame(draw)
    }
    draw(start)
    return () => cancelAnimationFrame(frame)
  }, [id])
  return (
    <canvas
      ref={ref}
      className="sketch"
      width="320"
      height="240"
      aria-hidden="true"
    />
  )
}
