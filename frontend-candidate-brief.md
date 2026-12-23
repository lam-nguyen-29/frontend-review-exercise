# Frontend PR review · Save for later

**30 minutes total** · Desktop only · Written review

A visitor wants to compare a few healthcare providers before deciding whom to contact. Your teammate has opened [PR #1](https://github.com/lam-nguyen-29/frontend-review-exercise/pull/1) to let visitors save providers and come back later. Would you merge it?

## What already exists on `main`

The [base app](https://github.com/lam-nguyen-29/frontend-review-exercise/tree/main) is a single-page directory built with React and TypeScript. Visitors can browse up to six providers without signing in. Each card shows a name, a photo or initials, and available language information. Visitors can retry if the directory fails to load. The base app has no saved list.

## What the PR should do

Use these requirements for your review.

- Select a heart on a card to save that provider. Select it again to remove them.
- The heart in the header shows the saved count. Open it to see the selection, jump to a provider’s card, or remove one person.
- Keep the selection when the visitor returns. If saving fails, let them know.
- **Send selection** simulates sending the current list. It sends no email and keeps the selection intact.
- **Delete selection** clears the saved list. Visitors can keep browsing and have **10 seconds** to undo the action.

## Try it locally

Use Node.js 24 and npm. From the repository root, run the following commands.

```sh
git switch feature/save-for-later
npm ci
npm run dev
```

Open the URL printed by Vite in a desktop browser. The directory needs internet access. No API key is required. You can run the tests with `npm test`.

## What to send back

Try the flow as a visitor, then [review the changes against `main`](https://github.com/lam-nguyen-29/frontend-review-exercise/pull/1/files). Send us **up to three review comments**, ordered by priority. No code changes are required.

For each comment, point to a specific interaction or line of code. Explain the impact, how you would verify it, and whether it should block release. Include one UX improvement to a flow that already works and explain the trade-off.

Finish with your **merge decision** and why, one regression test you would add, and one improvement you would defer. Flag any assumptions that affected your decision.
