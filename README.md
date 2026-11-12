# FindIt USJ — Campus Lost & Found

A website where USJ students and staff post items they lost or found on campus. The app suggests possible matches between "lost" and "found" posts, and a claim step makes sure an item goes back to its real owner.

Capstone project for the Web Programming course.

**Team:** Alex Semaan, Selim El Fata, Charbel Fannoun

> **Status:** setup only. The `client/` and `server/` code is not written yet, so the run steps below start working once the scaffold is added (feature 0 in `docs/PLAN.md`).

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
| Tests | Vitest, supertest, React Testing Library |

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
| `MONGODB_URI` | Your MongoDB Atlas connection string |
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

## Folders

```
client/     React app (Vite)
server/     Express API
docs/       proposal and project plan
```

## More

- `docs/PLAN.md`: the features, who can work on what, and the open questions
- `OWNERS.md`: who owns which files
- `CLAUDE.md`: the coding rules the team (and Claude) follow
