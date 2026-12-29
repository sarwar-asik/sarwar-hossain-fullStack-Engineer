# Sarwar Hossain: portfolio

Personal site of Sarwar Hossain, a senior backend engineer in Dhaka, Bangladesh.
Live at [sarwar.vercel.app](https://sarwar.vercel.app).

React 19, Vite 8, Tailwind CSS 4, React Router 7 and a small Workbox service worker, deployed on Vercel.

## The idea

The design is a *hal khata*, the red cloth-bound ledger that Bangladeshi shops open each new year. The cover and the
contact section are the cloth, everything between is the pages, and one stitched thread binds them down the left edge.

The centrepiece is a working model of seat booking. `src/hooks/useSeatLedger.js` stores booking records only: the
number of seats left is counted from them every time, and an unpaid hold stops counting once it is old enough.

## Running it

Requires Node 24.

```bash
npm install
npm run dev      # also serves api/chat.js, using GROQ_API_KEY from .env
npm run lint
npm run build
npm run preview  # serves the build, without the API
```

| Variable | Used by | Needed for |
| --- | --- | --- |
| `GROQ_API_KEY`, `GROQ_MODEL` (optional) | `api/chat.js` | The "Ask" assistant |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | `api/visitors.js` | Private visit statistics |

## Editing content

All content lives in `src/data`. The assistant answers from the same files, so the page and its answers stay in step.

| File | Shown in |
| --- | --- |
| `profile.json` | Cover, contact, assistant |
| `experience.json` | Work. A note whose `id` is in `FIGURES` (`Work.jsx`) also gets an interactive figure |
| `projects.json` | Other things I've built |
| `skills.json` | What I reach for |
| `gallery.json` | Photos, from `src/assets/photos` |

`challenges.json`, `articles.json` and `src/assets/gallery` belong to the previous version and are not used by the site.
Check that any claim in them is accurate before bringing it back.

## Structure

```
api/                  Vercel edge functions
src/components/
  sections/           One file per page section
  figures/            Interactive illustrations used by the case notes
  assistant/          The "Ask" dialog
  layout/, ui/        Navigation and shared pieces
src/hooks/            Behaviour: seat ledger, assistant, theme, dialogs
src/index.css         Design tokens and component styles
src/sw.js             Offline support. Pages come from the network first, so a deploy shows up straight away
```

## Licence

Personal portfolio, all rights reserved.
