# Sarwar Hossain: portfolio

Personal site of Sarwar Hossain, a senior backend engineer in Dhaka, Bangladesh.
Live at [sarwar.vercel.app](https://sarwar.vercel.app).

React 19, Vite 8, Tailwind CSS 4, React Router 7 and a small Workbox service worker, deployed on Vercel.

## The idea

The page is about the person first and the problems they have solved second, written so a recruiter without a technical
background can follow it. The colours come from the portrait: a navy shirt against a pale grey-green wall.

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
| `problems.json` | Problems I've solved. An entry whose `id` is in `FIGURES` (`Problems.jsx`) also gets a figure |
| `experience.json` | Experience |
| `projects.json` | Projects |
| `skills.json` | Skills |
| `gallery.json` | Photos, from `src/assets/photos` |

`challenges.json`, `articles.json` and `src/assets/gallery` belong to the previous version and are not used by the site.
Check that any claim in them is accurate before bringing it back.

## Structure

```
api/                  Vercel edge functions
src/components/
  sections/           One file per page section
  figures/            Illustrations used by the problems
  assistant/          The "Ask" dialog
  layout/, ui/        Navigation and shared pieces
src/hooks/            Behaviour: assistant, photo rows, theme, dialogs
src/index.css         Design tokens and component styles
src/sw.js             Offline support. Pages come from the network first, so a deploy shows up straight away
```

## Licence

Personal portfolio, all rights reserved.
