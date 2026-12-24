# HEARTH — Interactive Custom Bakery · Architecture

> **Choose. Create. Bake.** A pre-order home bakery where every bake is built step by step,
> with a live product that changes in front of the customer.

This document covers the five foundations that were defined before the UI was built:

1. Product Configuration Architecture
2. Component Architecture
3. Design System
4. Data Model
5. User Flow

---

## 1. Product Configuration Architecture

All product knowledge lives in **`src/data/products.js`**. The UI never mentions "cake" or "croissant".
It reads the schema and builds the steps, options, preview stages, price, cart lines and production
data from it.

```js
{
  type: 'croissant',            // route key: #/create/croissant
  renderer: 'croissant',        // which SVG renderer draws it
  basePrice: 75,                // THB per piece
  defaultQuota: 20,             // units per pre-order round
  multiples: true,              // show several pieces in the final reveal
  titleTemplate: '{filling} Croissant',
  floaters: ['butter', 'flour', 'almond', 'wheat'],
  steps: [
    { id: 'dough',  kind: 'single',  stage: 'dough',  options: [{ id, label, price, swatch, baked }] },
    { id: 'butter', kind: 'process', stage: 'butter', process: 'Laminating 27 layers' },
    { id: 'filling',kind: 'single',  stage: 'filling', summary: '{} Filling', inTitle: true, options: [...] },
    { id: 'fold',   kind: 'process', stage: 'fold' },
    { id: 'bake',   kind: 'process', stage: 'bake' },
    { id: 'topping',kind: 'multi',   stage: 'topping', max: 2, options: [...] },
    { id: 'qty',    kind: 'quantity',stage: 'qty', options: [{ id: 'q6', label: '6 pieces', pieces: 6 }] },
  ],
}
```

| Step `kind` | Rendered as | Effect |
|---|---|---|
| `single` | Option cards (radio) | one option, its price is added per piece |
| `multi` | Option cards (checkbox, `max`) | several options, each price is added |
| `color` | Swatches + custom colour picker | `custom:#hex`, priced with `customPrice` |
| `quantity` | Large number tiles | `pieces` multiplies the price and the quota units |
| `process` | Progress line and narrative | a story beat with no choice (fold, bake, score, ferment…) |

**The story is the schema.** Each step owns a visual `stage`. `stagesOf(product)` turns the steps into
an ordered stage list and adds `final`. Renderers ask `at('bake')` ("has the story reached the bake?"),
so every bakery gets its own animation sequence:

| Bake | Story (stages) |
|---|---|
| Cake | base → filling (layers split open) → cream (spread top-down) → topping (drops in) → size → final |
| Croissant | dough sheet → butter (slab presses in, lamination lines) → filling → fold (sheet → crescent) → bake (golden) → topping → qty |
| Cookie | dough ball → mix-in → shape (ball flattens) → bake (texture sets thickness and colour) → topping → qty |
| Macaron | shell + colour → filling (shells apart) → sandwich (shells close) → decoration → qty |
| Donut | dough → shape (ball → ring) → fry (colour and fry line) → filling (bite shows it) → glaze → topping → qty |
| Shio Pan | dough triangle → butter stick → roll (spiral) → salt crystals → bake (crispy butter skirt) → topping → qty |
| Whole Wheat | flour → seeds drop on → shape (tin loaf) → bake (crust and score) → size |
| Sourdough | starter jar (bubbles) → dough + mix-ins → ferment (rises) → shape (boule/batard) → score (blade draws) → bake (ear opens) → size → final with a crumb slice |
| French Bread | dough → shape + length → score (slashes) → bake (crust depth by texture) → qty |

**Interpreter (`src/lib/config.js`).** Pure functions over the schema:
`defaultSelections · resolve · priceOf · titleOf · summaryOf · prepLinesOf · makeCartItem`.

**To add a new bakery type:**
1. Add a schema object to `PRODUCTS`.
2. Add a renderer in `components/visuals/` and register it in `RENDERERS`.

The builder, cart, checkout, quota, admin, production summary and LINE messages pick it up with no
further changes. Use `#/lab` to see the new renderer at every stage.

---

## 2. Component Architecture

```
src/
├─ data/
│  ├─ products.js          ← configuration schema (9 bakes)
│  └─ mock.js              ← seed orders, quota, pickup rounds, LINE history
├─ lib/
│  ├─ config.js            ← schema interpreter (price, title, summary, cart item)
│  ├─ domain.js            ← order statuses, tracker, LINE message factory, formatting
│  ├─ production.js        ← confirmed orders → production + prep lists
│  └─ router.js            ← tiny hash router (static-host friendly)
├─ store/store.jsx         ← reducer + per-slice LocalStorage persistence, toasts, cart drawer
├─ components/
│  ├─ layout/              Header (floating sticky, mobile menu) · Footer
│  ├─ home/                Hero (headline, tied cake, twine)
│  │                       CategorySection (three shelves joined by twine) · CategoryTransition · HowItWorks
│  ├─ builder/             Builder (scroll story, IntersectionObserver)
│  │                       PreviewStage (sticky preview, step counter, fly-in, price)
│  │                       OptionPicker (single / multi / color / quantity)
│  ├─ visuals/             kit (gradients, shadows, ingredient Bits)
│  │                       renderersA (cake, croissant, cookie, macaron, donut)
│  │                       renderersB (shio pan, whole wheat, sourdough, baguette)
│  │                       BakeryVisual (registry, stage logic, multiples)
│  ├─ cart/CartDrawer      checkout/Checkout + DemoQR
│  ├─ orders/              OrdersPage (tracker) · LineSimulator · LineBanner (push)
│  ├─ admin/               AdminDashboard (Orders · Production · Quota & Rounds · LINE OA)
│  └─ ui/                  SplitText · AnimatedNumber · Toasts
```

**Routes:** `#/` · `#/bakery` · `#/how` · `#/create/:type` · `#/checkout` · `#/orders/:id` ·
`#/admin/:tab` · `#/lab` (dev contact sheet).

**3D decision.** The products are layered SVG renders in a soft 3D style: radial and side gradients,
soft shadows, highlights, and CSS transforms. Three.js/R3F was not used, for three reasons. Nine
modelled bakes would need real 3D assets. The SVG layers can animate each story stage (layers
splitting, cream spreading, a score line being drawn). The SVG approach also stays light on mobile,
at about 134 KB of gzipped JS in total. GSAP and Lenis were not needed either: Framer Motion
(`useScroll`, springs) plus IntersectionObserver cover the pinning, parallax and step detection.

---

## 3. Design System

**Palette** (`tailwind.config.js` and CSS variables)

| Token | Hex | Use |
|---|---|---|
| `paper` | `#F1F2ED` | page background |
| `highlight` | `#FBFBF8` | cards, surfaces |
| `cream` | `#E0E3DA` | soft fills |
| `beige` | `#BFC5B6` | rings, dividers |
| `cocoa` | `#232B25` | primary text and buttons |
| `ink` | `#232B25` | body text |
| `terracotta` | `#9E3F2C` | accent (sparingly) |
| `sage` | `#5E7A62` | success / progress |

The menu has three grounds, one per shelf: butter `#E6D8B0`, sage `#C5CCBB`, oven green `#2E3A32`.
A bake's `product.accent` is its shelf's ground, and `--on-<type>` is the text colour that reads on it.

**The twine.** One line of baker's twine (`components/ui/Twine.jsx`) ties the hero cake, passes behind
each bake and ends at the ordering steps. It sets the reading order, so where it leaves one section
must match where it enters the next. Keep it clear of text.

**Type.** *Anton* with *Noto Sans Thai* (condensed, 800) for display. *IBM Plex Sans* and *IBM Plex Sans
Thai* for everything else. Labels are sentence case.

**Photos.** Real bakes, cut out with a rough paper rim and slightly desaturated so they sit together.
The builder keeps the SVG bakes, because they must change with every option.

**Surfaces.** 6px corners, hairlines, flat grounds. No gradients.

**Motion rules**
- Ease `cubic-bezier(.22,1,.36,1)`, 0.6–1.2s, springs with high damping.
- Every animation tells the story: a stage change, an ingredient arriving, a price changing, progress.
- Micro-interactions: letter mask reveals, card lift and zoom, option check pop, price count-up, cart
  slide, toast, ripple on the current tracker step, ingredient fly-in.
- `prefers-reduced-motion`: Framer `MotionConfig reducedMotion="user"`, keyframes switched off,
  transitions shortened, and the category transition skipped.

---

## 4. Data Model

Every slice persists to its own LocalStorage key (inspect it in DevTools → Application):

| Key | Contents |
|---|---|
| `hearth:catalog` | snapshot of the product configuration schema |
| `hearth:inventory` | `{ [type]: { quota, open } }` |
| `hearth:settings` | `{ slots: [{ id, label, active }] }` (pickup rounds) |
| `hearth:cart` | `CartItem[]` |
| `hearth:orders` | `Order[]` (includes customer, payment, status, history) |
| `hearth:customers` | `{ [phone]: { name, phone, orders: [id] } }` |
| `hearth:line` | `LineMessage[]` |
| `hearth:myOrders` | order ids placed from this browser |

```ts
CartItem {
  id, type, name, title,            // "Chocolate Cake"
  summary: string[],                // ["Strawberry Filling", "Fresh Cream", "2 Pound"]
  selections: { [stepId]: optionId | optionId[] },   // the source of truth (re-renders the visual)
  basePrice, customPrice, unitPrice, pieces, packPrice, qty, units, lineTotal
}
Order {
  id: 'HB-1006', createdAt, source: 'web' | 'seed',
  customer: { name, phone },
  fulfillment: { method: 'pickup' | 'delivery', date: 'YYYY-MM-DD', slot, address, note },
  items: CartItem[], subtotal, deliveryFee, total,
  payment: { status: 'review' | 'verified', slip: dataURL, slipName, method: 'PromptPay' },
  status: 'pending' | 'verified' | 'preparing' | 'baking' | 'ready' | 'completed',
  history: [{ status, at }]
}
LineMessage { id, orderId, at, kind: 'flex' | 'text' | 'push', emoji, title, subtitle|body, items?, total?, footer?, cta? }
```

**How the data connects.** A customization becomes a `CartItem`, the `Order` snapshots it, and
`order/status` drives everything downstream: the admin dashboard; the production summary
(`verified → ready` only, grouped by title and configuration, plus an ingredient prep list); the LINE
message factory; and quota. Quota is `quota − Σ units in orders`, with cart units also reserved before
add-to-cart and re-checked at checkout. When remaining reaches 0 the bake shows **SOLD OUT** and the
order buttons are disabled.

**Pricing.** `unit = basePrice + Σ option.price`, then `total = unit × pieces × qty`.
For example, a Chocolate Cake is 650, plus 20 for Strawberry Filling, 20 for Strawberry Topping and
200 for 2 Pound, giving **฿890**.

---

## 5. User Flow

```
Home ─ Hero (MAKE IT YOURS.) ─ scroll, the product travels ─ "What are you baking today?"
  └─ tap a bake → full-screen accent transition "CAKE" → "LET'S BUILD YOUR CAKE."
       └─ Builder: intro (empty canvas)
            → 01 Base → 02 Filling → 03 Cream → 04 Topping → 05 Size     (preview reacts live)
            → Final reveal: summary, price breakdown, quota, qty → Add to cart
                 └─ Cart drawer → Checkout
                      (name · phone · date · round · pickup/delivery · PromptPay QR · upload slip)
                      → Confirm pre-order
                           → Order tracking: 1 รอตรวจสลิป → 2 ยืนยันออเดอร์ → 3 กำลังเตรียม/อบขนม → 4 พร้อมรับ/พร้อมจัดส่ง
                           → LINE OA: Flex "We received your pre-order" (+ push banner)
Baker Studio (#/admin)
  Orders: view slip → Verify → Preparing → Baking → Ready → Completed
      ├─ each change → LINE message: Flex "Your order is confirmed!" · "In the oven" · push "🎉 Your bakery is ready!"
      └─ customer tracker updates live
  Production: today / per date: Cake — 1, Croissant — 7 … with configuration breakdown and prep list
  Quota & Rounds: ± quota, open/close pre-order, add/disable/remove pickup rounds
  LINE OA: message log and per-conversation simulator
```

Mobile follows the same story in this order: preview (sticky, top 40%) → step → options as
horizontal chips → Next.
