# SHOOOZ

[Browse on GitHub Pages](https://saikrishna070304.github.io/e-commerce-store/) · [Account and order history](https://shoooz-run-store.m-saimohan070304.chatgpt.site/)

A footwear and sportswear storefront with 50 initial items across 33 styles. Shop by category, filter by size or price, compare colors and use the size guide. Save favorites and revisit recommendations based on browsing, purchases and your preferred category.

## How the two sites work

GitHub Pages serves the public catalog, product photos and fonts. The hosted Cloudflare Worker provides the catalog API, ChatGPT sign-in, customer profiles, saved orders and owner dashboard. Its D1 database is the source of truth for prices, stock and fulfillment. Pages loads current products, with the bundled catalog available when the API is offline. Checkout always revalidates stock, sizes and totals on the server.

The account icon or Checkout opens the companion store. Product IDs, selected sizes, quantities, favorites and recently viewed IDs transfer in a URL fragment. The receiving site removes that fragment. No identity, address or payment data is part of the handoff. Browser bags and favorites are local to each origin and device. Account history is available across signed-in devices. Use the companion store directly for a single continuous session.

## Customer features

- Sign in with ChatGPT to edit your name and preferred category, or place a demo order. An address is unnecessary in demo mode.
- View order history and refresh tracking for progress from placement through delivery. Tracking details are entered by the shop owner.
- Demo checkout creates a record without taking money or dispatching goods. Use sample details only.

## Store owner

Sign in to the companion site with your intended owner account. Under My Account, open Set up store owner and enter the separately provided one-time code. Only one account can claim the role. The server compares the code with the secret OWNER_DIGEST and binds the role to the stable account ID. Keep the original code out of Git and all browser scripts.

The admin dashboard shows gross paid sales including delivery, paid order count, average order, demo order count, merchandise sales by category and low stock. Test and demo payments never count as revenue. Add styles from the image library, edit prices, set stock or hide products. Stock is shared across the sizes of each color. Demo orders do not reserve inventory. The Orders tab advances orders and records the carrier and tracking number.

## Local development

Node.js 24.2 or later, no external packages required. In the downloadable project run these commands from the root. In the GitHub checkout, run them in the server folder.

    npm test
    npm start

Visit http://127.0.0.1:4173/. The loopback-only simulator uses SQLite and a mock sign-in identity with local administrator access. It never receives production credentials. Never expose the development server publicly. The automated tests use an isolated in-memory database and a simulated Stripe service.

The Worker build uses build.mjs, worker.js and backend.js. The hosted checkout uses public/ for the web files. In GitHub these same files are at the root for Pages. Changes to the GitHub copy do not automatically deploy the Worker. Rebuild and deploy the server separately when changing server or account code. Do not upload local.sqlite or any environment secrets.

## Stripe activation

Only enable payments after reviewing actual products, size and pricing data, inventory, merchant policies, privacy, taxes, shipping and returns. This portfolio store uses illustrative merchandise and sample prices. Confirm commercial rights to the assets.

1. Register the HTTPS endpoint https://shoooz-run-store.m-saimohan070304.chatgpt.site/api/stripe for checkout.session.completed, checkout.session.expired and checkout.session.async_payment_succeeded in Stripe.
2. Configure STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET as secrets on the hosted Site and redeploy. Use test-mode credentials first. Both secrets must be present for Stripe Checkout. Never paste these values into HTML, GitHub, or chat.
3. Verify signed notifications, payment resumption, expirations, stock restoration and receipts using Stripe test mode before using production credentials.

Payment uses Stripe-hosted card entry and server-calculated USD totals. A signed event or a server retrieval of the matching paid session confirms payment. Stock is reserved for pending Stripe sessions and released on expiration or cancellation. The dashboard reports gross payments. It does not handle refunds, tax compliance, automatic carrier integrations or reconciliation of chargebacks.

## Assets

The running, sportstyle and performance category photos came from the original SHOOOZ project. Shoe photos were sourced from the ASICS image service using the numeric SKU identifiers in the filenames. ASICS and other product marks belong to their owners. Campaign banners and apparel images are AI-generated. Inter and Anton have license files under assets/.
