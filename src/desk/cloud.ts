import vertex from "./points.vert?raw"
import fragment from "./points.frag?raw"
import printerVertex from "./printer.vert?raw"
import printerFragment from "./printer.frag?raw"
import room from "./window.webp"
import depth from "./window-depth.png"
import { buildPrinter } from "./printer"

// The back pass samples the extension and the film on a continuous point grid.
// Negative U is the new part of the room to the left of the original frame.
const layers = [
  {
    grid: [901, 620],
    crop: [-0.39 / 0.583, 0.18, 0.973 / 0.583, 0.8],
    placement: [0, -0.036, 0.973, 1.078],
  },
  // Keep the near part of the film in front of the monitor.
  {
    grid: [540, 620],
    crop: [0, 0.18, 1, 0.8],
    placement: [0.39, -0.036, 0.583, 1.078],
  },
]

export function drawCloud(canvas: HTMLCanvasElement, video: HTMLVideoElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
  })
  if (!gl) return null
  const link = (vertex: string, fragment: string) => {
    const program = gl.createProgram()!
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader) ?? "Shader error")
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program) ?? "Link error")
    return program
  }
  const printerProgram = link(printerVertex, printerFragment)
  const program = link(vertex, fragment)
  gl.useProgram(program)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const u = {
    eye: uniform("eye"),
    pointer: uniform("pointer"),
    time: uniform("time"),
    lamp: uniform("lamp"),
    spread: uniform("spread"),
    viewport: uniform("viewport"),
    layer: uniform("layer"),
    grid: uniform("grid"),
    crop: uniform("crop"),
    placement: uniform("placement"),
    progress: gl.getUniformLocation(printerProgram, "progress"),
    printerEye: gl.getUniformLocation(printerProgram, "eye"),
    nozzle: gl.getUniformLocation(printerProgram, "nozzle"),
    resetPrint: gl.getUniformLocation(printerProgram, "resetPrint"),
  }
  const printer = buildPrinter()
  const geometry = gl.createVertexArray()
  const buffer = gl.createBuffer()
  gl.bindVertexArray(geometry)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, printer.vertices, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12)
  gl.bindVertexArray(null)
  const textures = ["capture", "room", "relief", "printer"].map((name, i) => {
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(uniform(name), i)
    return texture
  })
  // A 600 x 600 crop of the desk at the source movie's pixel density.
  const resolution = 384
  const camera = gl.createFramebuffer()
  const depthBuffer = gl.createRenderbuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, camera)
  gl.bindRenderbuffer(gl.RENDERBUFFER, depthBuffer)
  gl.renderbufferStorage(
    gl.RENDERBUFFER,
    gl.DEPTH_COMPONENT16,
    resolution,
    resolution
  )
  gl.framebufferRenderbuffer(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.RENDERBUFFER,
    depthBuffer
  )
  gl.activeTexture(gl.TEXTURE3)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    resolution,
    resolution,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    null
  )
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    textures[3],
    0
  )
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error("Cannot render printer camera")
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)

  let alive = true
  let dirty = true
  const upload = (i: number, source: TexImageSource) => {
    if (!alive) return
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    dirty = true
  }
  for (const [i, url] of [room, depth].entries()) {
    const img = new Image()
    img.onload = () => upload(i + 1, img)
    img.src = url
  }
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(
      window.devicePixelRatio,
      1.5,
      2200 / canvas.clientWidth
    )
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(u.viewport, canvas.width, canvas.height)
    dirty = true
  })
  resize.observe(canvas)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(
    gl.SRC_ALPHA,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA
  )
  // Composite back to front so a point’s translucent fringe never occludes its neighbours.
  let x = 0,
    y = 0,
    px = 0.5,
    py = 0.5,
    spread = 0,
    goal = 0,
    lamp = 1,
    light = 1
  let frame = 0,
    lastTime = 0,
    playhead = -1
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  let start: number | undefined
  let elapsed = 0
  let freshFrame = false
  let callback = 0
  function decoded() {
    freshFrame = true
    if (alive) callback = video.requestVideoFrameCallback(decoded)
  }
  const trackFrames = typeof video.requestVideoFrameCallback === "function"
  if (trackFrames) decoded()
  function move(e: PointerEvent) {
    if (
      e.pointerType === "touch" &&
      !(e.target instanceof Element && e.target.closest(".picks"))
    )
      return
    if (reduced.matches || document.querySelector("dialog[open]")) return
    const box = canvas.getBoundingClientRect()
    px = (e.clientX - box.left) / box.width
    py = (e.clientY - box.top) / box.height
    dirty = true
  }
  function reset() {
    px = 0.5
    py = 0.5
    dirty = true
  }
  window.addEventListener("pointermove", move)
  document.addEventListener("pointerleave", reset)
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const smoothing = reduced.matches
      ? 1
      : 1 - Math.exp(-Math.min(now - lastTime, 70) / 105)
    const dx = reduced.matches ? 0 : (px - 0.5) * 0.135,
      dy = reduced.matches ? 0 : (py - 0.5) * 0.092
    if (video.readyState >= 2 && start === undefined) {
      start = now
      if (!reduced.matches && !video.paused && goal === 0) spread = 1
    }
    const arriving =
      start !== undefined &&
      now - start < 1500 &&
      goal === 0 &&
      !reduced.matches &&
      !video.paused
    const updateVideo =
      video.readyState >= 2 &&
      (playhead === -1 ||
        (trackFrames
          ? freshFrame
          : Math.floor(video.currentTime * 24) !== playhead))
    const changing =
      Math.abs(dx - x) +
        Math.abs(dy - y) +
        Math.abs(goal - spread) +
        Math.abs(light - lamp) >
      0.0001
    if (!dirty && !changing && !updateVideo) return
    if (!video.paused) elapsed += Math.min(70, now - lastTime) / 1000
    lastTime = now
    x += (dx - x) * smoothing
    y += (dy - y) * smoothing
    lamp += (light - lamp) * smoothing
    spread += (goal - spread) * (arriving ? smoothing * 0.37 : smoothing)
    if (updateVideo) {
      freshFrame = false
      playhead = Math.floor(video.currentTime * 24)
      upload(0, video)
    }
    if (playhead === -1) return
    const [headX, headY, bedZ, progress, resetPrint] = printer.pose(elapsed)
    gl.bindFramebuffer(gl.FRAMEBUFFER, camera)
    gl.viewport(0, 0, resolution, resolution)
    gl.disable(gl.BLEND)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(printerProgram)
    gl.uniform2f(u.printerEye, x, y)
    gl.uniform4f(u.nozzle, headX, headY, bedZ, progress)
    gl.uniform1f(u.resetPrint, resetPrint)
    gl.uniform1f(u.progress, progress / printer.pathLength)
    gl.bindVertexArray(geometry)
    gl.drawArrays(gl.POINTS, 0, printer.vertices.length / 6)
    gl.bindVertexArray(null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.disable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.useProgram(program)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(u.eye, x, y)
    gl.uniform2f(u.pointer, px, py)
    gl.uniform1f(u.time, elapsed)
    gl.uniform1f(u.lamp, lamp)
    gl.uniform1f(u.spread, spread)
    for (const [pass, layer] of layers.entries()) {
      gl.uniform1i(u.layer, pass)
      const { grid, crop, placement } = layer
      const density = Math.min(1, canvas.width / 1152)
      const cols = Math.round(density * grid[0]),
        rows = Math.round(density * grid[1])
      gl.uniform2f(u.grid, cols, rows)
      gl.uniform4fv(u.crop, crop)
      gl.uniform4fv(u.placement, placement)
      gl.drawArrays(gl.POINTS, 0, cols * rows)
    }
    canvas.parentElement!.style.setProperty("--eye-x", x.toFixed(5))
    canvas.parentElement!.style.setProperty("--eye-y", y.toFixed(5))
    dirty = false
  }
  frame = requestAnimationFrame(tick)
  return {
    setSpread(value: number) {
      goal = value
      dirty = true
    },
    setLight(enabled: boolean) {
      light = enabled ? 1 : 0
      dirty = true
    },
    destroy() {
      alive = false
      cancelAnimationFrame(frame)
      if (trackFrames) video.cancelVideoFrameCallback(callback)
      window.removeEventListener("pointermove", move)
      document.removeEventListener("pointerleave", reset)
      resize.disconnect()
      textures.forEach(texture => gl.deleteTexture(texture))
      gl.deleteBuffer(buffer)
      gl.deleteVertexArray(geometry)
      gl.deleteFramebuffer(camera)
      gl.deleteRenderbuffer(depthBuffer)
      gl.deleteProgram(printerProgram)
      gl.deleteProgram(program)
    },
  }
}
