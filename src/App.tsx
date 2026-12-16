import { ArrowUp } from "lucide-react"
import { Navigation } from "@/components/Navigation"
import { Hero } from "@/components/sections/Hero"
import { Highlights } from "@/components/sections/Highlights"
import { Launched, OpenSource } from "@/components/sections/Projects"

function App() {
  return (
    <>
      <Navigation />
      <main>
        <Hero />
        <Highlights />
        <OpenSource />
        <Launched />
      </main>
      <footer className="wrap">
        <p>© {new Date().getFullYear()} Daniel Oquelis</p>
        <a href="mailto:hello@danieloquelis.com">hello@danieloquelis.com</a>
        <a href="#hero">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </>
  )
}

export default App
