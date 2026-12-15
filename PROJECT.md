# The project

A static planner for our Auckland trip, 23–27 December 2026. We’re based in New Lynn and travelling by car or an arranged shared ride.

## How it works

One page: the full itinerary first, commitments at the bottom, then results. Each person reviews all five dates before clicking Plan. They can add multiple busy periods, including overnight shifts. Results explain what fits fully, partly or cannot fit. Editing a commitment clears the old result.

The group itinerary stays fixed when matching someone’s availability. Hikes require joining from the start. Shorter beach and waterfront visits can work. Travel to the next commitment counts too.

## The route

- **23 Dec:** Franklin Road, the Christmas tree downtown, then a short Viaduct walk.
- **24 Dec:** Kitekite Falls, lunch, rest and an easy afternoon/evening at Piha.
- **25 Dec:** Mount Eden, Cornwall Park picnic, rest at New Lynn, then Westhaven.
- **26 Dec:** Devonport, North Head and Takapuna, with lunch and rest breaks.
- **27 Dec:** Breakfast and packing, Botanic Gardens, then leave towards Hamilton before noon.

The route avoids extra summit walks and unnecessary backtracking. Ōtara is excluded on Boxing Day because the operator excludes public holidays. Avondale’s holiday opening was unclear, so it is out of the fixed departure morning. Mercer Bay and Karekare are left out to keep the west-coast day manageable.

Kitekite, Mount Eden and North Head still involve uphill walking. Beginners can take their time or skip a walk and rejoin later. Swimming and cliff scrambles are not scheduled.

Published visitor information was reviewed on 15 December 2026. Source links and remaining questions are beside each place in `src/data/trip.ts`. Recheck current access, weather and parking before travelling. Late-night tree lighting and garden holiday access still need confirming.

Travel allowances include generous delay and parking time. They cannot cover every closure or traffic incident. If late, skip a stop. Racing the clock is a rubbish holiday activity.

## The code

React, TypeScript and Vite. Plain components, editable trip data and a separate scheduling module. Browser storage keeps drafts; no backend or login. Old results expire when inputs or trip data change.

All times use December’s Auckland offset, NZDT. Supporting dates outside this trip would need a timezone update.

Deploy to Netlify with `npm run build` and publish `dist`. The user handles the repository and deployment.

Keep future changes small. No separate explorer, advanced preference dashboard or independent itinerary generator unless requested.
