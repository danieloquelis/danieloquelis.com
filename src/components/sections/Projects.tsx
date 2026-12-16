import { ArrowUpRight, GitFork, Star } from "lucide-react"
import { openSource, products } from "@/data/projects"
import { useRepoStats } from "@/hooks/useRepoStats"

const github = "https://github.com/danieloquelis"

export function OpenSource() {
  const stats = useRepoStats()
  return (
    <section
      className="content wrap"
      id="opensource"
      aria-labelledby="source-title"
    >
      <div className="section-title">
        <h2 id="source-title">Open source</h2>
        <a href={github}>
          All on GitHub <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="repos">
        {openSource.map(project => {
          const { repo, title, description, icon: Icon, tech, demo } = project
          const { stars, forks } = stats[repo] ?? project
          const url = `${github}/${repo}`
          return (
            <article className="repo" key={repo}>
              <div className="project-icon">
                <Icon size={23} strokeWidth={1.6} />
              </div>
              <div>
                <h3>
                  <a href={url}>
                    {title} <ArrowUpRight size={16} />
                  </a>
                </h3>
                <p>{description}</p>
                <div className="tech">
                  <a
                    className="stat"
                    href={`${url}/stargazers`}
                    aria-label={`${stars} stars on ${title}`}
                  >
                    <Star
                      size={16}
                      fill="#ffce54"
                      stroke="#ad7310"
                      strokeWidth={1.5}
                    />
                    {stars}
                  </a>
                  <a
                    className="stat"
                    href={`${url}/forks`}
                    aria-label={`${forks} forks of ${title}`}
                  >
                    <GitFork size={15} />
                    {forks}
                  </a>
                  <span>{tech}</span>
                  {demo && (
                    <a href={demo}>
                      Live demo <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export function Launched() {
  return (
    <section
      className="content wrap"
      id="launched"
      aria-labelledby="projects-title"
    >
      <div className="section-title">
        <h2 id="projects-title">Projects</h2>
      </div>
      <div className="products">
        {products.map(({ title, description, image, url }) => (
          <article key={title}>
            <img src={image} alt="" loading="lazy" width="1200" height="630" />
            <h3>
              {url ? (
                <a href={url}>
                  {title} <ArrowUpRight size={16} />
                </a>
              ) : (
                title
              )}
            </h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
