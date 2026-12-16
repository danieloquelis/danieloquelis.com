import { ArrowUpRight, Github, Linkedin } from "lucide-react"
import avatar from "@/assets/avatar.webp"
import headset from "@/assets/xr-headset.webp"
import cube from "@/assets/cube.webp"
import orb from "@/assets/orb.webp"
import ring from "@/assets/ring.webp"

function SpatialScene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="orbit" />
      <img className="shape cube" src={cube} alt="" />
      <img className="shape orb" src={orb} alt="" />
      <img className="headset" src={headset} fetchPriority="high" alt="" />
      <img className="shape ring" src={ring} alt="" />
      <img className="shape bead" src={orb} alt="" />
    </div>
  )
}

export function Hero() {
  return (
    <section id="hero" aria-labelledby="name">
      <div className="wrap intro">
        <div className="identity">
          <div className="hello">
            <img src={avatar} alt="" width="50" height="50" />
            Hi, I’m
          </div>
          <h1 id="name">
            Daniel Oquelis<span>.</span>
          </h1>
          <p>
            Full-stack software engineer building immersive XR experiences, AI
            tools, and web apps.
          </p>
          <div className="social">
            <a className="primary" href="mailto:hello@danieloquelis.com">
              Get in touch <ArrowUpRight size={18} />
            </a>
            <a
              className="glass"
              href="https://github.com/danieloquelis"
              aria-label="GitHub"
            >
              <Github />
            </a>
            <a
              className="glass"
              href="https://www.linkedin.com/in/danieloquelis"
              aria-label="LinkedIn"
            >
              <Linkedin />
            </a>
            <a
              className="glass"
              href="https://x.com/danieloquelis"
              aria-label="X"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.9 2H22l-7.4 8.5L23.3 22h-6.8l-5.3-7-6.1 7H2l7.8-8.9L1.4 2h7l4.8 6.4L18.9 2ZM17.6 20h1.9L7.4 3.9h-2Z" />
              </svg>
            </a>
          </div>
        </div>
        <SpatialScene />
      </div>
    </section>
  )
}
