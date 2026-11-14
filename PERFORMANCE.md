# Performance report: FindIt USJ

Written by Charbel (feature 10). This page records how fast and how accessible the app is, measured with Lighthouse, and what we changed or still plan to change.

First audit: 14 November 2026, on the local build, before deployment. To be measured again on the live URL once the app is deployed (M4).

## How we measured

- **Tool:** Lighthouse 13.6.0, run from the terminal with `npx lighthouse` (nothing added to the project), in Google Chrome without a window.
- **What was tested:** the production build, the same minified files a visitor downloads, not the development server. Built with `npx vite build --mode development` so it calls the local API, then served with `npx vite preview --mode development --port 5173`.
- **Two sizes:** "Mobile" is Lighthouse's default, a mid-range phone on a slow 4G connection. "Desktop" is a laptop on a fast connection (`--preset=desktop`).
- **Four categories:** Performance, Accessibility, Best practices and SEO.
- **The data:** the shared MongoDB Atlas database, with one real item and its photo.

To run it again on one page:

```
npx lighthouse http://localhost:5173/login --view
npx lighthouse http://localhost:5173/login --preset=desktop --view
```

## Scores

Out of 100.

| Page | Size | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|
| Items list `/` | Mobile | 100 | 98 | 100 | 92 |
| Items list `/` | Desktop | 100 | 98 | 100 | 92 |
| One item `/items/:id` | Mobile | 95 | 100 | 100 | 92 |
| One item `/items/:id` | Desktop | 99 | 100 | 100 | 92 |
| Log in `/login` | Mobile | 100 | 100 | 100 | 91 |
| Log in `/login` | Desktop | 100 | 100 | 100 | 91 |
| Create an account `/signup` | Mobile | 100 | 100 | 100 | 91 |
| Create an account `/signup` | Desktop | 100 | 100 | 100 | 91 |

### Main timings on a phone

| Page | First text shown (FCP) | Main content shown (LCP) | Page frozen (TBT) | Layout jumps (CLS) |
|---|---|---|---|---|
| Items list | 0.8 s | 0.8 s | 0 ms | 0 |
| One item | 0.8 s | 3.0 s | 0 ms | 0.015 |
| Log in | 0.8 s | 0.8 s | 0 ms | 0 |
| Create an account | 0.8 s | 0.8 s | 0 ms | 0 |

Google counts an LCP under 2.5 s as good. Only the item page on a slow phone connection is above it (see "Problems found").

### Pages not measured yet

Post an item, My dashboard, the claim page and the admin panel need a login, and Lighthouse from the terminal cannot log in. They use the same JavaScript and CSS files as the pages above, so they load the same way. To do: measure them from Chrome DevTools (Lighthouse tab) while logged in, after deployment.

## What already makes the app fast

- **Small files.** The whole app is one JavaScript file of 292 KB, 90 KB once compressed, and one CSS file of 19 KB, 3.4 KB compressed. Vite removes spaces and comments and gives each file a new name at every build, so a browser never keeps an old version.
- **No font download.** Text uses the device's own font, and headings use Georgia, which every computer already has (`--font-body` and `--font-heading` in `client/src/index.css`).
- **No layout jumps.** The item photos have a fixed shape (`aspect-ratio` in `ItemCard.css`), so the page does not move when a picture arrives.
- **Photos are downloaded once.** `GET /api/uploads/:id` sends `Cache-Control: public, max-age=31536000, immutable`: a photo never changes, so the browser keeps it for a year.
- **Photos are kept small at the source.** The upload accepts only JPG, PNG and WebP up to 2 MB (`server/routes/uploads.js`).
- **The list never loads image bytes.** Photos live in their own `photos` collection, so `GET /api/items` sends text only.

## Problems found

| # | Problem | Where | Effect | Fix | Owner | Status |
|---|---|---|---|---|---|---|
| 1 | No `robots.txt` file. The server answers with the app's page instead, which Lighthouse reads as an invalid file. | every page | SEO 91-92 instead of 100 | Add `client/public/robots.txt` with two lines: `User-agent: *` and `Allow: /` | Alex (owns `client/public/`, next to the favicon) | To do |
| 2 | The item cards use `<h3>` right after the page's `<h1>`, skipping `<h2>`. Screen readers use the heading levels to move around the page. | `/`, `ItemCard.jsx` | Accessibility 98 | Use `<h2 className="item-card-title">`. The size stays the same, it is set in `ItemCard.css`. | Selim | To do |
| 3 | On a slow phone connection, the item photo appears after 3.0 s: the browser must first load the JavaScript, then the item's data, and only then knows which photo to ask for. | `/items/:id` | Performance 95 on mobile | Optional: the photo is 140 KB; making the upload smaller (for example resizing it in the browser before sending) would save about 45 KB. Not needed for the demo. | Selim | Noted |

Fixed so far:

- **Missing favicon.** Every page showed a red 404 for `/favicon.ico` in the console. Alex added `client/public/favicon.svg` on 14 November 2026. It no longer appears.
