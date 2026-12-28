[![Netlify Status](https://api.netlify.com/api/v1/badges/84908236-42eb-4190-b90f-eff12d875069/deploy-status)](https://app.netlify.com/sites/tvshows-welove/deploys)

# TV Shows we love

This is the website for [tvshows-welove.fr](https://www.tvshows-welove.fr/): the 12 most popular TV shows, with ratings, cast, trailers and where to watch them in France.

It is a static site. [React Router](https://reactrouter.com/) renders every page at build time from [TMDB](https://www.themoviedb.org/) data, and Netlify serves the result. A GitHub workflow triggers a new build every Sunday.

## Start developing

You need Node.js 26 (`nvm use`).

```shell
npm install
npm run dev
```

Without credentials, the site runs on sample data with drawn posters. For real data, copy `.env.example` to `.env` and fill in your TMDB [API Read Access Token](https://www.themoviedb.org/settings/api).

| Command             | What it does                             |
| ------------------- | ---------------------------------------- |
| `npm run build`     | Builds the static site in `build/client` |
| `npm run preview`   | Serves the last build                    |
| `npm test`          | Runs the unit tests                      |
| `npm run typecheck` | Checks the types                         |
| `npm run format`    | Formats the code                         |

## Choosing a design

Three designs are built side by side, under `/wall`, `/guide` and `/zap`. To keep one, set `PICK` in `app/designs/config.ts`: it moves to the root of the site and the comparison page disappears. You can then delete the other folders in `app/designs`.

## Deploying

`netlify.toml` holds the build settings. Netlify needs one environment variable: `TMDB_TOKEN`, or the older `API_KEY`. A production build fails without it, so sample data never goes live.

## License

[MIT License](LICENSE)
