# Security report: FindIt USJ

This is our report for the ch21 lab (Security and Best Practices). It goes through the "seven holes worth checking" from the lab checklist. Each one is written the way the lab asks: **attack, before, fix, after**.

How we tested:

- We added the protections while writing each route, so there was never a version of the app without them. "Before" explains what the same request would do **without** the fix.
- "After" is the **real answer** we got when we ran the attack on 2026-11-14, on our own API (`localhost:3000`) connected to our Atlas database.
- We used two test accounts, "Alice" and "Bob", both deleted afterwards. Bob is the attacker.
- Every attack was sent with `curl`, not through the website. As the slides say, the attacker does not need our React form.

## Summary

| Hole | Attack we tried | Result |
|---|---|---|
| 1. IDOR | Bob deletes and edits Alice's item by its id | Refused: 404 |
| 2. Mass assignment | Signup with `"role": "admin"`, post with `"userId"` and `"status"` | Fields ignored |
| 3. Injection | `?title[$ne]=x`, `?search=.*`, login with `{"$ne": null}` | No effect, or 400 |
| 4. XSS | Item title `<img src=x onerror=alert(1)>` | Shown as text, no script runs |
| 5. Brute force | 7 wrong passwords in a row | 6th try: 429 |
| 6. Headers | `curl -I` on the API | Safe headers present, `X-Powered-By` gone |
| 7. Secrets | Search the git history | No secret ever committed |
| Claims and messages | The same attacks on Charbel's routes, added later | All refused, see the last section |

---

## 1. IDOR (Insecure Direct Object Reference)

**Attack.** Alice posts an item. Bob, logged in with his own account, copies the item's id from the address bar and sends:

```
curl -X DELETE localhost:3000/api/items/<alice item id> -H "Authorization: Bearer <bob token>"
curl -X PATCH  localhost:3000/api/items/<alice item id> -H "Authorization: Bearer <bob token>" \
     -H "Content-Type: application/json" -d '{"title":"hacked","status":"returned"}'
curl -X DELETE localhost:3000/api/admin/items/<alice item id> -H "Authorization: Bearer <bob token>"
```

**Before.** A route written as `Item.findByIdAndDelete(req.params.id)` only checks that the id exists, not who owns it. Any logged-in user could delete or edit anyone's post just by changing the id.

**Fix.**

- **The owner check is inside the query** (ch19, ch21 "valid isn't the same as allowed"). The item routes (`server/routes/items.js`) search with the owner in the filter: `Item.findOne({ _id: id, userId: req.userId })`. `req.userId` comes from the login token, set by `requireAuth`.
- **Someone else's item answers 404, not 403,** so an attacker cannot even tell that the item exists.
- **The admin routes** (`server/routes/admin.js`) check the role with `requireAdmin`. It reads the user's role from the database on every request, not from the token, so removing someone's admin role works straight away.

**After.**

```
DELETE /api/items/<alice item> as Bob        -> 404 {"error":"This item does not exist or was removed"}
PATCH  /api/items/<alice item> as Bob        -> 404 {"error":"This item does not exist or was removed"}
DELETE /api/admin/items/<alice item> as Bob  -> 403 {"error":"Only campus security staff can do this"}
Alice's item afterwards                      -> "Alice red umbrella", status open (unchanged)
Same PATCH sent by Alice herself             -> 200
```

## 2. Mass assignment

**Attack.** Bob tries to make himself admin at signup, and to post an item in Alice's name that is already marked as returned:

```
curl -X POST localhost:3000/api/auth/signup -H "Content-Type: application/json" \
     -d '{"name":"Bob Test","email":"bob.sectest@net.usj.edu.lb","password":"...","role":"admin"}'

curl -X POST localhost:3000/api/items -H "Authorization: Bearer <bob token>" -H "Content-Type: application/json" \
     -d '{"type":"lost","title":"Bob test item", ..., "userId":"<alice id>","status":"returned"}'
```

**Before.** `User.create(req.body)` or `Item.create(req.body)` saves every field the client sends. Bob would become an admin, and could post or change items in someone else's name.

**Fix.**

- **Every body goes through a zod schema** with the `validate` middleware (`server/middleware/validate.js`, ch21 "describe the shape once"). It replaces `req.body` with `result.data`, which only holds the fields the schema lists.
- **`role` is not in the signup schema,** and `userId` and `status` are not in the item schema, so they are dropped.
- **The owner is always set from the token:** `Item.create({ ...req.body, userId: req.userId })`.
- **The only way to become admin** is by hand, in the Atlas Data Explorer (see `docs/PLAN.md`, "Admin role").

**After.**

```
signup with "role":"admin" -> 201, the new account has "role":"user"
item with "userId":"<alice id>","status":"returned" -> 201, the item belongs to Bob (from the token), status open
```

## 3. Injection (NoSQL)

**Attack.** MongoDB queries can be rewritten with operators like `$ne` ("not equal"), as the ch21 slide shows. Bob tries:

```
curl -g "localhost:3000/api/items?title[\$ne]=x"
curl -g "localhost:3000/api/items?search[\$ne]=x&category[\$ne]=x"
curl -g "localhost:3000/api/items?search=.*"
curl -X POST localhost:3000/api/auth/login -H "Content-Type: application/json" \
     -d '{"email":{"$ne":null},"password":{"$ne":null}}'
```

**Before.**

- A login written as `User.findOne({ email: req.body.email })` with `{"$ne": null}` as the email finds the first user in the database. Bob would log in as someone else.
- A search box value put straight into a regular expression lets `.*` match everything, and a carefully built pattern can make the database work very hard.

**Fix.**

- **zod checks the types.** The login schema expects `email` to be a string, so an object is refused with 400 before the database is asked.
- **Query filters only use allowed values.** The item list only uses `type`, `category` and `campus` when the value is one of the fixed lists (`ITEM_TYPES.includes(type)` and so on), and `search` only when it is a string.
- **Express 5 reads `?a[b]=c` as plain text.** Its default query parser is "simple", so `title[$ne]` stays a plain name and never becomes an object.
- **The search text is escaped** with `escapeRegex()` in `routes/items.js`, so `.` and `*` are searched as normal letters.

**After.**

```
?title[$ne]=x                -> 200, same list as no filter (unknown filter ignored)
?search[$ne]=x&category[$ne]=x -> 200, same list as no filter
?search=.*                   -> 200, 0 items (".*" is searched as text, not as "everything")
login with {"$ne": null}     -> 400 {"error":"Email is required"}
```

## 4. XSS (cross-site scripting)

**Attack.** Bob posts an item whose title is HTML with a script in it, so it would run in the browser of anyone who opens the list:

```
curl -X POST localhost:3000/api/items -H "Authorization: Bearer <bob token>" -H "Content-Type: application/json" \
     -d '{"type":"lost","title":"<img src=x onerror=alert(1)>", ...}'
```

**Before.** Code like `list.innerHTML += '<li>' + item.title + '</li>'` turns the title into a real `<img>` tag. Its `onerror` runs, and a real attacker would read the login token from `localStorage` instead of showing an alert.

**Fix.**

- **React writes text as text** (ch21 "untrusted text goes in as text, never as HTML"). `{item.title}` in JSX is escaped automatically.
- **Our client code never builds HTML.** It has no `dangerouslySetInnerHTML`, `innerHTML` or `eval` anywhere: we searched `client/src` and found 0 results.
- **Photos cannot carry code.** Uploads only accept JPG, PNG and WebP. SVG is refused, because an SVG file can contain a script.

**After.** We opened the items list and the item's page in Chrome and checked the page from the console:

```
title shown on the page as the text "<img src=x onerror=alert(1)>"
<img onerror> elements on the page: 0
alert() calls: 0
upload of an SVG with a <script> inside -> 400 {"error":"Choose a JPG, PNG or WebP image"}
```

## 5. Brute force

**Attack.** Bob tries to guess Alice's password, one try after another:

```
for i in 1 2 3 4 5 6 7; do
  curl -X POST localhost:3000/api/auth/login -H "Content-Type: application/json" \
       -d '{"email":"alice.sectest@net.usj.edu.lb","password":"guess-'$i'"}'
done
```

**Before.** Nothing stops a script from trying thousands of passwords per minute.

**Fix.**

- **A strict limit on login and signup** (`server/app.js`, ch21 "five tries, then wait"). `express-rate-limit` allows 5 failed tries per 15 minutes from one IP address on `/api/auth`.
- **Correct logins do not count** (`skipSuccessfulRequests`). Many students share the campus Wi-Fi and so the same IP address.
- **A looser limit on the whole API:** 300 requests per 15 minutes.
- **Request bodies are capped** at 10kb with `express.json({ limit: '10kb' })`.
- **Passwords are hashed with bcrypt** (cost 12), so even a stolen database does not give the passwords away.

**After.**

```
tries 1 to 5          -> 401 {"error":"Invalid email or password"}
try 6 and 7           -> 429 {"error":"Too many attempts. Try again in 15 minutes."}
the correct password  -> 429 as well, until the 15 minutes are over
header on the refusal -> Retry-After: 899 (seconds)
in the database       -> passwordHash starts with "$2b$12$", 60 characters, no plain password field
a body over 10kb      -> 413 {"error":"The request is too large"}
```

## 6. Headers

**Attack.** Look at what the server tells the world about itself:

```
curl -I localhost:3000/api/health
```

**Before.** Express sends `X-Powered-By: Express`, which tells an attacker what to look for, and none of the browser protections below.

**Fix.** `app.use(helmet())` as the first middleware in `server/app.js` (ch21 "one line, five protections"). CORS only allows our React app's address (`CLIENT_ORIGIN`).

**After.**

```
Content-Security-Policy: default-src 'self'; ... object-src 'none'; script-src 'self'; ...
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Referrer-Policy: no-referrer
Cross-Origin-Resource-Policy: same-origin
X-Powered-By: (not sent)
```

The photo route `GET /api/uploads/:id` changes only one of these: it sends `Cross-Origin-Resource-Policy: cross-origin`, so the React app (a different address) is allowed to show the image.

## 7. Secrets

**Attack.** Anyone who can read the GitHub repository looks for keys in every old commit:

```
git log -p --all | grep SECRET
```

**Before.** A committed `.env` file would give away the database password and the token secret. With the token secret, anyone can make a valid login token for any account, admin included. As the slides warn, deleting the file later does not remove it from the history.

**Fix** (ch21 "keys stay off GitHub"):

- **`.env` and `.env.*` were in `.gitignore` before the first commit.** Only `.env.example` is committed, with names and no values.
- **`server/config.js` stops the server at startup** when a value is missing, with a clear message.
- **The `JWT_SECRET` is 64 random hexadecimal characters,** not a word like `secret123`.
- **The values are shared privately** between the three of us, never in git.
- **The tests use fake values** (`test-secret-only-for-tests` in `server/vitest.config.js`). They never touch the real database.

**After.**

```
.env files ever committed:                0
Atlas user, password or host in history:  0
JWT_SECRET lines in history: only the variable name, the empty line in .env.example,
                             and the fake test value "test-secret-only-for-tests"
```

---

## Claims and messages: the same attacks again

The claim and message routes (`server/routes/claims.js` and `messages.js`, Charbel) were pushed after the first test run, so we ran the attacks again on them on 2026-11-14.

**Setup.** Three test accounts, deleted afterwards:

- **Finn** posts a found student card with a photo and a question.
- **Alice** is the real owner and claims it.
- **Bob** is the attacker: he is not part of Alice's claim.

**Before.** Without the checks, anyone who knows a claim's id could:

- read Alice's answer to the question, which is the proof that the card is hers;
- approve or reject the claim, or approve their own claim;
- read and send messages in a conversation that is not theirs.

**Fix.** The same rules as the item routes:

- **`router.use(requireAuth)`** on both routers, so every claim and message route needs a login.
- **The owner check is in the query.** Only the finder can list or decide the claims on an item: `Item.findOne({ _id, userId: req.userId })`.
- **Only the two people of a claim can open it.** A claim and its messages can only be read by its claimant or the item's finder. Anyone else gets 404.
- **zod on every body.** The claimant and the sender come from `req.userId`, so a `claimantId` or `status` sent in the body is dropped.
- **Rules that stop abuse:**
  - The finder cannot claim their own item.
  - A person can claim an item only once.
  - A decision cannot be changed.
  - Only one claim can be approved.
  - Messages are only allowed once the claim is approved.

**After.**

```
MASS ASSIGNMENT
Bob POST /api/claims with "status":"approved","claimantId":<alice> -> 201, claimant is Bob (from token), status pending
Finn claims his own item                     -> 403 {"error":"You cannot claim an item you posted"}
Bob claims the same item a second time       -> 409 {"error":"You already claimed this item"}

IDOR
Bob GET   /api/claims/<alice claim>          -> 404 {"error":"This claim does not exist"}
Bob GET   /api/claims?itemId=<finn item>     -> 404 {"error":"This item does not exist or was removed"}
Bob PATCH /api/claims/<alice claim>          -> 404 {"error":"This claim does not exist"}
Alice PATCH her own claim to "approved"      -> 404 {"error":"This claim does not exist"}
Bob GET   /api/messages/<alice claim>        -> 404 {"error":"This claim does not exist"}
Bob POST  /api/messages/<alice claim>        -> 404 {"error":"This claim does not exist"}
Alice sends a message before approval        -> 403 {"error":"You can send messages once the finder approves the claim"}

THE REAL FLOW STILL WORKS
Finn lists the claims on his item            -> 200, 2 claims (Bob, Alice)
Finn approves Alice                          -> 200, the item becomes "claimed"
Finn tries to change his decision            -> 400 {"error":"This claim was already approved or rejected"}
Bob claims the item after that               -> 400 {"error":"This item is no longer open for claims"}
Alice and Finn send messages                 -> 201 each; Bob still gets 404 on them

INJECTION
Bob GET /api/claims?itemId[$ne]=x            -> 200, only Bob's own claims
Bob POST /api/claims {"itemId":{"$ne":null}} -> 400 {"error":"Choose an item to claim"}
Bob GET /api/messages/{"$ne":null}           -> 400 {"error":"Invalid id"}

NO TOKEN
GET /api/claims, GET /api/messages/<claim>   -> 401 {"error":"Please log in first"}
```

**XSS.** Alice's message was `<img src=x onerror=alert(1)> Thanks, can we meet at ESIB?`. We opened the claim page in Chrome as Alice:

- The message showed as plain text.
- The page had no `<img onerror>` element.
- `alert()` was never called.

## Other protections

- **CSRF.** The login token is sent in the `Authorization: Bearer` header, not in a cookie. Another website cannot add that header to a request, so forged requests from other sites do not work (ch21).
- **Expired or fake tokens.** Tokens last 1 hour. A changed or expired token answers 401, and the React app then logs the person out by itself.
- **No private data in public answers.** A public item page only shows the poster's name, never their email or password hash. The poster's email is only shown in the admin panel.
- **Photo uploads.** Only logged-in users can upload, 1 file at a time, 2 MB at most.

## Known limits and what is left

- **The login token is kept in `localStorage`.** As the ch21 slide says, XSS could read it there. That is why section 4 matters: React's escaping and the image-only uploads are what protect it.
- **Online, on Render (checked 2026-11-15):**
  - Both addresses use HTTPS, and `http://` answers 301 to the `https://` address. Both send `Strict-Transport-Security`.
  - The website also sends `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` and a `Referrer-Policy` (set in `render.yaml`, since helmet only covers the API).
  - CORS answers `Access-Control-Allow-Origin: https://findit-usj.onrender.com` only, whatever site asks.
  - `app.set('trust proxy', 1)` is on when `NODE_ENV` is `production`, so the rate limits read the visitor's IP from Render's proxy header.
  - The live `JWT_SECRET` was made by Render (`generateValue`). Nobody on the team has seen it, and tokens from a laptop do not work online.
  - `MONGODB_URI` was typed in Render's dashboard; it is not in GitHub.
  - The whole flow (signup, photo, post, claim, approve, messages, admin delete) was run against the live API, then the test accounts were deleted.
- **The rate limit counts per IP address.** On the shared campus Wi-Fi, 5 wrong passwords from one student would also block the others on that Wi-Fi for 15 minutes. We accept this for a student project. The counter is also kept in memory, so it starts again at 0 when the server restarts.
- **One database user.** The Atlas user our server uses has full rights on the project. A user limited to the `findit` database would be safer, and we will look at it before the final submission.
