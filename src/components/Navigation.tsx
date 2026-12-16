import { useState, useEffect } from "react"
import { MapPin } from "lucide-react"

const links = [
  ["hero", "Home"],
  ["highlights", "Highlights"],
  ["opensource", "Open source"],
  ["launched", "Projects"],
]

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Berlin",
  hour: "2-digit",
  minute: "2-digit",
})

function BerlinTime() {
  const [time, setTime] = useState(() => clock.format(new Date()))

  useEffect(() => {
    const interval = setInterval(() => setTime(clock.format(new Date())), 10000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="location">
      <MapPin size={16} /> Berlin, DE <span>·</span> <time>{time}</time>
    </div>
  )
}

export function Navigation() {
  const [active, setActive] = useState("hero")
  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id)!)
    function trackSection() {
      const bottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      const current = sections
        .filter(
          section =>
            section.getBoundingClientRect().top <= window.innerHeight * 0.3
        )
        .pop()
      setActive(bottom ? "launched" : (current?.id ?? "hero"))
    }
    trackSection()
    window.addEventListener("scroll", trackSection, { passive: true })
    window.addEventListener("resize", trackSection)
    return () => {
      window.removeEventListener("scroll", trackSection)
      window.removeEventListener("resize", trackSection)
    }
  }, [])

  return (
    <header className="wrap">
      <a className="logo" href="#hero" aria-label="Daniel Oquelis home">
        <svg
          viewBox="0 0 66 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="6.8"
          aria-hidden="true"
        >
          <circle cx="15" cy="24" r="11" />
          <path d="M26 2v22" />
          <circle cx="41" cy="24" r="11" />
          <circle cx="61" cy="32" r="3.8" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <nav className="glass" aria-label="Main">
        {links.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
      <BerlinTime />
    </header>
  )
}
