import { useEffect, useState } from "react"

type Repository = {
  name: string
  stargazers_count: number
  forks_count: number
}
type RepoStats = Record<string, { stars: number; forks: number }>

export function useRepoStats() {
  const [stats, setStats] = useState<RepoStats>({})

  useEffect(() => {
    const controller = new AbortController()

    async function refresh() {
      try {
        const response = await fetch(
          "https://api.github.com/users/danieloquelis/repos?per_page=100",
          { signal: controller.signal }
        )
        if (!response.ok) return
        const repos: Repository[] = await response.json()
        setStats(
          Object.fromEntries(
            repos.map(repo => [
              repo.name,
              { stars: repo.stargazers_count, forks: repo.forks_count },
            ])
          )
        )
      } catch {
        // Keep the bundled counts offline or if GitHub is unreachable.
      }
    }

    refresh()
    return () => controller.abort()
  }, [])

  return stats
}
