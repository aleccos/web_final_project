# Project plan: FindIt USJ

The project cut into small features that 3 people can build at the same time without editing the same files. Each feature lists the course chapter that teaches it.

Rules and coding style are in `CLAUDE.md`. The exact files each person owns are in `OWNERS.md`. The teacher's official brief is `docs/Capstone_Final_Project.pdf`; this file follows it.

## What the teacher requires

1. A React front end with multiple components and client-side routing
2. An Express/Node.js back end exposing a RESTful API
3. A persistent database (MongoDB, PostgreSQL or SQLite). Ours: MongoDB
4. User authentication: signup, login, and at least one protected route or feature
5. At least one third-party API integration, or one non-trivial custom feature beyond basic CRUD. Ours: match suggestions and the claim check
6. Responsive design that works on both mobile and desktop
7. Deployment to a live, public URL, front end and back end both reachable
8. At least one automated front-end test and one automated back-end test
9. A README covering setup instructions, a feature list, the tech stack and a brief architecture overview

### Grading

| Criterion | Points | What is checked |
|---|---|---|
| Functionality | 30 | Core features work end to end as described in the proposal; the app is usable without crashing |
| Code quality and organization | 20 | Clear project structure, sensible naming, separation of concerns between front and back end |
| Design and UX | 15 | Interface is coherent, responsive and reasonably polished |
| Security and testing | 15 | Passwords hashed, inputs validated and sanitized, secrets not committed, at least one automated test per side |
| Documentation | 10 | README clearly explains setup, features, tech stack and architecture |
| Presentation | 10 | Clear, well-paced live demo that explains the project and handles questions confidently |

The teacher's note: a submission that does not run, fails to load, or throws uncaught errors when opened may lose points on every criterion. So `main` must always start and load cleanly.

### The proposal's must-haves

Functionality is graded against the feature list in our proposal. Every must-have has to work in the final demo.

| # | Must-have from the proposal | Our feature | Owner |
|---|---|---|---|
| 1 | Sign up and log in with a university email | 1 Auth | Alex |
| 2 | Post a lost or found item: title, category, photo, campus location, date | 2 Items (with photo upload) | Selim |
| 3 | Browse and search items, with filters by category, campus and date | 2 Items | Selim |
| 4 | Match suggestions: a lost post shows found items with the same category, place and date range | 3 Matches | Selim |
| 5 | Claim system: the owner answers the finder's question, the finder approves or rejects | 4 Claims | Charbel |
| 6 | In-app messages between finder and owner once a claim is approved | 5 Messages | Charbel |
| 7 | Mark an item as returned; dashboard with my posts and my claims | 2 Items, 6 Dashboard | Selim |
| 8 | Admin panel for security staff to manage posts and remove spam | 7 Admin | Alex |

## Milestones

| Milestone | Due | Teacher's deliverable | For us | Features |
|---|---|---|---|---|
| Proposal | Session 19 | 1-page proposal | Done | none |
| M1 | Session 20 | Project scaffold created; wireframes and database schema finalized | Done: scaffold runs with `npm run dev` on both sides, wireframes in `docs/wireframes/`, schema below agreed | 0 |
| M2 | Session 21 | Core back-end functionality working: authentication plus CRUD routes | Done: auth, items, photos, claims, messages and admin routes work on Atlas, tested with curl and with 79 server tests | server side of 1, 2, 4 |
| M3 | Session 22 | Front end integrated with the back end; core user-facing features functional | Done: the main flow works end to end in the browser on Atlas, plus the dashboard, matches and the admin panel; 34 client tests | client side of 1-8, server side of 3, 5, 7 |
| M4 | Session 23 | Application deployed to a live, publicly accessible URL | Done: both sides live on Render, see "Live app" in `README.md` | 9, 10, 11 |
| Final | Session 24 | Completed, polished project plus a live 5-8 minute presentation and Q&A | Polish, rehearse the demo | all |

M1 is complete: Selim drew the item screens and Charbel the claim and message screens, each with a flow diagram, in `docs/wireframes/`.

M2 is complete (2026-11-14):
- **Routes:** signup and login (Alex), items, photos and matches (Selim), claims and messages (Charbel), and the admin routes (Alex) all work against the shared Atlas database.
- **Security:** every route was attacked as in the ch21 lab, and the results are in `SECURITY.md`.

M3 is complete (2026-11-15), before its due date:
- **The main flow works in the browser:** sign up, post a found item with a photo, see it as a match on a lost post, claim it, approve, exchange messages, mark it returned. Tested on the shared Atlas database.
- **Every page is connected to the API:** item list with filters, item page, new item form, dashboard (my posts and my claims), claim page with messages, login and signup, admin panel. Logging out happens by itself when the token expires.
- **Tests:** 79 server and 34 client tests pass. Lighthouse scores are in `PERFORMANCE.md`.

M4 is complete (2026-11-15), before its due date:
- **Live:** the website is https://findit-usj.onrender.com and the API https://findit-usj-api.onrender.com, both from `render.yaml`.
- **Checked online:** HTTPS, the security headers, CORS, and the whole main flow against the live API.

## Submission and presentation

What we hand in:

- The link to the GitHub repository with the full project (front end and back end)
- The live URLs of both the front end and the API. They go in the "Live app" section of `README.md`
- **A visible commit for each milestone, pushed by its due date.** The commit message starts with `Milestone 1:`, `Milestone 2:` and so on. Alex makes this commit once everyone's part is pushed.

The 5-8 minute presentation in Session 24 must cover four things:

1. The problem our app solves
2. A live walkthrough of the key features (the main flow: post a found item with a photo, see it as a match, claim it, approve, message, mark returned)
3. One technical challenge we overcame
4. What we would build next with more time (the nice-to-haves from the proposal: email on a match, AI photo tagging, campus map, security desk status, stats page)

**Technical challenges met so far.** Add one line here each time something hard gets solved, so point 3 is easy to prepare:

- **Cloudinary is blocked in Lebanon** (2026-11-14). The photo service we planned refused to open an account from here, so we store the photos in our own MongoDB instead. See "Decisions made".
- **Node could not find the Atlas cluster** (`querySrv ECONNREFUSED`, 2026-11-14). The short `mongodb+srv://` address needs a special DNS lookup that failed on one laptop. The long `mongodb://` form lists the 3 servers directly and works everywhere.

## Data model

Four MongoDB collections, plus a small `Photo` collection that only holds the item pictures. Every one also gets `createdAt` and `updatedAt` from `{ timestamps: true }`.

**User**

| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, unique, lowercase, must end with `@net.usj.edu.lb` |
| passwordHash | String | required, never sent to the client |
| role | String | `user` or `admin`, default `user` |

**Item**

| Field | Type | Notes |
|---|---|---|
| userId | ObjectId → User | who posted it, set from the token |
| type | String | `lost` or `found` |
| title | String | required |
| category | String | from a fixed list |
| description | String | |
| photoUrl | String | path of the photo, like `/api/uploads/<photo id>`, returned by `POST /api/uploads` |
| campus | String | `CST`, `CSH` or `CSM` |
| location | String | free text: faculty, building, room. For example "ESIB library, 2nd floor" |
| date | Date | when it was lost or found |
| status | String | `open`, `claimed` or `returned`, default `open` |
| verifyQuestion | String | set by the finder on a `found` item |

**Claim**

| Field | Type | Notes |
|---|---|---|
| itemId | ObjectId → Item | the item being claimed |
| claimantId | ObjectId → User | who claims it, set from the token |
| answer | String | answer to the item's `verifyQuestion` |
| status | String | `pending`, `approved` or `rejected`, default `pending` |

**Message**

| Field | Type | Notes |
|---|---|---|
| claimId | ObjectId → Claim | only allowed when the claim is approved |
| senderId | ObjectId → User | set from the token |
| text | String | required |

**Photo** (item pictures only, so the item list never loads the image bytes)

| Field | Type | Notes |
|---|---|---|
| userId | ObjectId → User | who uploaded it, set from the token |
| data | Buffer | the image itself, 2 MB at most |
| contentType | String | for example `image/jpeg` |

## Features

Each feature owns its files. Nobody edits another feature's files.

| # | Feature | Server files (`server/`) | Client files (`client/src/`) | Chapters |
|---|---|---|---|---|
| 0 | Scaffold | `server.js`, `app.js`, `config.js`, `middleware/validate.js`, empty router files | `main.jsx`, `App.jsx`, `api/client.js`, `hooks/useApi.js`, placeholder pages, an empty `index.css` for the layout owner | 12, 13, 16, 17, 18, 20 |
| 1 | Auth: signup, login, logout | `models/User.js`, `auth/token.js`, `routes/auth.js`, `middleware/requireAuth.js` | `auth/AuthContext.jsx`, `pages/LoginPage.jsx`, `pages/SignupPage.jsx` | 19, 20 |
| 2 | Items: post with a photo, browse, search, filter, edit, mark returned | `models/Item.js`, `models/Photo.js`, `routes/items.js`, `routes/uploads.js` | `pages/ItemsPage.jsx`, `pages/ItemDetailPage.jsx`, `pages/NewItemPage.jsx`, `components/ItemCard.jsx`, `components/ItemForm.jsx`, `components/ItemFilters.jsx` | 14, 15, 17, 18 |
| 3 | Match suggestions | `routes/matches.js` | `components/MatchList.jsx` | 17, 18 |
| 4 | Claims: answer the question, approve, reject | `models/Claim.js`, `routes/claims.js` | `components/ClaimForm.jsx`, `components/ClaimList.jsx` | 17, 18, 19, 21 |
| 5 | Messages after a claim is approved | `models/Message.js`, `routes/messages.js` | `pages/ClaimPage.jsx`, `components/MessageList.jsx`, `components/MessageForm.jsx` | 15, 17, 18 |
| 6 | Dashboard: my posts and my claims | none (uses 2 and 4) | `pages/DashboardPage.jsx` | 14, 15, 20 |
| 7 | Admin panel | `middleware/requireAdmin.js`, `routes/admin.js` | `pages/AdminPage.jsx` | 19, 21 |
| 8 | Layout, navbar, design tokens, responsive | none | `components/Navbar.jsx`, `components/Layout.jsx`, their CSS | 3, 4, 5, 6, 13 |
| 9 | Hardening: helmet, rate limits, `SECURITY.md` | `app.js` (scaffold owner) | none | 21 |
| 10 | Tests and `PERFORMANCE.md` | `tests/<feature>.test.js` | `<Component>.test.jsx` next to the component | 22 |
| 11 | Deployment on Render | `render.yaml` (repo root), `trust proxy` in `app.js` | none (Render builds it) | not in the slides; see "Decisions made" |

### How we avoid touching the same files

- **The scaffold is done first, by one person, before anyone else starts.** It creates `server/app.js` and `client/src/App.jsx` with every router and every page route already connected to empty placeholder files. After that, each person only fills in their own files and nobody needs to open those two shared files again.
- Each page and component keeps its own CSS file next to it (for example `ItemsPage.css`, imported at the top of `ItemsPage.jsx`). `index.css` (colors, spacing, base styles) belongs to the layout owner.
- The `validate` helper lives in `middleware/validate.js`. Each person writes the zod schemas for their own routes at the top of their own routes file.
- Tests go in one file per feature.

### Who does what

| Person | Features | In one sentence |
|---|---|---|
| Alex | 0 Scaffold, 1 Auth, 7 Admin, 9 Hardening, docs | The foundation, accounts, and security |
| Selim | 2 Items, 3 Matches, 6 Dashboard | Everything about posting and finding items |
| Charbel | 8 Layout and design, 4 Claims, 5 Messages | The look of the app, and getting an item back to its owner |

Each person builds both the server side and the client side of their features, so everyone can explain a full feature to the teacher. Everyone writes the tests for their own features (10). Deployment (11) is done together once it is taught.

Selim and Charbel can swap if they prefer, as long as `OWNERS.md` is updated.

### Order of work

Some features need another one to exist first, so the order matters.

| Step | Alex | Selim | Charbel |
|---|---|---|---|
| 1 (M1) | Scaffold: both sides start with `npm run dev`, all routers and page routes connected to placeholder files | Wireframes of the item screens | Wireframes of the claim and message screens |
| 2 (M2) | `requireAuth` and `auth/token.js` first (the others need them), then signup and login routes | `Item` model, then the item routes, then the photo upload route | Layout, navbar and `index.css` first (needs no back end), then `Claim` model and claim routes once `Item` is pushed |
| 3 (M3) | Login and signup pages, `AuthContext`, then the admin panel | Item pages, then matches, then dashboard | Claim form and list, then messages |
| 4 (M4) | helmet, rate limits, `SECURITY.md`, final README | Tests for items | Tests for claims, Lighthouse audit, `PERFORMANCE.md` |

Nobody starts step 2 before the scaffold is pushed.

### Where two people's work meets

Agree on these early, in a short message, before writing the code:

- **Item detail page (Selim) shows the claim form and claim list (Charbel).** Selim imports `ClaimForm` and `ClaimList` into `ItemDetailPage.jsx`. Agree on the props, for example `<ClaimForm itemId={item._id} />`.
- **Dashboard (Selim) shows "my claims" from Charbel's `GET /api/claims`.** Agree on the shape of the JSON it returns.
- **Every private route uses Alex's `requireAuth`,** which sets `req.userId`. That name does not change.
- **Every page sits inside Charbel's `Layout`.** Pages only fill the middle; they do not draw their own navbar.

### How we work together in git

The simple way, with the commands from the course (ch1):

1. Before you start working: `git pull`
2. Work only in your own files. Commit small and often: `git add .` then `git commit -m "short message"`
3. Before you push: `git pull` again, then `git push`

Everyone works on `main`. Because nobody shares files, pulls should merge without conflicts. If git reports a conflict in a file that is not yours, stop and tell the owner.

### Planned API routes

A first sketch so the front end and back end can be built at the same time. Details may change. Everything except signup, login, the public item list and `GET /api/uploads/:id` (a photo) needs a token.

| Feature | Routes |
|---|---|
| 0 | `GET /api/health` |
| 1 | `POST /api/auth/signup`, `POST /api/auth/login` |
| 2 | `GET /api/items` (with `?type`, `?category`, `?campus`, `?search`, date filters), `GET /api/items/:id`, `POST /api/items`, `PATCH /api/items/:id`, `DELETE /api/items/:id`, `POST /api/uploads` (one photo, answers `{ url }`), `GET /api/uploads/:id` (sends the photo) |
| 3 | `GET /api/matches/:itemId` |
| 4 | `GET /api/claims`, `POST /api/claims`, `PATCH /api/claims/:id` |
| 5 | `GET /api/messages/:claimId`, `POST /api/messages/:claimId` |
| 7 | `GET /api/admin/items`, `DELETE /api/admin/items/:id` |

## Changes from the proposal

| Proposal | Now | Why |
|---|---|---|
| Next.js with API routes | React + Vite and a separate Express API | Teacher's rule |
| Supabase Auth | Our own auth on Express with bcrypt and JWT | Teacher's rule |
| Row-level security | `requireAuth` plus an owner filter in every query | Same goal, done the way ch19 and ch21 teach |
| PostgreSQL on Supabase | MongoDB Atlas + Mongoose | The database the course teaches (ch18) |
| Tailwind CSS | Plain CSS | What the course teaches (ch3-6) |
| Supabase Storage | Photos saved in our MongoDB, through our own Express route | Supabase is out, and Cloudinary is blocked in Lebanon; see "Decisions made" |
| Vercel | Render, for both the API and the website | One free account runs both parts; see "Decisions made" |

## Decisions made

- **University email:** signup only accepts addresses ending with `@net.usj.edu.lb`. Checked on the server in the signup route, and in the signup form for a friendly message.
- **Campus and faculty:** `campus` is one of three fixed values, `CST`, `CSH` or `CSM`, chosen from a dropdown. The faculty, building and room are typed by the user in the free-text `location` field. We do not keep a list of faculties: it would mean a second dropdown that depends on the first, and a long list to maintain, for little gain. Filtering and matching use `campus`; the search box also looks inside `location`.

- **Item photos (decided 2026-11-12, changed 2026-11-14):** a real upload, because the photo is a must-have in the proposal. No chapter teaches uploads, and the teacher allows a small step outside the course. We first chose Cloudinary, but it refuses accounts from Lebanon, so the photos are saved in our own MongoDB:
  - The form sends the photo to our API at `POST /api/uploads` (`server/routes/uploads.js`, Selim). Alex connected the router in `app.js` during the scaffold.
  - The route runs `requireAuth`, then `multer` (file kept in memory, images only, 2 MB at most), then saves it in the `Photo` collection and answers `201` with `{ url: '/api/uploads/<photo id>' }`.
  - `GET /api/uploads/:id` sends the picture back. It is public, because an `<img>` tag cannot send a token. The exact headers are in `CLAUDE.md`, "Photo upload".
  - The item form then sends the item with `photoUrl` set to that path. The item zod schema refuses any other kind of `photoUrl`.
  - Only one package, `multer`, already installed. No account and no extra `.env` value.
  - Atlas free gives 512 MB, room for about 250 photos at the 2 MB maximum. Plenty for the demo.
  - Why through our API and not straight from the browser: only logged-in users can upload, and the size and type limits are in our own code.
  - The photo route tells the browser to keep each photo, so it is downloaded only once. This goes in the image part of `PERFORMANCE.md` (ch22).
- **Admin role (decided 2026-11-14):** a `role` field on User, `user` by default. Nobody can make themselves admin from the website: the signup zod schema does not accept a `role`. A security staff account is made admin by hand, by changing `role` to `admin` in the Atlas Data Explorer. `requireAdmin` (written like `requireAuth`, ch19) answers 403 to anyone else.
- **Rate limits (ch21):** 300 requests per 15 minutes per IP on the whole API, and 5 failed tries per 15 minutes on `/api/auth` (login and signup). Correct logins do not count, because many students share the campus Wi-Fi and so the same IP address.
- **Item screens (Selim, 2026-11-13):** the full list is in [`docs/wireframes/items-notes.md`](wireframes/items-notes.md). In short:
  - Categories are a fixed list: Cards and IDs, Keys, Electronics, Bags, Clothing, Books and notes, Other.
  - The photo is required for a found item and optional for a lost one.
  - The verification question is only for found items.
  - Match suggestions are only for a lost item, shown to its poster: open found items with the same category and campus, dated up to 7 days before or after.
  - Anyone can see the list without logging in. Newest first, claimed items keep a "Claimed" label, returned items are hidden.
  - Item statuses are `open`, `claimed` and `returned`. Approving a claim sets `claimed`; only the poster sets `returned`.
  - Editing happens on the item page itself, so there is no `/items/:id/edit` route. `GET /api/items/mine` lists the user's own posts.
  - Posting and the dashboard need a login. Mark as returned and Delete ask for confirmation first.
- **Deployment on Render (decided 2026-11-15):** the slides stop before deployment, so we picked the host ourselves. Render runs both parts from one free account:
  - `render.yaml` at the root of the repo describes them: the API as a Node "web service" and the React app as a "static site" (Vite builds it into plain files).
  - Every push to `main` deploys again by itself.
  - Secrets never go in GitHub: Render asks for `MONGODB_URI` once and makes its own `JWT_SECRET`.
  - The free API sleeps after 15 minutes with no visits, and the first visit after that takes about a minute. Before the demo, open the website once to wake it up.
  - The database stays on Atlas. Its access list already allows every address (`0.0.0.0/0`), so Render can reach it.

## Open questions

1. **Session dates:** the brief gives session numbers (20 to 24) but no dates. Add the real dates to the milestones table once known.
2. **Messages** are plain requests (send, then reload the list), not live chat, because WebSockets are not taught. Is that enough for the demo?
3. **React Router:** the slides only show `Routes` and `Route`. We also need `BrowserRouter`, `Link`, `useParams` and `Navigate`. Worth checking with the teacher.
4. **Deployment host:** decided, Render (see "Decisions made").
5. **Nice-to-haves** (email when a match is posted, AI photo tagging, campus map, "dropped at security desk" status, stats page): none is planned. The first three need tools the course does not teach, so each needs a decision before anyone starts. They are our answer to "what would you build next" in the presentation.
