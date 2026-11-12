# CLAUDE.md — FindIt USJ

Rules for every Claude session in this repo. The whole team shares this file, so everyone's Claude works the same way.

FindIt USJ is a campus lost-and-found website: our capstone for the Web Programming course (teacher: Vasken Sarkis). We are students and we must be able to explain every line of code to the teacher.

## The 5 rules

1. **Course materials come first.** Use the same frameworks, libraries, folder structure, coding style and patterns as the teacher's slides (summarised in this file). If the proposal and the course disagree, stop, say so, and ask before choosing.
2. **Keep it simple.** No over-engineering, no extra libraries, no advanced patterns, no clever tricks the course did not teach. If there is a simple way and a "better" way, use the simple way.
3. **Write beginner-friendly code** with short comments that explain what each part does.
4. **Do not add any dependency or tool** that is not in the stack table below without asking first.
5. **Only change the files the task needs.** Never refactor or reformat unrelated files. Check `OWNERS.md` to see who owns a file before editing it.

## Start of every session

Do these before writing any code:

1. If the user has not said who they are (Alex, Selim or Charbel) and what today's task is, ask.
2. Run `git pull`.
3. Read `OWNERS.md` and `docs/PLAN.md`.
4. Only edit files this person owns in `OWNERS.md`. If the task needs a change in someone else's file, stop and tell the user what to ask the owner.
5. Show a short plan and wait for a yes before writing code.

Before every push: show `git status`, check that every changed file belongs to this person, run the tests, `git pull`, then commit and push.

Never, unless the user asks for it by name: `git push --force`, `git reset --hard`, deleting files or branches, or installing a package. When git reports a conflict or an error, explain it in simple words and give the options before fixing anything.

## The teacher's rules (given after the proposal)

- "You need to use Express for the APIs and not Next.js with API routes."
- "You need to implement auth on Express, you can't use Supabase Auth."

So: no Next.js, no Supabase Auth. The proposal (`docs/proposal.pdf`) is out of date on the tech stack. This file wins.

## Stack

| Part | We use | Taught in |
|---|---|---|
| Front end | React + Vite, plain JavaScript (`.jsx`), npm | ch12–15 |
| Page routing | `react-router-dom` | ch22 (p8) |
| Styling | Plain CSS files | ch3–6 |
| API | Express 5 on Node 20+, ES modules (`import`) | ch16–17 |
| Database | MongoDB Atlas + Mongoose | ch18 |
| Auth | `bcrypt` + `jsonwebtoken`, written by us on Express | ch19 |
| Config | `dotenv`, `cors` | ch17, ch18, ch20 |
| Validation | `zod` | ch21 |
| Security | `helmet`, `express-rate-limit` | ch21 |
| Tests | `vitest`, `supertest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` | ch22 |

**Not allowed without asking:** TypeScript, Next.js, Supabase Auth, Tailwind, Bootstrap, Sass, axios, Redux, React Query, any form library, nodemon, WebSockets, and anything else not in the table.

**Not decided yet (ask before choosing):** where item photos are stored, where we deploy, and the nice-to-haves from the proposal (email, AI photo tagging, map). See `docs/PLAN.md`.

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
│   ├── routes/             # one express.Router per resource
│   ├── middleware/         # requireAuth, requireAdmin, validate
│   └── tests/
└── docs/                   # proposal.pdf, PLAN.md, course-materials/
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

### JavaScript (ch7–12)
- `const` by default, `let` only when the value changes. Never `var`.
- Semicolons always. Single quotes in JS, double quotes in JSX and HTML attributes. 2 spaces.
- Always `===` and `!==`. Template literals for text with values in it.
- Named work uses `function` declarations. Arrow functions for short inline callbacks.
- `async` / `await` with `try` / `catch`, not long `.then()` chains. Never leave a `catch` empty.
- `map`, `filter`, `reduce` instead of `for` loops. Never change an array in place: make a new one.
- Imports of our own files start with `./` or `../` and keep the file extension.
- Constants at the top in capitals (`API_URL`). One job per file.

### React (ch13–15, ch20)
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
- `AuthContext` keeps the token in both `localStorage` and state, and gives `{ token, login, logout }` through `useAuth()`.

### Express (ch16–17, ch19)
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

### HTML and CSS (ch1–6)
- Plain CSS. Colors, spacing and radius are variables on `:root` in `index.css`; no raw hex codes anywhere else.
- Class names in kebab-case, `--modifier` for variants. Prefer classes over ids. No `!important`.
- Mobile-first: base styles for phones, then `@media (min-width: ...)` for bigger screens. Never `max-width` queries.
- Grid for the page skeleton, Flexbox inside each region, `gap` instead of margins.
- Semantic tags (`header`, `nav`, `main`, `footer`). Every `img` has `alt`. Every input has a `<label>`.

## Team workflow

- Look at `OWNERS.md` and `docs/PLAN.md` before starting. Work only in the files of your feature.
- `server/app.js` and `client/src/App.jsx` belong to the scaffold owner, and `client/src/index.css` to the layout owner. Ask them instead of editing these.
- Small commits, often. Never commit `.env` files or `node_modules/`.
- If a task needs something this file does not cover, ask the user instead of guessing.
