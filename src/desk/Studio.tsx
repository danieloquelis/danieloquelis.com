import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import {
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GitFork,
  Trophy,
  MapPin,
  MousePointer2,
  Play,
  Pause,
  Star,
  Tags,
  X,
} from "lucide-react"
import { highlights } from "@/data/highlights"
import { openSource, products } from "@/data/projects"
import { useRepoStats } from "@/hooks/useRepoStats"
import avatar from "@/assets/avatar.webp"
import scan from "./scan.mp4"
import { ObjectSketch } from "./ObjectSketch"
import { drawCloud } from "./cloud"
import film from "./typing.mp4"
import "./studio.css"

// Coordinates and hit areas are percentages of the artwork, independent of the viewport.
const objects = [
  {
    id: "work",
    accent: "#91d7ff",
    label: "Projects",
    object: "Monitor",
    x: 65,
    y: 29,
    w: 39,
    h: 28,
  },
  {
    id: "xr",
    accent: "#c2aaff",
    label: "XR demos",
    object: "Headset",
    x: 11,
    y: 73,
    w: 18,
    h: 17,
  },
  {
    id: "awards",
    accent: "#ffca74",
    label: "Awards",
    object: "Trophy",
    x: 49,
    y: 72,
    w: 7,
    h: 13,
  },
  {
    id: "code",
    accent: "#70ebcf",
    label: "Open source",
    object: "Laptop",
    x: 64,
    y: 58,
    w: 25,
    h: 19,
  },
  {
    id: "print",
    accent: "#86e1fa",
    label: "3D printing",
    object: "Printer",
    x: 33,
    y: 61,
    w: 23,
    h: 43,
  },
  {
    id: "peru",
    accent: "#ffac89",
    label: "My roots",
    object: "Perú",
    x: 19,
    y: 24.5,
    w: 10,
    h: 21,
  },
  {
    id: "berlin",
    accent: "#ffcf85",
    label: "Life in Berlin",
    object: "Berlin",
    x: 30.3,
    y: 24.5,
    w: 10,
    h: 21,
  },
  {
    id: "film",
    accent: "#aabaff",
    label: "Behind the desk",
    object: "Original footage",
    x: 91,
    y: 41,
    w: 9,
    h: 21,
  },
] as const

type DeskObject = (typeof objects)[number]
const github = "https://github.com/danieloquelis"

function Repositories() {
  const stats = useRepoStats()
  return (
    <div className="entries">
      {openSource.map(p => {
        const { stars, forks } = stats[p.repo] ?? p
        return (
          <a
            key={p.repo}
            href={`${github}/${p.repo}`}
            target="_blank"
            rel="noreferrer"
          >
            <span className="entry-icon">
              <p.icon />
            </span>
            <div>
              <strong>{p.title}</strong>
              <small>
                {p.tech}
                <Star />
                {stars}
                <GitFork />
                {forks}
              </small>
            </div>
            <ArrowUpRight />
          </a>
        )
      })}
    </div>
  )
}

function Details({ id }: { id: DeskObject["id"] }) {
  switch (id) {
    case "work":
      return (
        <div className="entries">
          {products.map(p => {
            const content = (
              <>
                <span className="entry-icon">
                  <p.icon />
                </span>
                <div>
                  <strong>{p.title}</strong>
                  <p>{p.description}</p>
                </div>
              </>
            )
            return p.url ? (
              <a key={p.title} href={p.url} target="_blank" rel="noreferrer">
                {content}
                <ArrowUpRight />
              </a>
            ) : (
              <div key={p.title}>{content}</div>
            )
          })}
        </div>
      )
    case "code":
      return <Repositories />
    case "awards":
      return (
        <div className="entries">
          {highlights.map(h => (
            <div key={h.title}>
              <div>
                <small className="result">
                  <Trophy /> {h.result} · {h.date}
                </small>
                <strong>{h.title}</strong>
                <p>
                  {h.event} · {h.category}
                </p>
                <div className="award-links">
                  <a
                    href={`https://devpost.com/software/${h.devpost}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Devpost <ArrowUpRight />
                  </a>
                  {h.award && (
                    <a href={h.award} target="_blank" rel="noreferrer">
                      Award <ArrowUpRight />
                    </a>
                  )}
                  <a
                    href={`https://www.youtube.com/watch?v=${h.video}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Demo <Play />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )
    case "xr":
      return (
        <div className="entries">
          {highlights.map(h => (
            <a
              href={`https://www.youtube.com/watch?v=${h.video}`}
              key={h.title}
              target="_blank"
              rel="noreferrer"
            >
              <img src={h.image} alt="" />
              <div>
                <strong>{h.title}</strong>
                <small>
                  <Play />
                  Watch demo
                </small>
              </div>
              <ArrowUpRight />
            </a>
          ))}
        </div>
      )
    case "print":
      return (
        <>
          <p>
            With PaintableMoments, a photo becomes a little 3D figurine you can
            paint by hand.
          </p>
          <a
            className="action"
            href="https://paintablemoments.com"
            target="_blank"
            rel="noreferrer"
          >
            Explore PaintableMoments <ArrowUpRight />
          </a>
        </>
      )
    case "peru":
      return (
        <>
          <img className="avatar" src={avatar} alt="Daniel Oquelis" />
          <p>
            I’m Daniel Oquelis. I’m from Peru and now live in Berlin. In this
            virtual studio, the little llama on the printer is a nod to home.
          </p>
        </>
      )
    case "berlin":
      return (
        <>
          <p>
            I build software in Berlin. I work with mixed reality and share the
            tools I make along the way.
          </p>
          <a className="action" href="mailto:hello@danieloquelis.com">
            Get in touch <ArrowUpRight />
          </a>
        </>
      )
    case "film":
      return (
        <video
          src={film}
          controls
          autoPlay
          playsInline
          muted
          aria-label="Daniel working at the desk that inspired this room"
        />
      )
  }
}

function ObjectPanel({
  item,
  close,
  select,
}: {
  item: DeskObject
  close: () => void
  select: (item: DeskObject) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const card = useRef<HTMLElement>(null)
  const previousHeight = useRef(0)
  const [closing, setClosing] = useState(false)
  const index = objects.indexOf(item)
  const left = item.x > 50
  const dismiss = () => setClosing(true)
  useLayoutEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  useLayoutEffect(() => {
    const panel = card.current!
    const from = previousHeight.current
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const resize = panel.animate(
      [{ height: from + "px" }, { height: panel.offsetHeight + "px" }],
      { duration: 380, easing: "cubic-bezier(.22, 1, .36, 1)" }
    )
    return () => resize.cancel()
  }, [item])

  function step(direction: number) {
    if (closing) return
    previousHeight.current = card.current!.offsetHeight
    select(objects[(index + direction + objects.length) % objects.length])
  }
  const next = objects[(index + 1) % objects.length]
  return (
    <dialog
      ref={dialog}
      aria-labelledby="detail-title"
      data-side={left ? "left" : "right"}
      data-closing={closing}
      style={{ "--accent": item.accent } as CSSProperties}
      onCancel={e => {
        e.preventDefault()
        dismiss()
      }}
      onAnimationEnd={e => {
        if (e.animationName === "desk-out") close()
      }}
      onClick={e => {
        if (e.target === dialog.current) dismiss()
      }}
      onKeyDown={e => {
        if (e.target instanceof HTMLVideoElement) return
        if (e.key === "ArrowRight") step(1)
        if (e.key === "ArrowLeft") step(-1)
      }}
    >
      <div className="tracer" key={item.id} aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path
            d={`M${item.x} ${item.y} C50 ${item.y} 50 50 ${left ? 34 : 66} 50 H${left ? 4 : 96}`}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className="pin"
          style={{ left: item.x + "%", top: item.y + "%" }}
        />
      </div>
      <article ref={card}>
        <button className="dismiss" aria-label="Back to desk" onClick={dismiss}>
          <X />
        </button>
        <header key={`title-${item.id}`}>
          <span>{item.object}</span>
          <h2 id="detail-title" aria-live="polite">
            {item.label}
          </h2>
          <ObjectSketch id={item.id} />
        </header>
        <div className="body" key={`detail-${item.id}`}>
          <Details id={item.id} />
        </div>
        <footer>
          <button onClick={() => step(-1)} aria-label="Previous object">
            <ChevronLeft />
          </button>
          <span
            className="progress"
            role="img"
            aria-label={`Object ${index + 1} of ${objects.length}`}
          >
            {objects.map(object => (
              <i key={object.id} data-active={object === item} />
            ))}
          </span>
          <button
            onClick={() => step(1)}
            aria-label={`Next object: ${next.label}`}
          >
            <span key={next.id}>{next.label}</span>
            <ChevronRight />
          </button>
        </footer>
      </article>
    </dialog>
  )
}

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Berlin",
  hour: "2-digit",
  minute: "2-digit",
})
function Clock() {
  const [time, setTime] = useState(() => format.format(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setTime(format.format(new Date())), 10000)
    return () => clearInterval(timer)
  }, [])
  return (
    <span className="clock">
      <MapPin />
      Berlin <time>{time}</time>
    </span>
  )
}

function Scan({
  paused,
  spread,
  lit,
  fallback,
  setFallback,
}: {
  fallback: boolean
  setFallback: (v: boolean) => void
  paused: boolean
  spread: number
  lit: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const renderer = useRef<ReturnType<typeof drawCloud>>(null)
  const [blocked, setBlocked] = useState(false)
  useEffect(() => {
    if (fallback) return
    const surface = canvas.current!
    const onLoss = () => setFallback(true)
    surface.addEventListener("webglcontextlost", onLoss)
    try {
      renderer.current = drawCloud(surface, video.current!)
      if (!renderer.current) queueMicrotask(() => setFallback(true))
    } catch (error) {
      console.error(error)
      queueMicrotask(() => setFallback(true))
    }
    return () => {
      surface.removeEventListener("webglcontextlost", onLoss)
      renderer.current?.destroy()
      renderer.current = null
    }
  }, [fallback, setFallback])
  useEffect(() => renderer.current?.setSpread(spread), [spread])
  useEffect(() => renderer.current?.setLight(lit), [lit])
  useEffect(() => {
    const clip = video.current!
    if (paused) clip.pause()
    else
      clip.play().catch(error => {
        if (error.name !== "AbortError") setBlocked(true)
      })
  }, [paused, fallback])
  return (
    <>
      <canvas
        ref={canvas}
        aria-label="A moving 3D point cloud of Daniel typing at his desk"
      />
      <video
        ref={video}
        className={fallback ? "fallback" : "source"}
        src={fallback ? film : scan}
        onError={() => setFallback(true)}
        muted
        playsInline
        loop
        preload="auto"
        onPlay={() => setBlocked(false)}
        onLoadedData={() => {
          if (paused && video.current?.currentTime === 0)
            video.current.currentTime = 0.1
        }}
      />
      {blocked && (
        <button className="resume" onClick={() => video.current?.play()}>
          Play scene
        </button>
      )}
    </>
  )
}

export function Studio() {
  const [selected, select] = useState<DeskObject | null>(null)
  const [focus, setFocus] = useState(0)
  function browse(step: number) {
    setFocus((focus + step + objects.length) % objects.length)
    setSpread(0)
  }
  function open(item: DeskObject) {
    setFocus(objects.indexOf(item))
    select(item)
  }
  const [fallback, setFallback] = useState(false)
  const [show, setShow] = useState(false)
  const [lit, setLit] = useState(true)
  const [spread, setSpread] = useState(0)
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches
  )
  return (
    <main data-fallback={fallback}>
      <div
        className="scene"
        data-labels={show}
        data-open={!!selected}
        data-scattered={spread > 0.17}
      >
        <div className="moon" />
        <Scan
          fallback={fallback}
          setFallback={setFallback}
          paused={paused || !!selected}
          lit={lit}
          spread={spread}
        />
        <div className="picks">
          {objects.map(item => (
            <button
              key={item.id}
              className={`hotspot ${item.id}`}
              aria-label={item.label}
              style={{
                left: item.x + "%",
                top: item.y + "%",
                width: item.w + "%",
                height: item.h + "%",
              }}
              data-current={item === objects[focus]}
              onClick={() => open(item)}
            >
              <span className="pin" />
              <span className="caption">
                {item.label}
                <ArrowRight />
              </span>
            </button>
          ))}
          <button
            aria-pressed={lit}
            aria-label="Warm light"
            className="hotspot lamp"
            onClick={() => setLit(!lit)}
          >
            <span className="pin" />
            <span className="caption">{lit ? "Cool light" : "Warm light"}</span>
          </button>
        </div>
        <div className="bar">
          <div className="brand">
            <strong>do.</strong>
            <div>
              <h1>Daniel Oquelis</h1>
              <p>Software engineer</p>
            </div>
          </div>
          <div className="tools">
            <Clock />
            <button
              aria-pressed={show && spread <= 0.17}
              onClick={() => {
                setShow(spread > 0.17 || !show)
                setSpread(0)
              }}
            >
              <Tags />
              {show && spread <= 0.17 ? "Hide labels" : "Show labels"}
            </button>
          </div>
        </div>
        <div className="controls">
          <button
            aria-label={paused ? "Play scene" : "Pause scene"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <div className="hint">
            <MousePointer2 />{" "}
            {spread > 0.17
              ? "Slide back to Desk to explore"
              : "Move to look around · Click to explore"}
          </div>
          <label>
            <span>Desk</span>
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(spread * 100)}
              aria-label="Move points from desk to orbit"
              onChange={e => setSpread(e.target.valueAsNumber / 100)}
            />
            <span>Orbit</span>
          </label>
        </div>
      </div>
      <nav aria-label="Desk objects" data-open={!!selected}>
        <div className="browse">
          <button onClick={() => browse(-1)} aria-label="Previous desk object">
            <ChevronLeft />
          </button>
          <button
            className="destination"
            onClick={() => open(objects[focus])}
            aria-live="polite"
          >
            <small>
              {objects[focus].object} · {focus + 1} / {objects.length}
            </small>
            <strong>
              {objects[focus].label} <ArrowRight />
            </strong>
          </button>
          <button onClick={() => browse(1)} aria-label="Next desk object">
            <ChevronRight />
          </button>
        </div>
      </nav>
      {selected && (
        <ObjectPanel item={selected} close={() => select(null)} select={open} />
      )}
    </main>
  )
}
