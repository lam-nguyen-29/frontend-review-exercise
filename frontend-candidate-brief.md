# Save for later

**30 minutes · Desktop · PR comments only**

Follow the [README](./README.md) to run the app before starting the timer. The 30 minutes include reading and reviewing.

## What’s changing

On `main`, visitors browse providers without signing in. This PR lets them save a shortlist and return to it in the same browser.

Visitors use a card’s heart to save or remove a provider. The header shows the count and opens the shortlist. Visitors can identify and remove saved providers even while the directory is loading or unavailable. They should know if a change can’t be saved.

**Delete selection** clears the shortlist. Visitors have **10 seconds** to undo the latest clear while keeping any new choices.

## Your review

Try the desktop app and review the diff against `main`. You may use AI. Verify what you submit.

For each issue, **explain the root cause** and **suggest a concrete fix** a teammate could apply. A short code suggestion is welcome. Mention the impact if it helps.

Leave your comments directly on the PR. There’s no comment limit.
