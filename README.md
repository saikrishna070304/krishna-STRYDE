# STRYDE

[Shop STRYDE](https://saikrishna070304.github.io/e-commerce-store/) · [Fit finder](https://saikrishna070304.github.io/e-commerce-store/#fit) · [Studio](https://saikrishna070304.github.io/e-commerce-store/#studio) · [My account](https://shoooz-run-store.m-saimohan070304.chatgpt.site/#login)

STRYDE is an Indian footwear and apparel storefront. Explore 93 styles in 350 colourways, find shoes for a training routine, or design an original pair. Prices are in Indian rupees. The public checkout currently simulates purchases. It collects no payment and ships no goods.

![STRYDE homepage showing the running collection](screenshots/store.jpg)

## The Drift collection

Choose a trainer from the animated colour selector. Use the arrows or swipe, then select a size before adding it to your bag. The selected palette follows you around the store. The animation control and system reduced-motion setting let you turn movement off.

## Product galleries

[Inspect the GEL-Nimbus 25](https://saikrishna070304.github.io/e-commerce-store/#product/1011B547_001) from seven angles. Select a thumbnail, swipe or use the arrow keys. Select the image to zoom. Forty ASICS colourways have seven photos each. The grey and orange GEL-Lyte III OG has two profiles.

![GEL-Nimbus 25 heel and angle selector](screenshots/gallery.jpg)

[Turn the Block High in 3D](https://saikrishna070304.github.io/e-commerce-store/#product/sz-1-4-1/3d). Open **3D view** on any STRYDE shoe card. Drag the shoe, use arrow keys or move the sliders. Switch colourways, reset the view or select **Show image** to return to the product render. The viewer uses ten parametric shape families across 48 styles and 228 colourways. These are illustrative models. Shape, trim and colours are approximate. Devices without WebGL get a simpler rotating view.

![STRYDE Block High in Ocean Blue](screenshots/block-high.jpg)

## Shopping

- **Search** tolerates small spelling errors and keeps the last five selected searches on your device. Use Clear to remove them.
- **Save for later** keeps a size and quantity outside the bag. Moving it back checks available stock again.
- **Guest checkout** accepts `STRYDE10` for 10% off merchandise. Delivery is separate. The receipt and simulated full refund use the discounted total. Signed-in checkout does not accept this guest offer.
- **Product pages** include labelled sample reviews and illustrative PIN-based delivery dates. Stock alerts stay on this device and appear when the catalogue refreshes.
- **Share design** copies a Studio link with colours and optional initials. Anyone with the link can see those initials. Colour edits update the 3D view. The model code runs on demand.
- **Show differences only** hides identical comparison rows. Payment history supports printing and saving receipts through the browser’s PDF option.

- **Find your fit** filters by budget, size and availability, then ranks three distinct styles by activity, preferred ride and colour. Each result explains the match. The score measures preferences, and the size chart gives an approximate starting point.
- **Compare** puts up to four variants side by side. Each product has a direct link, zoom and a detail view.
- **Studio** lets you colour an Arc trainer, add initials, rotate, tilt and zoom a 3D model, save up to eight designs on this device and download a detailed SVG. Heel lettering appears on the flat view and SVG. Designs are independent of the stock catalogue.
- **Wishlist** shares only product IDs in a URL fragment. Your bag, recent views, saved designs and theme stay in your browser.
- **Guest access** includes one sample delivery. Place an order, open order history and advance delivery with the simulation controls. Request a return, check refund progress and view receipts under Payment history. The sample dashboard combines illustrative sales with local orders. Reset guest data from the account menu to clear local shopping activity.

![Custom trainer with adjustable colour and heel lettering](screenshots/studio.jpg)

![Arc trainer in the interactive 3D viewer](screenshots/arc.jpg)

## Local development

Use Node.js 24.2 or newer. The store has no runtime package dependencies. Run these commands from the folder containing `package.json`. In the GitHub checkout that folder is `server/`.

```sh
npm test
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/). Use a local HTTP server so the browser can load JavaScript modules. Local sign-in grants access to a simulated owner on a loopback-only SQLite instance. Set `EPHEMERAL=1` to run with a fresh in-memory database. Keep the development server private.

### Verification

`npm test` rebuilds the worker, verifies asset availability and checks catalogue counts, profile access, inventory, order totals, idempotency, fulfilment, payments and refunds against isolated fixtures.

To run the browser suite, keep the local server running and open another terminal at the repository root.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/storefront.py
npm install --prefix /tmp/quality axe-core@4
AXE_PATH=/tmp/quality/node_modules/axe-core/axe.min.js python tests/quality.py
```

The suite exercises search, wishlist links, theme persistence, SVG downloads, sizing, comparisons, bag recovery, guest checkout, returns and dashboard controls at three viewport widths. It checks that guest actions send no API writes.

## How it works

| Area | Implementation |
| --- | --- |
| Interface | Semantic HTML, responsive CSS, native dialogs, keyboard focus management and reduced-motion preferences |
| Catalogue | `catalog.js` and `extra.js` provide 100 running, 84 sportstyle, 85 performance and 81 apparel variants. Each of the 288 house variants has a separate image. Each SKU has independent stock across sizes. |
| Navigation | `main.js` loads ES modules including the animated selector in `drift.js` and shared pricing, image selection, grouping and search in `merchandise.js`. `script.js` coordinates hash routes, delegated events and bag state. Hash routes work on GitHub Pages without server rewrites. |
| Discovery | `discover.js` scores preferences, groups styles, compares products and builds product pages. Ride and cushioning labels are estimates based on catalogue descriptions. |
| Product media | `gallery.js` controls the photo rail, swipe gestures, zoom and 3D mode. `merchandise.js` maps each colourway to a photo set or model profile. |
| Studio | `studio.js` creates the SVG. `geometry.js` builds the shoe mesh and `viewer.js` renders it in WebGL. `model.js` provides a rotating canvas view when WebGL is unavailable. |
| Accounts | `guest.js` keeps guest orders in local storage. `store.js` and `account.js` handle authenticated requests and order pages. |
| Offline browsing | `sw.js` caches the public interface and visited media over HTTPS. Signed-in activity and current inventory require a connection. Account and payment responses are excluded. |
| Server | `worker.js` routes requests. `backend.js` and `returns.js` use a D1 database, server-verified identities and integer amounts in paise. `local.mjs` supplies the SQLite adapter for development. |

GitHub Pages serves static files from the repository root. The account service has a separate deployment with the same interface under `public/`. Signing in from Pages transfers the bag, wishlist and recent product IDs in a URL fragment. Guest orders and Studio designs stay on their original browser and site. Rebuild the worker after changing its source or web files. Exclude local databases, access codes and secrets from version control.

## Store operations

The signed-in owner dashboard manages product visibility, pricing, stock, delivery tracking and return approval. The first owner uses a separately provisioned one-time code verified against `OWNER_DIGEST`. Sample dashboard activity is separate from the owner dashboard. Simulated orders do not reserve stock or count toward paid revenue.

Standard delivery is free and express is ₹149. Each delivered order is eligible for one full return request. The owner can approve or decline with instructions. After receiving the goods, the owner initiates a full refund in the original currency and separately updates stock after inspection. Pending Stripe refunds can be checked again from the order. Reconcile cases marked for review directly in Stripe.

### Payment configuration

The available Stripe integration uses hosted checkout and server-calculated totals. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` only in the hosting environment. Start with test credentials. Register `/api/stripe` for `checkout.session.completed`, `checkout.session.expired` and `checkout.session.async_payment_succeeded`. Verify payment resumption, expiration, inventory restoration and refunds before accepting real payments.

Review merchandise, prices, asset rights, tax, shipping, privacy and returns before commercial use. Carrier integrations, tax calculation and chargeback reconciliation are outside the current implementation.

## Credits

ASICS product photography comes from the [ASICS image service](https://images.asics.com/is/image/asics/1011B547_001_SB_FL_GLB?wid=1000&hei=750&fmt=jpg). For each SKU, the two profile images use `SR_LT` and `SR_RT`. The five additional views use `SB_FL`, `SB_FR`, `SB_TP`, `SB_BK` and `SB_BT`. The source URL pattern is `https://images.asics.com/is/image/asics/{SKU}_{VIEW}_GLB?wid=1000&hei=750&fmt=jpg`. Files are served locally as WebP. The 3D models depict STRYDE designs only. Product marks belong to their respective owners. Category photography comes from the original storefront. Campaign banners, apparel and house product images include AI-generated renders. Panel, material and trim details can vary between colours. Inter and Anton licence files are included in `assets/`.
