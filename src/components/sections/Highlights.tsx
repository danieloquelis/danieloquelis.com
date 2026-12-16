import { ArrowUpRight, Play, Trophy } from "lucide-react"
import { highlights } from "@/data/highlights"

export function Highlights() {
  return (
    <section
      id="highlights"
      className="wrap content"
      aria-labelledby="highlights-title"
    >
      <div className="section-title">
        <h2 id="highlights-title">Recent highlights</h2>
        <a href="https://devpost.com/danieloquelis">
          All on Devpost <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="stories">
        {highlights.map((item, index) => {
          const video = `https://www.youtube.com/watch?v=${item.video}`
          const devpost = `https://devpost.com/software/${item.devpost}`
          return (
            <article
              key={item.devpost}
              className={index === 0 ? "featured" : "story"}
            >
              <a
                className="poster"
                href={video}
                aria-label={`Watch the ${item.title} demo on YouTube`}
              >
                <img
                  src={item.image}
                  alt=""
                  width="1280"
                  height="720"
                  loading={index === 0 ? "eager" : "lazy"}
                />
                <span className="play glass">
                  <Play fill="currentColor" strokeWidth={0} />
                </span>
              </a>
              <div className="story-body">
                <div className="metadata">
                  <a
                    className="award"
                    href={item.award ?? devpost}
                    aria-label={`${item.result} in ${item.category} – see results`}
                  >
                    <Trophy size={15} />
                    {item.result}
                  </a>
                  <span>{item.date}</span>
                </div>
                <h3>{item.title}</h3>
                <p className="event">{item.event}</p>
                <p className="category">{item.category}</p>
                <p className="description">{item.description}</p>
                <div className="story-links">
                  <a href={video}>
                    <Play size={14} fill="currentColor" />
                    Watch demo
                  </a>
                  <a href={devpost}>
                    Devpost <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
