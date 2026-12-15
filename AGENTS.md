# Development notes

Read PROJECT.md and ROADMAP.md before making changes.

- Keep this a simple static React/TypeScript app. No backend or extra dashboards unless requested.
- Show the itinerary first, commitments below, then attendance results.
- Support multiple commitments per day and overnight shifts.
- Require all five dates to be reviewed before generating a plan. Invalidate results after edits.
- Keep group times fixed. Include travel both ways and explain exclusions.
- Do not offer partial attendance on hikes.
- Use New Lynn as the base. Allow time for travel, meals, rest and beginner walking.
- Use Auckland time explicitly. The current time utility supports this December trip only.
- Keep schedules browser-local and private details out of exports.
- Keep source links, access notes and photo credits. Never invent verified facts or guaranteed travel times.
- Keep scheduling logic separate from UI and storage.
- Write short, natural documentation. Comment only where the reason is not obvious.
- Run relevant tests and a production build for code changes. Report checks honestly.
