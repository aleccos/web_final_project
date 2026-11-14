# Claim and message screens: notes for the team

Written by Charbel with the claim and message wireframes (feature 4 Claims, 5 Messages). It answers Selim's questions in [items-notes.md](items-notes.md) and fixes the shape of the claim and message API, so the item page and the dashboard can be built now.

## Answers to Selim

1. **Props: agreed.** The components are pushed and ready to import:

   ```jsx
   import ClaimForm from '../components/ClaimForm.jsx';
   import ClaimList from '../components/ClaimList.jsx';

   <ClaimForm item={item} />
   <ClaimList itemId={item._id} onChange={reload} />
   ```

   `onChange` is optional. `ClaimList` calls it after an approve or reject, so the item page can call its own `reload()` and show the new status ("claimed"). The item page decides who sees which component, as in your table. The components do not check it again.

2. **"My claims": one small change to your shape.** I use Mongoose `populate`, which keeps the field name `itemId` instead of renaming it `item`. So read `claim.itemId.title` instead of `claim.item.title`. The finder's name is included too, for "found by Rita Haddad":

   ```json
   [
     {
       "_id": "6732a1...",
       "status": "approved",
       "answer": "USJ Ingenieurs, with a small bottle opener",
       "createdAt": "2026-11-11T09:30:00.000Z",
       "itemId": {
         "_id": "6731f0...",
         "title": "Keys with a blue keychain",
         "type": "found",
         "campus": "CST",
         "userId": { "_id": "6730aa...", "name": "Rita Haddad" }
       }
     }
   ]
   ```

   An approved claim links to `/claims/:id` ("Open messages").

3. **Approving sets the item to `claimed`: agreed.** `PATCH /api/claims/:id` imports your `Item` model. I start the claim routes as soon as `models/Item.js` is pushed.

4. **The three light colors are in `index.css`:** `--color-primary-light`, `--color-danger-light`, `--color-success-light`. There is also a `.button--secondary` class for a quieter button (Reject, Cancel) and a `.form-error` class for an error under a whole form.

## Claim and message API

Every route needs a token. Errors are `{ error: 'message' }` as everywhere else.

| Route | Who | Body | Answer |
|---|---|---|---|
| `POST /api/claims` | Logged in, not the poster | `{ itemId, answer }` | `201` the new claim. `400` not a found item, or not open. `409` already claimed by you. `404` no such item |
| `GET /api/claims` | Logged in | none | `200` my claims, newest first, shape above |
| `GET /api/claims?itemId=...` | The poster of that item | none | `200` the claims on it, newest first, each with `claimantId: { _id, name }`. `404` if the item is not yours |
| `GET /api/claims/:id` | The claimant or the finder | none | `200` the claim with `itemId: { _id, title, userId: { _id, name } }` and `claimantId: { _id, name }`. `404` for anyone else |
| `PATCH /api/claims/:id` | The finder | `{ status: 'approved' }` or `{ status: 'rejected' }` | `200` the claim. Approving also sets the item to `claimed`. `400` if the claim was already decided |
| `GET /api/messages/:claimId` | The claimant or the finder | none | `200` the messages, oldest first, each with `senderId: { _id, name }` |
| `POST /api/messages/:claimId` | The claimant or the finder, claim approved | `{ text }` | `201` the new message. `403` if the claim is not approved |

The claimant and the sender always come from the token, never from the body.

## Decisions made in the claim wireframes

- **One claim per person per item.** A second try answers `409`, checked in the route.
- **No buttons once a claim is decided.** An approved or rejected claim cannot be changed.
- **Approving one claim does not reject the others.** The finder can still reject them by hand, in case the first answer turns out to be wrong.
- **Messages are not live.** After sending, the list reloads. Reading the messages works for both people at any time; writing only after the claim is approved.
