# Maison Nabeul

A catalogue of handmade Tunisian stoneware: 24 pieces in four families, with search, filters, sort, pagination, a product page, a WhatsApp order button and a small admin area to manage the pieces.

Demo portfolio project by **Mohamed Aziz Masri**. Maison Nabeul is a fictional atelier; the address, the phone number, the e-mail and the prices are made up.

**Live demo:** https://maison-nabeul.vercel.app

## Stack

- **Front**: React 19, Vite 6, TypeScript strict, Tailwind CSS 4, Framer Motion, React Router 7, Radix Dialog, lucide-react, Zod
- **API**: Express 4 as a Vercel serverless function (`api/index.ts`), Mongoose 9, helmet, CORS, express-rate-limit, HMAC-signed admin token
- **Data**: MongoDB Atlas, or a built-in copy of the seed catalogue in memory when `MONGODB_URI` is empty
- **Style**: Instrument Serif, Inter Tight, Tajawal · light and dark themes · French and Arabic with real RTL

## Run it locally

```bash
npm install
cp .env.example .env     # optional: every value can stay empty
npm run dev              # web on http://127.0.0.1:5174, API on http://127.0.0.1:3002
```

Vite proxies `/api` to port 3002. Check the API at <http://127.0.0.1:3002/api/health>.

## Images

Photos live in `public/images/` as `.jpg` (the source) and `.webp` (served first). To resize new photos to 1200 px and rebuild the WebP twins:

```bash
npm run images
```

The `Photo` component tries the `.webp`, falls back to the `.jpg`, then to a labelled placeholder, so a missing file never collapses the grid.

## Admin area

Open <http://127.0.0.1:5174/admin> and sign in.

- Without `ADMIN_PASSWORD`, the demo password is **`atelier-2026`**. The login page says so.
- With `ADMIN_PASSWORD` set in `.env`, that value is the password and the demo hint disappears.
- The session token is signed with `AUTH_SECRET` (a random string in production) and lasts 8 hours.
- Login attempts are limited to 8 per 15 minutes per address.
- The admin area can create, edit and delete pieces. Each piece is validated by the same Zod schema on the client and on the server (French and Arabic name and description, price, category, material, dimensions, stock, image path, featured).

### Memory mode

With no `MONGODB_URI`, the API keeps a copy of the seed catalogue in memory. Every page and every admin action works, but **changes reset when the server restarts**, and the admin page and the shop both say that the data is in memory. This is the mode used for the public demo.

## MongoDB Atlas

1. Create a free cluster, a database user and a password.
2. Copy the connection string into `.env`:

   ```env
   MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/maison-nabeul
   ```

3. Fill the products:

   ```bash
   npm run seed
   ```

4. Restart `npm run dev`. `/api/health` reports `"database": "configured"` and admin changes now persist.

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/health` | State of the API and of the database |
| GET | `/api/products` | `q`, `category`, `sort` (`recent`, `price-asc`, `price-desc`, `name`), `maxPrice`, `inStock=1`, `page`, `limit` (3–24, default 9) |
| GET | `/api/products/:slug` | One piece with 3 related pieces |
| GET | `/api/categories` | The four families with counts, in-stock count, price range |
| GET | `/api/admin/config` | `{ demoPassword, ephemeral }` |
| POST | `/api/admin/login` | `{ password }` → `{ token, ephemeral, demoPassword }` |
| GET | `/api/admin/products` | Bearer token |
| POST | `/api/admin/products` | Bearer token, creates a piece |
| PATCH | `/api/admin/products/:id` | Bearer token, full update |
| DELETE | `/api/admin/products/:id` | Bearer token |

Errors are JSON: `{ "error": "code" }`, or `{ "error": "invalid_input", "fields": { ... } }` for validation.

## Pages

- `/` — Home: masked line reveal, hero photo with a pointer image trail, marquee, new pieces, the four families, the atelier, closing call to action.
- `/boutique` — The collection: search (debounced 280 ms), family chips, price slider, in-stock toggle, sort, 9 pieces per page. All filters live in the URL, so a link can be shared.
- `/boutique/:slug` — Product page: big photo, price, stock, material, dimensions, reference, delivery, WhatsApp order with a pre-filled message, related pieces.
- `/atelier` — The atelier: photos, the four steps, a marquee, address and an OpenStreetMap map of Nabeul.
- `/admin` — Admin area: login, table, dialog form.
- `*` — 404 with a way back.

Every data page has loading, empty and error states. The WhatsApp number and e-mail are placeholders (`+216 00 000 000`, `bonjour@maison-nabeul.example`).

## Design

- Palette: paper `#FBFBF9`, ink `#141414`, mist `#EDEDE8`, citron `#D8F14A`.
- Fonts: Instrument Serif for titles, Inter Tight for text, Tajawal for Arabic.
- Light and dark themes, saved in `localStorage` (`maison-nabeul.theme`), following the system on first visit.
- French and Arabic, saved in `localStorage` (`maison-nabeul.lang`). Arabic sets `dir="rtl"` and swaps the font.
- Motion: the site follows the system "reduce motion" setting, but the sparkle button in the header lets the visitor turn animation on or off. The choice is stored in `maison-nabeul.motion` and written to `<html data-motion="on|off">` before paint by a small inline script in `index.html`, so CSS loops and Framer Motion agree.

## Deploy to Vercel

1. Push this folder to its own repository and import it in Vercel (framework preset: Vite).
2. Add the environment variables: `MONGODB_URI`, `ADMIN_PASSWORD`, `AUTH_SECRET`, `CORS_ORIGINS` (your production URL).
3. `vercel.json` builds with `npm run build`, serves `dist/`, sends every non-`/api` path to `index.html`, and gives `api/index.ts` 10 seconds.

Without `MONGODB_URI` the deployed demo runs in memory mode: fine for a portfolio, and stated on the page.

## Checks

```bash
npm run build     # typecheck (web, node, api) + vite build
npm run lint      # eslint
npm run shots     # headless screenshots into the system temp folder (needs a running dev server)
```

## Structure

```
api/            serverless entry, routes, models, db + auth helpers
server/dev.ts   local Express listener for npm run dev
shared/         seed catalogue, Zod schemas, types, price and WhatsApp helpers
src/            React app: pages, components, motion components, lib
public/images/  photos (.jpg + .webp)
seed/seed.ts    fills MongoDB from shared/catalogue.ts
scripts/        optimize-images.mjs, screenshots.mjs
```

## Notes

- The photos were generated for this demo and show the atelier and its pieces. Replace them with the same file names to use real photos.
- Product data, brand and contact details are fictional. Replace them before any real use.
- Icons: [lucide](https://lucide.dev). Map tiles: © OpenStreetMap contributors.

## Copyright

© 2026 Mohamed Aziz Masri. All rights reserved.
