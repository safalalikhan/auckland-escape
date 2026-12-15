# Auckland Escape ’26

A small trip planner for a group of friends spending 23–27 December 2026 around Auckland, starting from New Lynn.

## Why we built it

We wanted to explore Auckland together, but work shifts and other commitments mean everyone has different free time. This gives us one shared itinerary and a simple way to see who can join which stops. Fewer messages asking “what time are we going again?” Hopefully.

The route mixes Christmas lights, waterfalls, beaches, viewpoints and easy walks, with time for food, travel and rest.

## How it works

Read the itinerary and place details, then add your commitments at the bottom. You can add several busy periods on the same day, including overnight shifts. Review all five dates and click **Plan** to see what you can attend fully, partly or miss.

The group’s times stay fixed. Travel time is included, and hikes need to be joined from the start. Your schedule stays in your browser. You can copy the plan or download it to your calendar.

## Run locally

Built with React, TypeScript and Vite. Use Node 22.

```sh
npm ci
npm run dev
```

Run checks with `npm test`. Build with `npm run build`.

## Deploy

Connect the repository to Netlify. Use `npm run build` as the build command and `dist` as the publish folder. For a manual deployment, upload the built `dist/` folder.

## Update the trip

Edit places, timings and sources in `src/data/trip.ts`, and travel allowances in `src/services/travel.ts`.

All times are Auckland local time for this December trip. Travel estimates allow for delays but cannot predict every traffic jam. Check weather, track access and holiday opening hours before leaving.

Photo sources are in [the image credits](public/images/CREDITS.md).
