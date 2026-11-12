# Project plan — FindIt USJ

The project cut into small features that 3–4 people can build at the same time without editing the same files. Each feature lists the course chapter that teaches it.

Rules and coding style are in `CLAUDE.md`. The exact files each person owns are in `OWNERS.md`.

## What the teacher requires (ch17, capstone slide)

1. React front end with several components and client-side routing
2. RESTful Express API
3. A database
4. Auth: signup, login, at least one protected route
5. Something beyond CRUD (ours: match suggestions and the claim check)
6. Responsive on phone and desktop
7. Front end and API both deployed with public URLs
8. At least one automated test on each side
9. A README with setup, features, stack and architecture

Grading: functionality 30, code quality and organization 20, design and UX 15, security and testing 15, documentation 10, presentation 10.

## Milestones

| Milestone | What must be done | Features |
|---|---|---|
| M1 | Scaffold runs with `npm run dev` on both sides, wireframes, schema, README, `.env.example` | 0 |
| M2 | Back end works: auth and CRUD, testable with curl | server side of 1, 2, 4 |
| M3 | Front end connected to the real API, main flow works end to end | client side of 1–8 |
| M4 | Both sides deployed | 9, 10, 11 |
| Final | Polished, 5–8 minute live demo and questions | — |

Still to draw for M1: a simple wireframe of every main screen, with arrows showing how the user moves between them.

## Data model

Four MongoDB collections. Every one also gets `createdAt` and `updatedAt` from `{ timestamps: true }`.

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
| photoUrl | String | see open question 1 |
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

## Features

Each feature owns its files. Nobody edits another feature's files.

| # | Feature | Server files (`server/`) | Client files (`client/src/`) | Chapters |
|---|---|---|---|---|
| 0 | Scaffold | `server.js`, `app.js`, `config.js`, `middleware/validate.js`, empty router files | `main.jsx`, `App.jsx`, `api/client.js`, `hooks/useApi.js`, placeholder pages, an empty `index.css` for the layout owner | 12, 13, 16, 17, 18, 20 |
| 1 | Auth: signup, login, logout | `models/User.js`, `auth/token.js`, `routes/auth.js`, `middleware/requireAuth.js` | `auth/AuthContext.jsx`, `pages/LoginPage.jsx`, `pages/SignupPage.jsx` | 19, 20 |
| 2 | Items: post, browse, search, filter, edit, mark returned | `models/Item.js`, `routes/items.js` | `pages/ItemsPage.jsx`, `pages/ItemDetailPage.jsx`, `pages/NewItemPage.jsx`, `components/ItemCard.jsx`, `components/ItemForm.jsx`, `components/ItemFilters.jsx` | 14, 15, 17, 18 |
| 3 | Match suggestions | `routes/matches.js` | `components/MatchList.jsx` | 17, 18 |
| 4 | Claims: answer the question, approve, reject | `models/Claim.js`, `routes/claims.js` | `components/ClaimForm.jsx`, `components/ClaimList.jsx` | 17, 18, 19, 21 |
| 5 | Messages after a claim is approved | `models/Message.js`, `routes/messages.js` | `pages/ClaimPage.jsx`, `components/MessageList.jsx`, `components/MessageForm.jsx` | 15, 17, 18 |
| 6 | Dashboard: my posts and my claims | none (uses 2 and 4) | `pages/DashboardPage.jsx` | 14, 15, 20 |
| 7 | Admin panel | `middleware/requireAdmin.js`, `routes/admin.js` | `pages/AdminPage.jsx` | 19, 21 |
| 8 | Layout, navbar, design tokens, responsive | none | `components/Navbar.jsx`, `components/Layout.jsx`, their CSS | 3, 4, 5, 6, 13 |
| 9 | Hardening: helmet, rate limits, `SECURITY.md` | `app.js` (scaffold owner) | none | 21 |
| 10 | Tests and `PERFORMANCE.md` | `tests/<feature>.test.js` | `<Component>.test.jsx` next to the component | 22 |
| 11 | Deployment | not decided | not decided | not taught yet |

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
| 2 (M2) | `requireAuth` and `auth/token.js` first (the others need them), then signup and login routes | `Item` model, then the item routes | Layout, navbar and `index.css` first (needs no back end), then `Claim` model and claim routes once `Item` is pushed |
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

A first sketch so the front end and back end can be built at the same time. Details may change. Everything except signup and login needs a token.

| Feature | Routes |
|---|---|
| 0 | `GET /api/health` |
| 1 | `POST /api/auth/signup`, `POST /api/auth/login` |
| 2 | `GET /api/items` (with `?type`, `?category`, `?campus`, `?search`, date filters), `GET /api/items/:id`, `POST /api/items`, `PATCH /api/items/:id`, `DELETE /api/items/:id` |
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
| Tailwind CSS | Plain CSS | What the course teaches (ch3–6) |
| Supabase Storage | Not decided | See open question 1 |
| Vercel | Not decided | Deployment is not taught yet |

## Decisions made

- **University email:** signup only accepts addresses ending with `@net.usj.edu.lb`. Checked on the server in the signup route, and in the signup form for a friendly message.
- **Campus and faculty:** `campus` is one of three fixed values, `CST`, `CSH` or `CSM`, chosen from a dropdown. The faculty, building and room are typed by the user in the free-text `location` field. We do not keep a list of faculties: it would mean a second dropdown that depends on the first, and a long list to maintain, for little gain. Filtering and matching use `campus`; the search box also looks inside `location`.

## Open questions

1. **Where do item photos go?** The teacher only said no to Supabase Auth, and no chapter teaches file uploads. Until this is decided, `photoUrl` is a plain text field and no upload library is installed.
2. **Admin role:** not taught as such. The plan is a `role` field on User and a small `requireAdmin` middleware written like `requireAuth`, answering 403. How does someone become admin: set by hand in the database?
3. **Messages** are plain requests (send, then reload the list), not live chat, because WebSockets are not taught. Is that enough for the demo?
4. **React Router:** the slides only show `Routes` and `Route`. We also need `BrowserRouter`, `Link`, `useParams` and `Navigate`. Worth checking with the teacher.
5. **Deployment host** for the front end and the API: wait for the deployment session.
6. **Nice-to-haves** (email when a match is posted, AI photo tagging, campus map, "dropped at security desk" status, stats page): none is planned. The first three need tools the course does not teach, so each needs a decision before anyone starts.
