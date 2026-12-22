# SwiftKeys frontend

SwiftKeys is a typing practice site. You can take typing tests, see which keys slow you down, and race up to three friends live.

This repo is the website. The race server is in [SwiftKeysBackEnd](https://github.com/Shahid138/SwiftKeysBackEnd).

## How the parts fit together

```mermaid
flowchart LR
  B["Browser (this repo)"] -- "sign in" --> F["Firebase Auth"]
  B -- "test results, settings" --> L["localStorage"]
  B -- "races (Socket.IO)" --> S["Race server"]
  B -- "recent races (HTTP)" --> S
  S -- "checks sign-ins" --> F
  S -- "finished races" --> D["Postgres (Supabase)"]
```

Typing tests and statistics run entirely in the browser, so they work without an account or a server. Only racing needs both.

## Tech stack

| Tool                     | Used for               | Why                                                                                      |
| ------------------------ | ---------------------- | ---------------------------------------------------------------------------------------- |
| React 18 + TypeScript    | The interface          | Components suit a screen that changes on every key press, and types catch mistakes early |
| Vite                     | Dev server and build   | Starts fast, and passes backend requests on in development                               |
| Tailwind CSS 4           | Styling                | Styles use the design's own tokens (`sk-` classes), so colors and sizes stay consistent  |
| React Router             | Pages and invite links | A room has its own address, such as `/multiplayer/ABCDE`                                 |
| Redux Toolkit            | The signed-in user     | The header, account and race pages all need it                                           |
| Firebase Auth            | Sign-in                | Handles passwords, Google, guests and reset emails, so we never store a password         |
| Socket.IO client         | Live races             | Two-way messages, and it reconnects by itself                                            |
| Recharts                 | The speed chart        | Loaded only with the Statistics page, because it is large                                |
| Vitest, ESLint, Prettier | Tests and code style   | Husky runs them all, plus the type check, before each commit                             |

## How it works

### Typing tests

`features/typing/engine.ts` holds the rules as a reducer: the current state plus a key press gives the next state. It knows nothing about React, which makes it easy to test.

1. `textGen.ts` picks the words or a quote.
2. A hidden input catches each key and sends it to the engine.
3. The engine logs every key with its time and whether it was right.
4. `stats.ts` turns that log into speed, accuracy, consistency and missed keys.
5. The result is saved in the browser, which keeps the last 100.

Speed counts five characters as one word: `wpm = correct characters / 5 / minutes`. Raw speed counts every key, mistakes included.

### Settings and history

Settings, theme and results are in `localStorage`. `lib/localStore.ts` wraps it so that every component showing a value updates when it changes. A short script in `index.html` sets the theme before the page appears, so it never flashes the wrong color.

### Signing in

People can use email, Google, or continue as a guest. Guests get a name such as "Guest 5373". If a guest creates an account, it is linked to the same user id, so their races stay with them.

`lib/auth.ts` listens to Firebase and copies the user into Redux. Pages wrapped in `RequireUser` send signed-out visitors to sign in, then back to where they were going.

### Racing

The race screens only use the `RaceClient` interface in `features/race/types.ts`. `socketRaceClient.ts` is the version that talks to the server.

1. Creating or joining a room opens a connection that carries a Firebase token.
2. The server sends the room, and the screens draw whatever it says: lobby, countdown, race or results.
3. While you type, the browser reports how far you are. A typo holds your car until it is fixed.
4. If the connection drops, the client reconnects and takes your seat back.

Your own car moves straight away. The server decides everyone's place.

### Loading and errors

Shimmer blocks (`Skeleton.tsx`) hold the place of content that is loading, and buttons show a spinner. `ErrorBoundary.tsx` shows a message instead of a blank page if something crashes.

## Folders

```
design/          Design tokens, rules (DESIGN.md) and reference screens
src/
  pages/         One file per page
  components/    Header, dialogs, and the shared sk/ building blocks
  features/      typing, keyboard, race, stats, and appearance
  lib/           Sign-in, backend requests, localStorage
  store/         Redux: the signed-in user
  data/          Word list and quotes
```

## Run it locally

You need Node 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. To race, also start the backend on port 4000. To race yourself, open the invite link in an incognito window, because two normal tabs count as one player.

| Command             | Does                                  |
| ------------------- | ------------------------------------- |
| `npm test`          | Runs the tests                        |
| `npm run lint`      | Checks the code for problems          |
| `npm run typecheck` | Checks the types                      |
| `npm run build`     | Makes the production build in `dist/` |

## Deploy (Vercel)

1. Set `VITE_API_URL` to the backend address, without a `/` at the end. It is built into the site, so redeploy after changing it. Without it, multiplayer says "coming soon".
2. Add the site's domain in Firebase under Authentication > Settings > Authorized domains.

`vercel.json` sends every address to the app, so invite links open directly.

Anything in a variable that starts with `VITE_` is visible to visitors, so never put a password there. The Firebase settings in `src/firebase/firebase.ts` are meant to be public.
