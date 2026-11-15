# Owners

Who is responsible for which part. Check this before editing a file that is not yours, and ask the owner instead of changing it. The feature numbers match `docs/PLAN.md`.

Server paths are inside `server/`, client paths are inside `client/src/`.

| Area | Owner | Files |
|---|---|---|
| 0 Scaffold | Alex | `server/server.js`, `server/app.js`, `server/config.js`, `server/middleware/validate.js`, `client/src/main.jsx`, `client/src/App.jsx`, `client/src/api/client.js`, `client/src/hooks/useApi.js`, `client/src/pages/NotFoundPage.jsx`, `client/src/setupTests.js`, both `package.json` files, `vite.config.js`, `server/vitest.config.js` |
| 1 Auth | Alex | `models/User.js`, `auth/token.js`, `routes/auth.js`, `middleware/requireAuth.js`, `auth/AuthContext.jsx`, `pages/LoginPage.jsx`, `pages/SignupPage.jsx` |
| 7 Admin panel | Alex | `middleware/requireAdmin.js`, `routes/admin.js`, `pages/AdminPage.jsx` |
| 9 Hardening | Alex | helmet and rate limits in `server/app.js`, `SECURITY.md` |
| 2 Items | Selim | `models/Item.js`, `models/Photo.js`, `routes/items.js`, `routes/uploads.js` (photo upload), `pages/ItemsPage.jsx`, `pages/ItemDetailPage.jsx`, `pages/NewItemPage.jsx`, `components/ItemCard.jsx`, `components/ItemForm.jsx`, `components/ItemFilters.jsx`, `components/ItemLabels.jsx`, `components/itemOptions.js` |
| 3 Match suggestions | Selim | `routes/matches.js`, `components/MatchList.jsx` |
| 6 Dashboard | Selim | `pages/DashboardPage.jsx`, `components/DashboardClaims.jsx` |
| 8 Layout and design | Charbel | `client/src/index.css`, `components/Navbar.jsx`, `components/Layout.jsx` |
| 4 Claims | Charbel | `models/Claim.js`, `routes/claims.js`, `components/ClaimForm.jsx`, `components/ClaimList.jsx` |
| 5 Messages | Charbel | `models/Message.js`, `routes/messages.js`, `pages/ClaimPage.jsx`, `components/MessageList.jsx`, `components/MessageForm.jsx` |
| Performance report | Charbel | `PERFORMANCE.md` |
| Wireframes | Selim and Charbel | `docs/wireframes/` |
| 10 Tests | Each person, for their own features | `server/tests/<feature>.test.js`, `<Component>.test.jsx` next to the component |
| Docs | Alex | `README.md`, `CLAUDE.md` (except "Team news", where everyone adds entries), `docs/PLAN.md`, `.gitignore`, the `.env.example` files |
| 11 Deployment | Alex (set up), all three check it | `render.yaml`, the Render dashboard |

Each page or component also owns the CSS file next to it (for example `ItemsPage.css` belongs to Selim).
