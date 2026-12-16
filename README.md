# Daniel Oquelis — Portfolio

A mobile-first React, TypeScript, and Vite site for XR competition highlights, open-source tools, and web projects. It uses a locally bundled Geist variable font, Lucide icons, and CSS for layout and motion.

## Development

Run `yarn install` and `yarn dev` to start the local server.

| Command             | Purpose                                     |
| ------------------- | ------------------------------------------- |
| `yarn lint`         | Check TypeScript and React code with ESLint |
| `yarn format:check` | Check formatting with Prettier              |
| `yarn build`        | Type-check and build the site into `dist/`  |
| `yarn preview`      | Serve the production build locally          |

## Updating the portfolio

- Add awards to `src/data/highlights.ts` in reverse chronological order. The first entry gets the featured layout. Each entry uses a YouTube video ID, a Devpost project slug, and a local thumbnail from `src/assets/highlights/`. The award badge links to the results announcement when supplied and otherwise opens Devpost.
- Edit `src/data/projects.ts` to change the repositories and products. Product URLs are optional. A project without a URL stays visible without a link.
- Each open-source entry includes an icon and fallback star and fork counts. The page refreshes both counts from the public GitHub API.
- Update the introduction and social links in `src/components/sections/Hero.tsx`. The footer in `src/App.tsx` also displays the email address.
- Keep the page metadata in `index.html` and the social preview in `public/og.png` in sync with the portfolio.
- The hero layers use CSS scroll timelines in `src/index.css`. They remain static when reduced motion is enabled or the browser lacks support.

## License

All rights reserved © 2026 Daniel Oquelis
