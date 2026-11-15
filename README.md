# FindIt USJ: Campus Lost & Found

A website where USJ students and staff post items they lost or found on campus. The app suggests possible matches between "lost" and "found" posts, and a claim step makes sure an item goes back to its real owner.

Capstone project for the Web Programming course.

**Team:** Alex Semaan, Selim El Fata, Charbel Fannoun

> **Status:** every feature works end to end and the app is live (Milestone 4).

## Live app

| Part | Address |
|---|---|
| Website (front end) | https://findit-usj.onrender.com |
| API (back end) | https://findit-usj-api.onrender.com/api/health |

Both run on Render's free plan. The API sleeps after 15 minutes with no visits, so the first page can take up to a minute to load; after that it is fast.

## Features

Must-haves:

- Sign up and log in with a university email
- Post a lost or found item: title, category, photo, campus location, date
- Browse and search items, with filters by category, campus and date
- Match suggestions: a lost post shows found items with the same category, place and date range
- Claims: the owner answers a question set by the finder, and the finder approves or rejects
- Messages between finder and owner once a claim is approved
- Mark an item as returned; a dashboard with my posts and my claims
- Admin panel for security staff to manage posts and remove spam

## Stack

| Part | Tool |
|---|---|
| Front end | React + Vite (JavaScript), React Router, plain CSS |
| API | Node.js + Express |
| Database | MongoDB Atlas + Mongoose |
| Auth | bcrypt + JSON Web Tokens, written on Express |
| Validation and security | zod, helmet, express-rate-limit |
| Photo upload | multer, photos stored in MongoDB |
| Tests | Vitest, supertest, React Testing Library |
| Hosting | Render (API and website), MongoDB Atlas (database) |

## Architecture

The project is two separate programs that talk over HTTP.

```
Browser
   |
React app (client/)   pages, components, forms
   |   JSON requests, with the login token in the Authorization header
Express API (server/)   routes, validation, auth checks
   |
MongoDB Atlas   users, items, claims, messages, photos
```

- **React app.** Shows the pages and sends every request through one function, `apiFetch`. It never talks to the database directly.
- **Express API.** The only part that reads and writes data. Each resource (auth, items, claims, messages, admin) has its own router. Every request is validated with zod before it reaches the database.
- **Auth.** At login the API checks the password against its bcrypt hash and returns a JSON Web Token valid for one hour. The React app sends that token with each request, and the `requireAuth` middleware rejects requests without a valid one.
- **Data.** Four MongoDB collections: User, Item, Claim, Message (plus Photo for the item pictures). Users can only change their own posts and claims.
- **Photos.** The API receives the photo, checks its type and size, and saves it in its own `Photo` collection. The item keeps only the photo's path (`/api/uploads/<id>`), so the item list stays light, and the browser caches each photo after the first download.
- **Security.** helmet headers, rate limits on login and signup, zod on every request body, and an owner check in every query. [`SECURITY.md`](SECURITY.md) shows each attack we tried and the answer the API gave.

## Requirements

- Node.js 20 or later (check with `node -v`)
- A free MongoDB Atlas database

## Install and run

The project is two programs in one repo: the API in `server/` and the React app in `client/`. Each has its own `package.json`, so you install and run them separately, in two terminals.

### 1. Get the code

```
git clone <repo-url>
cd web_final_project
```

### 2. Start the API

```
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and fill in:

| Name | What it is |
|---|---|
| `PORT` | Port for the API (3000) |
| `MONGODB_URI` | Your MongoDB Atlas connection string. If Node answers `querySrv ECONNREFUSED`, use the long `mongodb://` form (Atlas > Connect > Drivers > "Legacy URI String") |
| `JWT_SECRET` | A long random text. Make one with `node -p "crypto.randomBytes(32).toString('hex')"` |
| `CLIENT_ORIGIN` | Address of the React app (`http://localhost:5173`, no slash at the end) |

```
npm run dev
```

The API runs on http://localhost:3000.

### 3. Start the React app

In a second terminal:

```
cd client
npm install
```

Copy `client/.env.example` to `client/.env.development`. It holds one value, `VITE_API_URL=http://localhost:3000`.

```
npm run dev
```

Open http://localhost:5173.

### 4. Run the tests

```
cd server
npm test

cd ../client
npm test
```

## Deployment

[`render.yaml`](render.yaml) tells Render how to run both parts, and every push to `main` deploys again by itself.

- **API:** a Node web service in `server/`, started with `npm start`. Render checks `/api/health` to know it is running.
- **Website:** a static site. Render runs `npm run build` in `client/` and serves the `dist/` folder. Every address sends back `index.html`, so React Router can show the right page.
- **Settings:** `MONGODB_URI` is typed once in Render's dashboard and is never in GitHub. Render makes its own `JWT_SECRET`. `CLIENT_ORIGIN` and `VITE_API_URL` hold the two live addresses.

## Folders

```
client/      React app (Vite)
server/      Express API
docs/        proposal and project plan
render.yaml  how Render runs both parts online
```

## More

- `docs/Capstone_Final_Project.pdf`: the teacher's official brief
- `docs/proposal.pdf`: our approved proposal
- `docs/PLAN.md`: the features, who works on what, and the open questions
- `SECURITY.md`: our ch21 security report (seven attacks, before and after)
- `OWNERS.md`: who owns which files
- `CLAUDE.md`: the coding rules the team (and Claude) follow
