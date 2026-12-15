# Project

A simple static planner for our Auckland trip, 23–27 December 2026. We start from New Lynn and use cars or shared rides.

The page shows the itinerary first, then daily commitments and attendance results. Multiple commitments and overnight shifts are supported. All five days must be reviewed before planning. Editing a commitment clears the previous result.

The group’s times stay fixed. Travel to and from commitments counts. Hikes require joining from the start; shorter beach and waterfront visits can work.

## Route

- 23 Dec: Franklin Road, downtown Christmas tree and Viaduct.
- 24 Dec: Kitekite Falls and Piha, with meals and rest.
- 25 Dec: Mount Eden, Cornwall Park, rest at home and Westhaven.
- 26 Dec: Devonport, North Head and Takapuna.
- 27 Dec: Botanic Gardens, then leave towards Hamilton before noon.

Place details, sources and access notes are in `src/data/trip.ts`. Travel allowances include parking and delays but cannot guarantee arrival times.

## Stack

React, TypeScript and Vite. Browser storage, no backend. Times use Auckland’s December NZDT offset and are limited to this trip.

Keep the application small. Add features only when needed.
