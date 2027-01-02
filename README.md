# 🛸 planetitas

Your last year of GitHub contributions as a little solar system. One planet per
active month — the busier the month, the bigger the planet. Each calendar month
has its own fixed look — rings, craters, stripes, a storm, a swirl, a polar ice
cap, little moons, a hazy atmosphere, or an asteroid belt — so a planet keeps
its style and color all year. A UFO (with alien) cruises through. Stars twinkle, and every so often a shooting star or a satellite goes by.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="demo/space-dark.svg" />
  <img alt="demo: contributions as a solar system" src="demo/space.svg" />
</picture>

It's a single Node script with zero dependencies that fetches your contribution
calendar from the GitHub GraphQL API and writes two animated SVGs (light and
dark — space stays dark in both, as it should). Planets pop in one by one and
drift gently, the starfield uses a fixed seed so it doesn't reshuffle on every
regeneration, and `prefers-reduced-motion` is respected.

## Use it on your profile

1. Copy [`space.mjs`](space.mjs) into your profile repo (the one named like
   your username) as `scripts/space.mjs`.

2. Add a workflow at `.github/workflows/space.yml`:

   ```yaml
   name: generate space

   on:
     schedule:
       - cron: "0 12 * * *" # once a day
     workflow_dispatch:
     push:
       branches:
         - main

   permissions:
     contents: write

   jobs:
     generate:
       runs-on: ubuntu-latest
       timeout-minutes: 10
       steps:
         - uses: actions/checkout@v4

         - name: generate space.svg
           run: node scripts/space.mjs ${{ github.repository_owner }} dist
           env:
             GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

         - name: push space to the output branch
           uses: crazy-max/ghaction-github-pages@v4
           with:
             target_branch: output
             build_dir: dist
           env:
             GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
   ```

3. Add the image to your profile `README.md`:

   ```html
   <picture>
     <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/YOUR_USER/YOUR_USER/output/space-dark.svg" />
     <img alt="a year of contributions as a solar system" src="https://raw.githubusercontent.com/YOUR_USER/YOUR_USER/output/space.svg" />
   </picture>
   ```

The first run triggers on push; after that it refreshes once a day.

### Private profile, or counting private repos

The workflow's built-in `GITHUB_TOKEN` only sees what any visitor sees. If your
profile is private when it runs, you get an empty sky and "0 contributions". To
avoid that, and to count your work in private repos too, use your own token:

1. Create a [classic token](https://github.com/settings/tokens/new?scopes=read:user&description=planetitas)
   with only the `read:user` scope.
2. Save it as a secret in your profile repo (it asks you to paste it):

   ```bash
   gh secret set SPACE_TOKEN -R YOUR_USER/YOUR_USER
   ```

3. In the `generate space.svg` step, change the token line to:

   ```yaml
   GITHUB_TOKEN: ${{ secrets.SPACE_TOKEN || secrets.GITHUB_TOKEN }}
   ```

The image is still public: anyone can see your yearly total and monthly counts,
private work included, but no repo names. When the token expires the workflow
fails and the last image stays up until you save a new one.

## Local preview

```bash
GITHUB_TOKEN=$(gh auth token) node space.mjs your-username out
open out/space.svg
```

## Tests

```bash
node --test
```

No token or network needed: the tests run the script against small fixture
files. `--today 2027-01-02` makes the script pretend it's that day, which is
how the turn of the year is tested (and a way to preview it).

## Notes

- Planet size scales with √(contributions), so one wild month doesn't turn the
  rest into asteroids.
- Months with zero contributions don't get a planet. Empty space is part of
  the look — a quiet year is a minimalist solar system, not a sad one.
- Window: by default you get the last 365 days, so the oldest month slides out
  as the current one grows. Add `--calendar-year` to the `node scripts/space.mjs`
  line to show the current calendar year instead: the sky starts over each
  January with a single planet and fills up month by month. Until the new year
  has its first contribution, last year's sky stays up. The year changes at
  midnight UTC.
- Language: by default the caption and month labels follow each visitor's
  browser language (English, Spanish, Portuguese, French, Italian, German,
  Chinese or Japanese) and fall back to English. It's one SVG with an SVG
  `<switch systemLanguage>`, no JavaScript. If a visitor's browser lists several
  of those languages, the first one in the table wins (English last), not the
  visitor's favorite. Pass `--lang es` (or any code above) to pin one language
  for everyone. Adding a language is one entry in the `LOCALES` table at the top
  of the script.
- Sibling project: [panqueques](https://github.com/malenitaa/panqueques) 🥞 —
  same idea, but the months stack up as pancakes.

## Enjoyed it?

If this was useful and you'd like to support the project:

- [Cafecito](https://cafecito.app/rezamalena)
- [Ko-fi](https://ko-fi.com/malenitaa)

## License

[MIT](LICENSE)
