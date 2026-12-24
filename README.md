# HEARTH — Make It Yours

An interactive, scroll-driven pre-order bakery prototype. Customers build a bake step by step and
watch it come together. The flow then continues into cart, checkout with a PromptPay QR and slip
upload, order tracking, a LINE OA simulator, and a baker dashboard with production summary and quota.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/ (hash routing, deploy anywhere)
npm run build:public  # same, with the design editor hidden (for public hosting)
```

**Try the flow right away.** Mock orders are seeded on first load.

1. **Home** → pick a bake → scroll through its story → **Add to cart**
2. **Checkout** → fill in details → upload any image as the slip → **Confirm pre-order**
3. **Orders** → watch the tracker and the LINE chat. Use *Demo controls* to move the order forward.
4. **Baker** (`#/admin`) → verify slips, change statuses, see **Production**, edit **Quota & Rounds**

**Also included**
- **Thai / English:** switch with ไทย | EN in the header. Translations live in `src/i18n/th.js`, keyed by the English text.
- **Cake message:** customers can pipe a message on the cream or write it on a chocolate plaque.
- **Design editor:** the *Edit design* button (owner/Editors only on claude.ai, always shown locally) changes colours, fonts, corners, wording and effects live. On claude.ai the design is saved to the artifact's shared database; locally it is saved to LocalStorage. Tokens are in `src/design/tokens.js`.

Other routes: `#/lab` shows every bake at every animation stage. *Reset demo data* in the footer
restores the seed data.

Architecture, design system, data model and user flow are in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

**Photos:** the cut-out bakes in `src/assets/photos` are CC BY 2.0. Sources are in `src/data/photos.js` and the footer lists them, so keep that list if you use the photos.

**Stack:** React 18 · Vite · Tailwind CSS · Framer Motion · Lucide · LocalStorage.
Products are schema-driven (`src/data/products.js`). To add a bake, add a schema entry and an SVG renderer.
