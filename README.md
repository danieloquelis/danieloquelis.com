# Daniel Oquelis — Portfolio

An interactive portfolio built with React, TypeScript, Vite, and WebGL 2. Explore the desk by selecting objects or using the navigation buttons on mobile. Browsers without WebGL 2 use the video and the same navigation buttons.

## Development

Run `yarn install` and `yarn dev` to start the local server.

| Command             | Purpose                                     |
| ------------------- | ------------------------------------------- |
| `yarn lint`         | Check TypeScript and React code with ESLint |
| `yarn format:check` | Check formatting with Prettier              |
| `yarn build`        | Type-check and build the site into `dist/`  |
| `yarn preview`      | Serve the production build locally          |

## Updating the portfolio

- Add awards to `src/data/highlights.ts` in reverse chronological order. The trophy and headset use the same entries for award links and XR demos.
- Edit `src/data/projects.ts` to change the repositories and products. Product URLs are optional. A project without a URL stays visible without a link.
- Each open-source entry includes an icon and fallback star and fork counts. The page refreshes both counts from the public GitHub API.
- Edit the desk objects, panel content, and contact link in `src/desk/Studio.tsx`. The object coordinates and hit areas are percentages of the artwork.
- The point cloud in `src/desk/cloud.ts` uses `scan.mp4` for synchronized color and depth. The window uses `window.webp` and `window-depth.png`. The printer animation lives in `src/desk/printer.ts`.
- Keep the page metadata in `index.html` and the social preview in `public/og.png` in sync with the portfolio.

## License

All rights reserved © 2026 Daniel Oquelis
