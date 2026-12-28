# Provider directory

This branch adds **Save for later**. Visitors can keep a selection in this browser, revisit a card
from the header, remove providers and undo a cleared selection. See the
[30-minute desktop review brief](./frontend-candidate-brief.md) for the requirements and how to
leave feedback on the PR.

Visitors can browse up to six providers without signing in. Each card shows a name, a photo or
initials, and the languages the provider speaks. If the directory fails to load, visitors can retry
without refreshing the page.

The forest is decorative. Move the pointer over the trees to see them sway, or use the pause
button to stop the animation. The page also respects the system setting for reduced motion.

## Run locally

Use Node.js 24 and npm. If you use nvm, run `nvm install` in the project directory first.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Once packages are installed, the app runs offline.
Both `npm run dev` and `npm run preview` serve `POST /api/graphql` on the same origin.
The local mock handles only the directory query, with a 900 ms delay. The four profiles
in [the fixture](./mocks/providers.json) use fictional names, sample IDs, and local
illustrations or initials. Two more profiles are provided by the app.

## Code guide

- [ProviderDirectory](src/pages/ProviderDirectory.tsx) handles loading, retry, empty results and the list.
- [ProviderCard](src/components/ProviderCard.tsx) renders a single provider.
- [ProviderPortrait](src/components/ProviderPortrait.tsx) shows the photo or falls back to initials.
- [The API client](src/api/providers.ts) validates the GraphQL response and maps it to the UI model.

Use named React components, strict TypeScript and component-level SCSS. Keep tests beside the
code they cover and describe the behavior a visitor can observe.

## Checks

- `npm test` runs Vitest and React Testing Library. Tests supply their own responses and work offline.
- `npm run test:watch` reruns affected tests while you edit.
- `npm run check` runs ESLint, Prettier, tests, type checking and the production build.
