# Provider directory

Visitors can browse up to six providers without signing in. Each card shows a name, a photo or
initials, and the languages the provider speaks. If the directory fails to load, visitors can retry
without refreshing the page.

The forest is decorative. Move the pointer over the trees to see them sway, or use the pause
button to stop the animation. The page also respects the system setting for reduced motion.

## Save for later

- Select a heart to save a provider. Select it again to remove just that provider.
- The header heart shows the total saved. Open it to see saved providers, jump to a provider's
  card or remove an individual selection. Keep choices when the visitor returns.
- **Send selection** simulates sending the current selection. It sends no email and keeps the list.
- **Delete selection** clears the saved list. Visitors can keep browsing and have ten seconds
  to undo the action.
- If a change cannot be saved, let the visitor know.

## Review exercise

You have **30 minutes** to review the desktop experience and the changes against `main`.
Follow a visitor from saving providers to deciding who to keep. Leave up to three priority
comments. Include one UX improvement to a flow that already works, and explain the trade-off.
For each comment, describe the impact, how you would verify it and whether it blocks release.
Finish with a merge decision, one regression test and one improvement you would defer.
Flag assumptions. No code changes are required.

## Run locally

Use Node.js 24 and npm. If you use nvm, run `nvm install` in the project directory first.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The app needs internet access to query the development GraphQL
API. It requires no account or API key. The review page combines two fixed sample profiles
with up to four results from the directory. Live results can change between visits.

To use a different compatible endpoint, set `VITE_GRAPHQL_URL` in `.env.local` and restart Vite.
This URL is visible in the browser.

## Code guide

- [ProviderDirectory](src/pages/ProviderDirectory.tsx) handles loading, retry, empty results and the list.
- [ProviderCard](src/components/ProviderCard.tsx) renders a single provider.
- [The API client](src/api/providers.ts) validates the GraphQL response and maps it to the UI model.

Use named React components, strict TypeScript and component-level SCSS. Keep tests beside the
code they cover and describe the behavior a visitor can observe.

## Checks

- `npm test` runs Vitest and React Testing Library. Tests supply their own responses and work offline.
- `npm run test:watch` reruns affected tests while you edit.
- `npm run check` runs ESLint, Prettier, tests, type checking and the production build.
