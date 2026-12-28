[![Netlify Status](https://api.netlify.com/api/v1/badges/84908236-42eb-4190-b90f-eff12d875069/deploy-status)](https://app.netlify.com/sites/tvshows-welove/deploys)

# TV Shows we love

This is the website for [tvshows-welove.fr](https://www.tvshows-welove.fr/): the 12 most popular TV shows, with ratings, cast, trailers and where to watch them in France.

![The wall of posters on the home page](docs/screenshots/home-desktop.jpg)

## How it works

The site is fully static. At build time, [React Router](https://reactrouter.com/) fetches the shows from [TMDB](https://www.themoviedb.org/) and renders every page to HTML, which Netlify serves. The data changes only when the site is built again.

The list holds the most popular shows on TMDB that started in 2006 or later and have at least 500 votes.

The [weekly workflow](.github/workflows/weekly.yml) starts a Netlify build every Sunday at 06:00 UTC. GitHub turns scheduled workflows off after 60 days without activity in the repository. If the shows look out of date, open "Weekly build" in the Actions tab: enable it again if it is off, or read the error of its last run. "Run workflow" there starts a build at once.

It is written in TypeScript with React 19, Vite and CSS Modules, and tested with Vitest, React Testing Library and MSW.

## Start developing

You need Node.js 26 (`nvm use`).

```shell
npm install
npm run dev
```

Without a TMDB token, the site runs on sample data with drawn posters. For real data, copy `.env.example` to `.env` and fill in your [API Read Access Token](https://www.themoviedb.org/settings/api).

| Command             | What it does                                                  |
| ------------------- | ------------------------------------------------------------- |
| `npm run build`     | Builds the static site in `build/client`                      |
| `npm run preview`   | Serves the last build, without Netlify's 404 page and headers |
| `npm test`          | Runs the tests                                                |
| `npm run typecheck` | Checks the types                                              |
| `npm run format`    | Formats the code                                              |

## Where things are

| Path                     | What it holds                                             |
| ------------------------ | --------------------------------------------------------- |
| `app/home.tsx`           | The wall of posters                                       |
| `app/show.tsx`           | The page of a show                                        |
| `app/data`               | The TMDB client and the sample data                       |
| `app/shared`             | Components, page metadata and links used by several pages |
| `app/test`               | The test setup and a fake TMDB                            |
| `react-router.config.ts` | The list of pages to render                               |

## Deploying

`netlify.toml` holds the build settings. Netlify needs one environment variable:

- `TMDB_READ_ACCESS_TOKEN`: the TMDB token. A production build fails without it, so sample data never goes live.

The weekly workflow needs one GitHub Actions secret:

- `NETLIFY_CRON_BUILD_HOOK`: the last part of a [Netlify build hook](https://docs.netlify.com/build/configure-builds/build-hooks/) URL.

## License

[MIT License](LICENSE)
