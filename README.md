# Sarwar Hossain: portfolio

Personal site of Sarwar Hossain, a senior backend engineer in Dhaka, Bangladesh.
Live at [sarwar.vercel.app](https://sarwar.vercel.app).

Vite 8 and code written for React that runs on Preact. Plain CSS, a small Workbox service worker, and two Vercel functions.

## The idea

The page is about the person first and the problems they have solved second, written so a recruiter without a technical
background can follow it. It has to open at once on a cheap phone with a weak connection.

`npm run build` writes the whole page as HTML. Below 720 px a visitor gets the phone layout, above it the web layout, and
only that layout's code and pictures are downloaded.

## Running it

Requires Node 24.

```bash
npm install
npm run dev      # also serves api/, using the variables from .env
npm run lint
npm test         # which notes a question finds, and the links in answers
npm run build
npm run preview  # serves the build with api/ and the headers from vercel.json
npm run images   # after changing a picture in media/
```

| Variable | Used by | Needed for |
| --- | --- | --- |
| `GROQ_API_KEY` | `api/chat.js` | The "Ask" assistant |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | `api/chat.js`, `api/visitors.js` | Question limits and private visit statistics. The chat does not answer without them |
| `IP_HASH_SECRET` (optional) | both | Hashing visitor addresses. Without it, the Redis token is used |

## Editing content

All content lives in `src/data`. The assistant answers from the same files, so the page and its answers stay in step.

| File | Used for |
| --- | --- |
| `profile.json`, `roles.json` | First screen, links, assistant |
| `problems.json` | Challenges, assistant |
| `experience.json` | Experience |
| `projects.json` | Projects and their pages, links in the assistant |
| `skills.json` | Skills, assistant |
| `gallery.json` | Photos and photo search |
| `contact.json` | Contact |
| `assistant.json` | The questions the chat suggests |
| `knowledge.json` | The assistant only |

## The assistant

The model is not trained. `src/data/knowledge.json` holds short notes about Sarwar, and `api/_notes.js` picks the few that
fit each question and sends only those.

- To teach it something, add a note: `id`, `keys` (words people might ask with, in English, Bangla and Banglish) and
  `text`. Add a question for it to `tests/notes.test.js` and run `npm test`.
- The repository is public and the assistant repeats what the notes say. Leave out anything an employer or client would
  not want published.
- Addresses never come from the AI. It writes a code such as `[email]`, and `src/chat/links.js` puts the real link there.
- Groq allows each model a small number of questions per minute and per day. The limits per visitor and for the whole
  site are in `api/chat.js`.

## Structure

```
api/            Vercel functions. Files that start with _ are helpers
media/          Original pictures. public/img holds what ships
scripts/        build.mjs (page, 404 page, service worker) and images.mjs
src/web/        Layout from 720 px, also for search engines and without JavaScript
src/phone/      Layout below 720 px
src/chat/       The assistant's window parts, for both layouts
src/photos/     The photo cloud, for both layouts
src/shared/     Behaviour and small parts that both layouts use
src/data/       All content
src/boot.js     Picks the layout before the first paint. Its hash is in vercel.json; the build checks it
src/shared/install.js  "Get the app". Full screen settings, shortcuts and install pictures are in public/manifest.webmanifest
src/sw.js       Offline support. Pages come from the network first. Open pages look for a new deploy and offer it (src/shared/update.js)
tests/          npm test
```

## Licence

Personal portfolio, all rights reserved.
