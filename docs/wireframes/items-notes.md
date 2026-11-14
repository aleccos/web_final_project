# Item screens: notes for the team

Written by Selim with the item wireframes (feature 2 Items, 3 Matches, 6 Dashboard). This page lists what the wireframes decide and what I need from Charbel and Alex. Please read your part and answer me before step 2.

## Update, 14 November: items, matches and dashboard are built

The server routes, the four pages and the tests are pushed. What this means for you:

- **Charbel:**
  - `client/src/pages/ItemDetailPage.jsx` has a marked spot (a comment starting with "Feature 4 Claims") for `<ClaimForm item={item} />` and `<ClaimList itemId={item._id} />`. Tell me when your components are pushed and I will add the two imports, or tell me if your props are different.
  - The dashboard's "My claims" tab (`client/src/components/DashboardClaims.jsx`) already calls `GET /api/claims` and expects the shape below. Until your route exists it shows "Your claims could not be loaded".
  - Your claim routes can import the model with `import { Item } from '../models/Item.js';`.
  - The light label colors are no longer needed: the labels are outlined for now. If you add the tokens later, I will switch to them.
- **Alex:** three small files of feature 2 and 6 are not in `OWNERS.md` yet. Could you add them to my rows: `components/itemOptions.js` (categories, campuses, date helpers), `components/ItemLabels.jsx` (the LOST, FOUND and status labels) and `components/DashboardClaims.jsx` (the "My claims" tab).
- **Everyone:** the client tests need Node 22.22 or newer (jsdom 31 requires it). With an older Node, `npm test` in `client/` fails to start. The `engines` field in `client/package.json` still says `>=20`.

## The wireframes

| File | Screen |
|---|---|
| [items-0-flow.svg](items-0-flow.svg) | How a user moves between the item screens, told as two short stories |
| [items-1-list.svg](items-1-list.svg) | Items list, route `/` |
| [items-2-item-detail.svg](items-2-item-detail.svg) | One item, route `/items/:id` |
| [items-3-new-item.svg](items-3-new-item.svg) | Post an item, route `/items/new` |
| [items-4-dashboard.svg](items-4-dashboard.svg) | My dashboard, route `/dashboard` |

Each screen shows a phone and a laptop side by side, with numbered notes on the right and the loading, empty and error states at the bottom.

## For Charbel

1. **Claim form and claim list on the item page.** `ItemDetailPage.jsx` imports your components. I propose these props:

   ```jsx
   <ClaimForm item={item} />        {/* the whole item, because the form shows item.verifyQuestion */}
   <ClaimList itemId={item._id} />
   ```

   Who sees what under the item:

   | Who is looking | On a lost item | On a found item |
   |---|---|---|
   | Not logged in | Details only | A link "Log in to claim this item" |
   | Logged in, not the poster | Details only | `ClaimForm` |
   | The person who posted it | Edit, Mark as returned, Delete, and `MatchList` | Edit, Mark as returned, Delete, and `ClaimList` |

2. **"My claims" tab on the dashboard.** The dashboard has two tabs, "My posts" and "My claims". The second one shows the data from your `GET /api/claims`. To draw it without an extra request per claim, I need each claim to come with a few fields of its item. For example:

   ```json
   [
     {
       "_id": "6732a1...",
       "status": "approved",
       "createdAt": "2026-11-11T09:30:00.000Z",
       "item": { "_id": "6731f0...", "title": "Keys with a blue keychain", "type": "found", "campus": "CST" }
     }
   ]
   ```

   With Mongoose this is `.populate('itemId', 'title type campus')`. Tell me if you prefer another shape.

3. **Approving a claim changes the item.** Your claim-2 wireframe says the item becomes `claimed` when a claim is approved. That is fine with me: your `PATCH /api/claims/:id` can import my `Item` model and set `status: 'claimed'`. The three statuses stay `open`, `claimed` and `returned`. Only the poster sets `returned`, from the item page or the dashboard.

4. **Three light colors for the labels, in `index.css`.** My LOST, FOUND and OPEN labels use a light background behind the text. Our rule says no raw hex codes outside `index.css`, so could you add these tokens (or your own names and shades):

   ```css
   --color-primary-light: #e3ecf5;  /* behind FOUND and CLAIMED */
   --color-danger-light: #fbe9e7;   /* behind LOST */
   --color-success-light: #e8f3e9;  /* behind OPEN */
   ```

## For Alex

1. **No change needed in `App.jsx`.** Editing an item happens on the item page itself (the details are replaced by the form), so there is no `/items/:id/edit` route.
2. **One extra item route**, inside my `routes/items.js`, so no change to `app.js`: `GET /api/items/mine` returns the logged-in user's own posts, every status. It needs `requireAuth`.
3. **The decisions below could go in "Decisions made" in `docs/PLAN.md`**, which is your file. Copy them or link to this page, as you prefer.

## Decisions made in the item wireframes

- **Categories**, a fixed list: Cards and IDs, Keys, Electronics, Bags, Clothing, Books and notes, Other.
- **Photo:** required for a found item, optional for a lost one, because the owner may not have a picture.
- **Verification question:** only for found items. The form explains: "Ask something only the owner knows and the photo does not show."
- **Match suggestions** (`GET /api/matches/:itemId`): only for a lost item, shown to the person who posted it. They list open found items with the same category and the same campus, dated up to 7 days before or after the lost date.
- **Public list:** anyone can see it without logging in. Newest first. Claimed items stay with a "Claimed" label, returned items are hidden. The search box looks in the title and the place (`location`).
- **Phone layout of the filters:** lost or found is a row of buttons. Category, campus and dates open under a "More filters" button.
- **Posting and the dashboard need a login.** Anyone else is sent to `/login`.
- **Mark as returned and Delete** both ask for confirmation first. After a delete, the page goes to My dashboard.
