# Auckland Escape ’26

Five days around Auckland, starting from New Lynn. 23–27 December 2026.

Read the itinerary, add your commitments, review all five days and hit **Plan**. It shows what you can join fully, partly or miss. Multiple shifts and overnight commitments work too. Your schedule stays in your browser.

## Run it

Use Node 22.

```sh
npm ci
npm run dev
```

Checks and production build:

```sh
npm test
npm run build
```

## Put it on Netlify

Connect the Git repository. The settings are already in `netlify.toml`:

- Build command: `npm run build`
- Publish folder: `dist`

Or build locally and upload `dist/`. No keys, accounts or backend to configure. The trip does not need its own enterprise platform.

## Edit the trip

Places, times and source links live in `src/data/trip.ts`. Travel allowances live in `src/services/travel.ts`. The matching logic is in `src/services/scheduler.ts`.

The route includes food, rest and slower walking. Travel allowances are padded estimates; Auckland traffic has declined to sign a guarantee. Check weather, roads and track access before leaving. Public transport routes still need checking separately.

Times are Auckland local time, limited to this December trip. Copy and calendar exports leave out private commitments.

See PROJECT.md for the plan and ROADMAP.md for the few remaining checks.
