# CLAUDE.md: FindIt USJ

Rules for every Claude session in this repo. The whole team shares this file, so everyone's Claude works the same way.

FindIt USJ is a campus lost-and-found website: our capstone for the Web Programming course (teacher: Vasken Sarkis). We are students and we must be able to explain every line of code to the teacher.

## The 5 rules

1. **Course materials come first.** Use the same frameworks, libraries, folder structure, coding style and patterns as the teacher's slides (summarised in this file). If the proposal and the course disagree, stop, say so, and ask before choosing.
2. **Keep it simple.** No over-engineering, no extra libraries, no advanced patterns, no clever tricks the course did not teach. If there is a simple way and a "better" way, use the simple way.
3. **Write beginner-friendly code** with short comments that explain what each part does.
4. **Do not add any dependency or tool** that is not in the stack table below without asking first. The teacher allows a small step outside the course when a feature from the proposal needs it. When that happens, still ask first, and choose the option that is best on cost, performance, security and readability.
5. **Only change the files the task needs.** Never refactor or reformat unrelated files. Check `OWNERS.md` to see who owns a file before editing it.

## Start of every session

Do these before writing any code:

1. If the user has not said who they are (Alex, Selim or Charbel) and what today's task is, ask.
2. Run `git pull`.
3. Make sure both programs can run on this laptop. Do this yourself, the user may forget:
   - Run `npm install` in `server/` and in `client/` if `node_modules/` is missing there, or if the pull changed that folder's `package.json` or `package-lock.json`. This only installs what is already listed, so it is allowed. Adding a new package is still not.
   - If `client/.env.development` is missing, copy it from `client/.env.example`. It holds no secret.
   - If `server/.env` is missing, or a value in it is empty, do not invent values. Tell the user to copy `server/.env.example` to `server/.env` and ask Alex for the MongoDB value (and the `JWT_SECRET`). Never print, commit or send these values anywhere.
4. Read `OWNERS.md` and `docs/PLAN.md`.
5. Read "Team news" below. Tell the user, in a few simple sentences, every entry that concerns them and that they may not know yet.
6. Only edit files this person owns in `OWNERS.md`. If the task needs a change in someone else's file, stop and tell the user what to ask the owner.
7. Show a short plan and wait for a yes before writing code.

Before every push:

1. Show `git status` and check that every changed file belongs to this person. The only exception: anyone may add an entry to "Team news" in this file.
2. Run the tests.
3. Start both programs and open the page you worked on. Nothing is pushed while there is a red error in a terminal or in the browser console. `main` must always run (see "What the teacher grades").
4. Decide if a teammate needs to know about this change (see "Team news" for what counts). If yes, add the entry yourself, without being asked, and tell the user in one line what you added.
5. `git pull`, then commit and push. The news entry goes in the same commit as the change.

The commit that completes a milestone has a message that starts with `Milestone 1:`, `Milestone 2:` and so on, so the teacher can find it.

Never, unless the user asks for it by name: `git push --force`, `git reset --hard`, deleting files or branches, or installing a package. When git reports a conflict or an error, explain it in simple words and give the options before fixing anything.

## Team news

What changed recently, newest first. Every session reads it at the start (step 5 above) and adds to it before pushing (step 4 of "Before every push"), so the next session on any laptop knows what happened.

**Add an entry when your push:**
- makes something others can now use or were waiting for (a model, a route, a component, a ready-to-use function)
- changes how something others use works (a route's path, its JSON shape, a prop name, a status code)
- adds or removes a package, or a value in a `.env` file
- changes a decision in `docs/PLAN.md`
- leaves something unfinished that someone else must know about

Do not add one for a change only its owner cares about (a style fix, a test, a comment, a refactor inside your own file).

**How to write it:**
- Under today's date and your name, like `**2026-11-15 (Selim)**`, at the top of the list. If that heading already exists, add your lines under it.
- One line per change: what changed, who it concerns, and what they must do. Name the file or route. Point to a longer section of this file instead of repeating it.
- Use "For everyone:", "For Alex:", "For Selim:", "For Charbel:" when it only concerns some people.
- Delete entries older than 3 weeks when you add yours, so the list stays short.
- If `git pull` gives a conflict in this section, keep both people's entries, newest date first.

**2026-11-27 (Selim)**

For Charbel:
- **The dashboard 401 is fixed:** `DashboardPage.jsx` now sends a logged-out visitor to `/login` before any API call, like `AdminPage.jsx`. A test in `ItemsPage.test.jsx` checks that no request is sent (35 client tests pass).

**2026-11-26 (Charbel)**

For everyone:
- **The site now uses the USJ website colors** (`index.css`, same variable names): USJ navy `#031250` for buttons and links, USJ red `#c00000` as the accent, charcoal text, a dark navbar and footer. Headings use the body font, no more Georgia. Four new variables for dark areas: `--color-header`, `--color-footer`, `--color-on-dark`, `--color-on-dark-muted`.

For Alex:
- **`client/public/favicon.svg` still has the old yellow and blue.** To match the navbar logo, use `#c00000` for the tag and `#031250` for its top edge.

For Selim:
- **`DashboardPage.jsx` calls `/api/items/mine` before redirecting a logged-out visitor,** which leaves a red 401 in the browser console. Skip the request when `user` is `null`.

**2026-11-15 (Alex)**

For everyone:
- **Milestone 3 is pushed** (all features work end to end). The M3 row in `docs/PLAN.md` says what is done.
- **The app is live (Milestone 4):** https://findit-usj.onrender.com (website) and https://findit-usj-api.onrender.com (API). It uses the same Atlas database as your laptop, so test data you add locally also shows online: delete it when you are done. Lighthouse on the logged-in pages can now be run (Charbel).
- **Deployment is on Render** (`render.yaml` at the repo root, details in "Decisions made" in `docs/PLAN.md`). **Every push to `main` now goes live by itself**, so run the tests and check the page before you push, as the push checklist says. Nothing changes on your laptop: your `.env` files stay the same.
- **Alex's account is now admin** on the shared database, for the demo. The "Test" account and its item, claim and messages are someone's test data: whoever made them, delete them when you are done.

**2026-11-14 (Charbel)**

For Selim:
- **Claims work end to end now: please add the imports** at your marked spot in `ItemDetailPage.jsx`: `<ClaimForm item={item} />` for a logged-in visitor on a found item, `<ClaimList itemId={item._id} onChange={reload} />` for its poster (`onChange` is optional, it reloads your page after an approve or reject, because approving sets the item to `claimed`).
- **"My claims" works:** `GET /api/claims` sends the item under `item`, as `DashboardClaims.jsx` reads it, and `item` is `null` for a deleted item. All claim and message routes are in `docs/wireframes/claims-notes.md`.
- **The light label colors are in `index.css`:** `--color-primary-light`, `--color-danger-light`, `--color-success-light`. Also new: `.button--secondary` (a quieter button) and `.form-error` (an error for the whole form).
- **Lighthouse, one fix in `ItemCard.jsx`:** the card title is an `<h3>` right after the page's `<h1>`, which costs accessibility points on `/`. Make it `<h2 className="item-card-title">` (the size is set in `ItemCard.css`, so nothing changes on screen). Details in `PERFORMANCE.md`, problem 2.

For everyone:
- **The navbar uses `useAuth()`:** "Log in" and "Create an account" when logged out, the user's name, "My dashboard" and "Log out" when logged in, plus "Admin" when `user.role` is `"admin"`. Links are `NavLink`, so the current page is underlined.
- **New look in `index.css`, same variable names:** warmer colors, headings in Georgia (`--font-heading`, nothing downloaded), inputs and buttons 44px tall (`--control-height`), one accent `--color-accent` for small marks only. Your pages change color by themselves; no raw hex codes needed. Base `button` has no border; add one in your own class if you need it.

For Alex:
- **Lighthouse, one fix in `client/public/`:** there is no `robots.txt`, which costs SEO points on every page. Add `client/public/robots.txt` with two lines, `User-agent: *` and `Allow: /`. Details in `PERFORMANCE.md`, problem 1.
- **Nothing to change in the admin delete:** the claim and message routes cope with a deleted item (`populate` gives `null`, the claim page shows "Item removed"). The claims and messages of a deleted item stay in the database.

For everyone:
- **Claim and message routes are pushed:** `/api/claims` (POST, GET mine, GET `?itemId=` for the poster, GET `/:id`, PATCH approve or reject) and `/api/messages/:claimId` (GET, POST once approved). The claim page `/claims/:id` works. Shapes and rules in `docs/wireframes/claims-notes.md`.
- **`PERFORMANCE.md` is written:** first Lighthouse audit of the public pages, all 91 to 100. How to run it again is at the top of the file. Pages behind a login are measured after deployment.

**2026-11-14 (Selim)**

For everyone:
- **Items, photos, matches and the dashboard are pushed.** Routes: `/api/items` (list with filters, `/mine`, `/:id`, POST, PATCH, DELETE), `/api/uploads` (POST a photo, GET `/:id` sends it), `/api/matches/:itemId`. Details and decisions in `docs/wireframes/items-notes.md`.
- **The client tests need Node 22.22 or newer** (jsdom 31 requires it). With an older Node, `npm test` in `client/` stops before running any test. Install the current LTS from nodejs.org. With Node 22.23.5, all 34 client tests pass.
- **The whole demo flow works on the shared database:** post a found item with a photo, see it as a match on a lost item, claim, approve, message, mark returned. All of Selim's test data was deleted afterwards (items, photos, the two test accounts, their claim and message). The database now holds only the three real accounts and Alex's one item.

For Charbel:
- **`server/models/Item.js` is ready:** `import { Item } from '../models/Item.js';`. Statuses are `open`, `claimed`, `returned`; your approve route sets `status: 'claimed'`.
- **Your claim components are on the item page:** `<ClaimList itemId={item._id} onChange={reload} />` for the poster of a found item, `<ClaimForm item={item} />` for a logged-in visitor while the found item is `open`. The item labels now use your light colors, and the card title is an `<h2>`.

For Alex:
- **`Item` is ready for the admin panel.** When the admin deletes an item, also delete its photo, like `deletePhoto()` in `server/routes/items.js`, or it stays in the `photos` collection.
- **Please add to Selim's rows in `OWNERS.md`:** `components/itemOptions.js`, `components/ItemLabels.jsx`, `components/DashboardClaims.jsx` (each with its CSS).
- **Uploads accept JPG, PNG and WebP only**, not every `image/` type: an SVG file can contain code.

**2026-11-14 (Alex)**

For everyone:
- **`SECURITY.md` is written** (the ch21 lab report). The attacks in it (another user's id, extra fields like `userId` or `status`, `$ne` in a query, HTML in a text field) are the ones the teacher may try live. Every new route must refuse them the same way: owner in the query, zod on the body, owner from `req.userId`. The claim and message routes were attacked too and refuse everything (last section of `SECURITY.md`).
- **The full main flow works on Atlas** (tested by Alex in the browser): post a found item with a photo, claim it, approve, exchange messages, mark as returned. All tests pass: 79 server, 34 client.
- **The admin panel is live at `/admin`.** Server: `GET /api/admin/items` (every item, returned ones too, with the poster's name and email) and `DELETE /api/admin/items/:id` (any item, with its photo, its claims and their messages), both behind `requireAuth` + `requireAdmin` in `server/routes/admin.js`.
- **The role is saved at login.** After changing your `role` to `"admin"` in Atlas, log out and log in again, or the app still sees you as a normal user.
- **An expired or invalid token now logs the person out by itself.** When the API answers 401 to a request that sent a token, `apiFetch` forgets the login and `AuthProvider` sets `user` to `null`. Pages that check `user` (with `<Navigate to="/login" />`) then go to the login page. Nothing to change in your code.
- **The shared database is live on MongoDB Atlas.** Ask Alex privately for the `MONGODB_URI` line and the `JWT_SECRET`, and put them in `server/.env`. Everyone uses the same database, so you see each other's test accounts and items. Docker or a local MongoDB is not needed.
- **If the server says `querySrv ECONNREFUSED`,** the short `mongodb+srv://` address does not work on that laptop. Use the long `mongodb://...` form that Alex sent instead.
- **Cloudinary is gone** (blocked in Lebanon). Photos are saved in MongoDB, see "Photo upload" below. After pulling, run `npm install` in `server/` once, because the `cloudinary` package was removed. Any `CLOUDINARY_...` lines left in your `server/.env` are ignored and can be deleted.
- **Login and signup work end to end.** `requireAuth` (server) and `useAuth` (React) are ready, see the two "ready to use" sections below.
- **Rate limits are on.** 5 failed login or signup tries in 15 minutes from one computer answers `429 Too many attempts`. While testing, restarting the server resets the counter. The whole API allows 300 requests per 15 minutes.
- **Bodies are limited to 10kb of JSON.** Too big answers `413`, broken JSON answers `400`, both as `{ error }`. Photos are not affected, because they are sent as a file (FormData), not as JSON.
- **To make an account admin:** sign up in the app, then in Atlas open Data Explorer, `findit`, `users`, and change `role` to `"admin"`. `requireAdmin` (in `server/middleware/requireAdmin.js`) answers 403 to everyone else.

For Charbel:
- **`client/public/robots.txt` is added** (`User-agent: *`, `Allow: /`), Lighthouse problem 1. You can mark it fixed in `PERFORMANCE.md` and re-run the SEO audit.
- **The favicon is added** (`client/public/favicon.svg`, linked in `client/index.html`): the same luggage tag as the navbar logo. The red `/favicon.ico` 404 is gone. If you change the logo colors in `index.css`, tell Alex, because the icon has its own copy of the two colors.
- **Small UX point in `ClaimList`:** once an item is claimed or returned, another person's pending claim still shows Approve and Reject. The server refuses the approve (400), so nothing breaks, but hiding the two buttons when the item is no longer `open` would be clearer.

## The teacher's rules (given after the proposal)

- "You need to use Express for the APIs and not Next.js with API routes."
- "You need to implement auth on Express, you can't use Supabase Auth."

So: no Next.js, no Supabase Auth. The proposal (`docs/proposal.pdf`) is out of date on the tech stack. This file wins.

## What the teacher grades

The official brief is `docs/Capstone_Final_Project.pdf`. `docs/PLAN.md` has the full list of requirements, milestones and submission rules. The points:

| Criterion | Points | What is checked |
|---|---|---|
| Functionality | 30 | Core features work end to end as described in the proposal; the app is usable without crashing |
| Code quality and organization | 20 | Clear project structure, sensible naming, front end and back end kept separate |
| Design and UX | 15 | Interface is coherent, responsive and reasonably polished |
| Security and testing | 15 | Passwords hashed, inputs validated, secrets not committed, at least one automated test per side |
| Documentation | 10 | README explains setup, features, tech stack and architecture |
| Presentation | 10 | Clear live demo, confident answers to questions |

What this means for every session:

- **The proposal's must-have features are the yardstick** for the 30 points. They are listed in `docs/PLAN.md`. Do not drop or shrink one without asking.
- **The app must always run.** A submission that does not start, does not load, or throws an uncaught error when opened loses points on every criterion. Never push code that breaks `npm run dev` on either side.
- **We present and answer questions live.** Every line must be simple enough for its owner to explain.

## Stack

| Part | We use | Taught in |
|---|---|---|
| Front end | React + Vite, plain JavaScript (`.jsx`), npm | ch12-15 |
| Page routing | `react-router-dom` | ch22 (p8) |
| Styling | Plain CSS files | ch3-6 |
| API | Express 5 on Node 20+, ES modules (`import`) | ch16-17 |
| Database | MongoDB Atlas + Mongoose | ch18 |
| Auth | `bcrypt` + `jsonwebtoken`, written by us on Express | ch19 |
| Config | `dotenv`, `cors` | ch17, ch18, ch20 |
| Validation | `zod` | ch21 |
| Security | `helmet`, `express-rate-limit` | ch21 |
| Photo upload | `multer`, photos saved in MongoDB (no outside service) | Not in the course. Approved by Alex on 2026-11-12, changed to MongoDB on 2026-11-14 (Cloudinary is blocked in Lebanon) |
| Tests | `vitest`, `supertest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` | ch22 |

**Not allowed without asking:** TypeScript, Next.js, Supabase Auth, Tailwind, Bootstrap, Sass, axios, Redux, React Query, any form library, nodemon, WebSockets, and anything else not in the table.

**Not decided yet (ask before choosing):** where we deploy, and the nice-to-haves from the proposal (email, AI photo tagging, map). See `docs/PLAN.md`.

## Folder structure

One repo, two programs, two `package.json` files (ch20).

```
web_final_project/
├── client/                 # Vite + React, port 5173
│   ├── .env.example        # copy to .env.development
│   └── src/
│       ├── main.jsx        # mounts React
│       ├── App.jsx         # the page routes
│       ├── index.css       # design tokens + base styles
│       ├── api/client.js   # apiFetch: the one function that calls the API
│       ├── hooks/useApi.js # loading / error / data for a GET
│       ├── auth/AuthContext.jsx
│       ├── pages/          # one file per screen
│       └── components/     # reusable pieces
├── server/                 # Express API, port 3000
│   ├── .env.example        # copy to .env
│   ├── server.js           # connects to MongoDB, then listens
│   ├── app.js              # the express app: middleware + routers
│   ├── config.js           # stops at startup if an env var is missing
│   ├── auth/token.js       # signToken, verifyToken
│   ├── models/             # one Mongoose model per file
│   ├── routes/             # one express.Router per resource (uploads.js receives item photos)
│   ├── middleware/         # requireAuth, requireAdmin, validate
│   └── tests/
└── docs/                   # Capstone_Final_Project.pdf, proposal.pdf, PLAN.md, course-materials/
```

`docs/course-materials/` is git-ignored (the slides are large and belong to the teacher). Put the PDFs there yourself. They are image-only slides, so text search finds nothing in them.

## How to run

Needs Node 20 or later (`node -v`). Use two terminals.

```
# terminal 1: the API on http://localhost:3000
cd server
npm install
npm run dev        # node --watch server.js

# terminal 2: the React app on http://localhost:5173
cd client
npm install
npm run dev        # vite
```

First time only: copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env.development`, then fill in the values. Tests: `npm test` in each folder.

## Coding style (from the slides)

### JavaScript (ch7-12)
- `const` by default, `let` only when the value changes. Never `var`.
- Semicolons always. Single quotes in JS, double quotes in JSX and HTML attributes. 2 spaces.
- Always `===` and `!==`. Template literals for text with values in it.
- Named work uses `function` declarations. Arrow functions for short inline callbacks.
- `async` / `await` with `try` / `catch`, not long `.then()` chains. Never leave a `catch` empty.
- `map`, `filter`, `reduce` instead of `for` loops. Never change an array in place: make a new one.
- Imports of our own files start with `./` or `../` and keep the file extension.
- Constants at the top in capitals (`API_URL`). One job per file.

### React (ch13-15, ch20)
- Components are `function` declarations, one per file, PascalCase file name. Pages and components use `export default function`. Hooks, helpers and context use named exports.
- Props are destructured in the parameter list. Data goes down as props, events come up as `onSomething` callbacks. Handlers are named `handleSomething`.
- Only `useState`, `useEffect`, `useCallback` and Context. Hooks go at the top of the component.
- State updates make new arrays and objects (spread, `filter`, `map`). Values you can compute are not stored in state.
- Lists use `key={item._id}`, never the index.
- Forms are controlled: one state object, `[name]: value`, `e.preventDefault()`, a `validate(form)` function that returns an errors object, the message shown under the field.
- Every screen that loads data shows a loading state and an error state.
- Context is only for app-wide data (the logged-in user). Otherwise use props.
- Never use `dangerouslySetInnerHTML` (ch21).

### Talking to the API (ch20)
- All requests go through `apiFetch(path, options)` in `client/src/api/client.js`. It adds the base URL from `import.meta.env.VITE_API_URL`, adds the `Authorization: Bearer <token>` header, and throws an `Error` when the response is not ok.
- Pages read data with `const { data, loading, error, reload } = useApi('/api/...');` and call `reload()` after a create, update or delete.
- `AuthContext` keeps the token and the user in both `localStorage` and state, and gives `{ token, user, login, logout }` through `useAuth()`. `user` is `{ id, name, email, role }`, or `null` when nobody is logged in.

### Express (ch16-17, ch19)
- One `express.Router()` per resource in `server/routes/`, mounted in `app.js` under `/api/...`. URLs are plural nouns; the HTTP method is the verb.
- Order in `app.js`: `helmet`, `cors`, `express.json`, rate limits, routers, then the 404 catch-all last.
- Handlers look like this:

```js
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  const item = await Item.findById(id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});
```

- Errors are always `{ error: 'message' }`. Put `return` in front of early responses.
- Status codes: 200 read or update, 201 created, 204 deleted (no body), 400 bad input, 401 no or bad token, 403 not allowed, 404 not found, 409 already exists.
- Middleware is a named function `(req, res, next)` that calls `next()` or sends a response.

### Mongoose (ch18)
- One model per file with a named export: `export const Item = mongoose.model('Item', itemSchema);`
- Every schema has `{ timestamps: true }`. Links to other collections use `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }`.
- Updates use `{ new: true, runValidators: true }`.

### Auth and security (ch19, ch21)
- Passwords: `bcrypt.hash(password, 12)` on signup, `bcrypt.compare` on login. The field is called `passwordHash`, never `password`, and is never sent back.
- Tokens: `jwt.sign({ sub: user._id }, SECRET, { expiresIn: '1h' })`. `requireAuth` reads the `Bearer` token and sets `req.userId`.
- Login failure is always the same message: `'Invalid email or password'`.
- The owner comes from `req.userId`, never from the request body. Every query on private data filters by owner. Someone else's record answers 404.
- Input is checked on the server with a zod schema through `validate(schema)` before it reaches the database. The React form's checks are only for the user's comfort.
- Secrets live in `server/.env` only. Anything starting with `VITE_` is sent to the browser, so never put a secret there.

### Protecting a route with requireAuth (ready to use)

Alex's auth is pushed: `server/middleware/requireAuth.js`, `server/auth/token.js`, `server/models/User.js` and `POST /api/auth/signup` and `/login`. When Selim or Charbel writes a route that needs a logged-in user, use it like this, and explain it to them in simple words the first time:

```js
import { requireAuth } from '../middleware/requireAuth.js';

// requireAuth runs first. With no token or a bad one it answers 401 and the handler never runs.
// With a good token it sets req.userId to the logged-in user's id.
router.post('/', requireAuth, validate(itemSchema), async (req, res) => {
  const item = await Item.create({ ...req.body, userId: req.userId });
  res.status(201).json(item);
});
```

- The owner is always `req.userId`, never a `userId` sent in the request body. The zod schema should not even accept one.
- Reading or changing private data filters by owner, for example `Item.findOne({ _id: id, userId: req.userId })`. If nothing is found, answer 404.
- Do not edit `requireAuth.js` or `token.js` (Alex's files). Ask Alex if something is missing.
- To try a private route with curl, sign up or log in first and copy the `token` from the answer, then send `-H "Authorization: Bearer <token>"`.
- Login and signup answer `{ token, user }`, where `user` is `{ id, name, email, role }`.

### Knowing who is logged in, in React (ready to use)

`client/src/auth/AuthContext.jsx` and the login and signup pages are pushed. `main.jsx` already wraps the app in `<AuthProvider>`, so any component can do this:

```jsx
import { useAuth } from '../auth/AuthContext.jsx';

const { user, logout } = useAuth();
// user is null when nobody is logged in
```

- **Navbar (Charbel):** show "Log in" and "Create an account" links when `user` is `null`. Otherwise show the user's name and a "Log out" button whose handler calls `logout()` and then `navigate('/')`.
- **Pages that need a logged-in user (Selim: new item, dashboard):** when `user` is `null`, send the person to the login page with `<Navigate to="/login" />` from `react-router-dom`.
- `apiFetch` already sends the token, so calling a protected route needs nothing extra.
- A component test that renders something using `useAuth()` must wrap it like the app does: `<MemoryRouter><AuthProvider>...</AuthProvider></MemoryRouter>`. See `client/src/pages/LoginPage.test.jsx`.
- When the token expires (after 1 hour), the API answers 401 "Your session has expired, please log in again". Show that message like any other error.

### Photo upload (not in the course, keep it small)
Photos are saved in our own MongoDB, in a `Photo` collection. There is no Cloudinary: it is blocked in Lebanon. No new package and no extra `.env` value are needed; `multer` is already installed.

- `server/models/Photo.js` (Selim): `userId` (ObjectId, ref User, set from the token), `data` (Buffer, the image bytes), `contentType` (String, for example `image/jpeg`), with `{ timestamps: true }`. A separate collection, so the item list never loads the image bytes.
- `POST /api/uploads` in `server/routes/uploads.js`: `requireAuth` first, then `multer` with `multer.memoryStorage()` keeps the file in memory and refuses anything that is not an image (`file.mimetype` starts with `image/`) or is larger than 2 MB. Then `Photo.create({ userId: req.userId, data: req.file.buffer, contentType: req.file.mimetype })` and answer `201` with `{ url: '/api/uploads/' + photo._id }`.
- `GET /api/uploads/:id` sends the picture back. It is **public** (no `requireAuth`): an `<img>` tag cannot send our token, and the item list is public anyway. Answer 404 `{ error }` for an unknown or invalid id. Otherwise set these headers, then `res.send(photo.data)`:
  - `Content-Type`: `photo.contentType`
  - `Cross-Origin-Resource-Policy: cross-origin`, because helmet blocks images loaded from another address by default, and the React app (port 5173) is on a different address from the API (port 3000)
  - `Cache-Control: public, max-age=31536000, immutable`, because a photo never changes, so the browser downloads it only once (helps `PERFORMANCE.md`)
- `multer` errors (file too big) reach the error handler in `app.js`. Turn them into a clear 400 `{ error }` in the upload route instead of a 500.
- The item form uploads the photo first, then sends the item with `photoUrl` set to the `url` it got back. The item zod schema only accepts a `photoUrl` like `/api/uploads/<24 hex characters>`.
- `photoUrl` is a path, not a full address. In React, show it with `<img src={import.meta.env.VITE_API_URL + item.photoUrl} alt={item.title} />`.
- Check the current `multer` documentation before writing this code, and comment each step, because the slides do not cover it.

### HTML and CSS (ch1-6)
- Plain CSS. Colors, spacing and radius are variables on `:root` in `index.css`; no raw hex codes anywhere else.
- Class names in kebab-case, `--modifier` for variants. Prefer classes over ids. No `!important`.
- Mobile-first: base styles for phones, then `@media (min-width: ...)` for bigger screens. Never `max-width` queries.
- Grid for the page skeleton, Flexbox inside each region, `gap` instead of margins.
- Semantic tags (`header`, `nav`, `main`, `footer`). Every `img` has `alt`. Every input has a `<label>`.

## Writing and look

Nothing in the app may look or read as if a machine made it. This covers the text on screen, the README, code comments and commit messages.

- No em dashes. Use a full stop, a comma or a colon.
- Plain, natural, professional wording, the way a university service would write. Short sentences. No slogans, no hype, no filler such as "Welcome to your all-in-one solution".
- No emoji in the interface, in the docs or in commit messages.
- Buttons and labels say exactly what they do: "Post a found item", not "Get started".
- Error and empty-state messages are specific and useful: "No items match these filters", not "Oops! Something went wrong".
- No generic template look: no decorative gradients, no oversized hero banner, no rows of identical icon cards. A calm layout, a small set of colors, and real content first.
- Sample data in screenshots and the demo is realistic for USJ (a student card found at the CST library), never "Lorem ipsum" or "Test item 1".

## Team workflow

- Look at `OWNERS.md` and `docs/PLAN.md` before starting. Work only in the files of your feature.
- `server/app.js` and `client/src/App.jsx` belong to the scaffold owner, and `client/src/index.css` to the layout owner. Ask them instead of editing these.
- Small commits, often. Never commit `.env` files or `node_modules/`.
- If a task needs something this file does not cover, ask the user instead of guessing.
