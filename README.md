# Auckland Escape ’26

A static trip planner for 23–27 December 2026, based in New Lynn.

Read the itinerary, add commitments for each day, then click **Plan** to see what you can attend fully or partly. Your schedule is saved in your browser.

## Run

Use Node 22.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
```

## Deploy

Connect the GitHub repository to Netlify. Build command: `npm run build`. Publish folder: `dist`.

For manual deployment, build locally and upload `dist/`.

## Edit

- Places, timings and sources: `src/data/trip.ts`
- Travel allowances: `src/services/travel.ts`
- Attendance logic: `src/services/scheduler.ts`

Travel times are estimates. Check weather, roads and track access before leaving.
