# Moon by sirlisko

A live 3D Moon showing its real phase and position from where you are, plus a calendar of every day's phase: [moon.sirlisko.com](https://moon.sirlisko.com)

![The Moon on one evening, as seen from London](docs/screenshot-detail.png)

## What it does

- **Today**: the Moon right now, with its real phase, relief and wobble (libration). Share your location to see it tilted as in your sky, with its height, direction, rise and set.
- **Point me at the Moon**: on a phone, a viewfinder that uses the compass, good to about 10 degrees.
- **Month / Year**: every day's Moon at a glance, with optional rings for new and full moons, supermoons and eclipses.
- **Phase dates**: exact times in your time zone, full moon names, and the year as a calendar file.
- **Any date**: step through the days, or slide through the hours.

![A year of moons](docs/screenshot-year.png)

<img src="docs/screenshot-compass.png" alt="Point me at the Moon, on a phone" width="320">

Your location and compass readings never leave your browser.

## Running it

Requires [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev        # start the dev server
pnpm build      # production build to dist/
pnpm test       # Playwright end-to-end tests
pnpm test:unit  # Vitest unit tests
```

`node scripts/moon-maps/index.ts` rebuilds the 4k color map, the relief and the shadows from NASA's files. It needs [ImageMagick](https://imagemagick.org).

## Credits

- Color and elevation maps: [NASA SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720), from the Lunar Reconnaissance Orbiter.
- Astronomy math: [astronomy-engine](https://github.com/cosinekitty/astronomy) by Don Cross.
- 3D rendering: [Three.js](https://threejs.org).
