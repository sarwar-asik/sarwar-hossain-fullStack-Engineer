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
npm test         # the notes, the links in answers, the job match and the limits
npm run build
npm run preview  # serves the build with api/ and the headers from vercel.json
npm run images   # after changing a picture in media/
```

| Variable | Used by | Needed for |
| --- | --- | --- |
| `GROQ_API_KEY` | `api/chat.js`, `api/match.js` | The "Ask" assistant and the job match |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | all of `api/` | Limits and private visit statistics. The chat and the job match do not answer without them |
| `IP_HASH_SECRET` (optional) | all of `api/` | Hashing visitor addresses. Without it, the Redis token is used |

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
| `assistant.json` | The questions the chat suggests, and how many questions and jobs a visitor has each day |
| `proofs.json` | What the job match can say about Sarwar |
| `jobs.json`, `example.json` | The example jobs, and the result of the first one shown on the page |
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

## The job match

A visitor pastes a job and gets a percentage with the proof behind it. The AI only points: at a few words in the job, and
at one record in `src/data/proofs.json`. The page shows the record's own words, and `src/match/score.js` does the sum. So
the AI cannot invent a skill, and words that are not in the job are left out.

- Each record has `fit`: 1 for a fit, 0.5 for close, 0 when he brings something else, named in `instead`. `covers` helps the
  AI choose and is never shown. Records marked `top` come first in the three highlights, in the order of the file.
- `everyday` is for ordinary web and backend work that has no record of its own, such as "write reusable modules". It counts
  as a fit. The prompt in `api/match.js` keeps named tools, licences and special fields out of it.
- What no record covers is shown under "Ask him about these" and counts as nothing.
- The title says "Strong fit." only when no must-have is missing, whatever the percentage.
- The examples have their list in `jobs.json`, so they cost no request. After changing a record they use, `npm test` tells
  whether `example.json` needs a new result.
- The job goes to Groq. This site neither stores nor logs it. The limits are in `api/match.js`.

## Structure

```
api/            Vercel functions. Files that start with _ are helpers
media/          Original pictures. public/img holds what ships
scripts/        build.mjs (page, 404 page, service worker) and images.mjs
src/web/        Layout from 720 px, also for search engines and without JavaScript
src/phone/      Layout below 720 px
src/chat/       The assistant's window parts, for both layouts
src/match/      The job match: reading, scoring and shared parts, for both layouts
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
