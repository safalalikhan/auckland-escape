# Development instructions

## Project context

Read PROJECT.md and ROADMAP.md before changing the application. This is a real Auckland group trip, 23–27 December 2026, with a target release before 23 December. PROJECT.md includes the original brief; its decision record and subsequent user instructions take precedence over provisional brief details.

## Current product scope — latest user direction

Keep this a simple static application. One page: all five itinerary days and place details, then an option to add daily commitments, then a Plan button and full/partial/unavailable results. No separate explorer, preference dashboard, independent itinerary generator, backend or account system. The group is based in New Lynn. Early/late outings are acceptable, but reserve meals, real rest, beginner walking time and generous transfers. Never promise a guaranteed worst-case arrival. Research and adjust the shared route when asked; never move its times individually during personal matching.

## Writing

Keep documentation short, natural and useful. A little dry humour is fine; forced jokes and corporate filler are not. Do not grow the docs into another project.

## Workflow

- Develop in the local repository. Work in phases; explain important architecture decisions before implementing them. Do not generate the entire app in one pass.
- Update PROJECT.md when requirements or decisions change and ROADMAP.md when work is completed or deferred. Do not mark untested work verified.
- Prefer React, TypeScript, Vite, Tailwind CSS, Lucide and Vitest. Keep dependencies minimal; add routing only when needed.
- Keep UI, editable trip data, scheduling, travel estimates, persistence and export separate. The scheduler must be deterministic, pure TypeScript with no React, browser storage or network dependencies.
- Do not introduce a backend, paid APIs, authentication or Supabase without discussing the new requirement.

## Non-negotiable behaviour

- Show the complete group itinerary without requiring personal data.
- Support multiple editable/deletable commitments on every day, including overnight commitments with explicit end dates.
- Require explicit completion of ALL five dates before generating a final personalised result. An empty or unreviewed day is not implicitly available. Validate this in both the UI and scheduler.
- Editing a completed day's schedule makes affected days unreviewed and invalidates the generated plan. Changes to preferences, itinerary or travel assumptions also invalidate results.
- Match attendance against the shared route; never move it for one person. Do not add independent planning unless specifically requested.
- Include inbound travel, buffers, transfers and travel to the next commitment. Explain exclusions rather than hiding activities. Never allow overlapping selected activities.
- Hikes cannot be partially joined unless specifically reviewed as safe; default to no partial attendance.
- Use Pacific/Auckland explicitly, including exports and date boundaries; never rely on the device timezone.
- Store no private appointment description unless needed; labels are optional. Explain that local storage is device/browser-specific and provide reset.

## Data integrity and release

- Keep chosen meeting times separate from published event/access facts. Use the source links and review dates in src/data/trip.ts; do not invent confirmations. Day-of conditions still require checking.
- Keep verification status, official evidence, verification date and unresolved questions with editable records. Distinguish unknown cost from free.
- Do not publish until time-sensitive information has been reviewed. Remove unavailable items or visibly label unresolved items and exclude uncertain access from confident recommendations.
- Use licensed images and retain attribution/source records.
- Prioritise responsive design, keyboard operation, labelled controls, clear errors, readable text, focus visibility and reduced-motion support.

## Verification

Use Vitest for meaningful scheduler, persistence and export tests. Cover multiple/overlapping commitments, all-day states, unreviewed days, overnight intervals, both travel directions, fixed times, partial attendance, unknown locations and timezone correctness. Run type checking and a production build for implementation work. Check mobile and keyboard flows before release. Report limitations honestly. Documentation-only edits do not require application tests.
