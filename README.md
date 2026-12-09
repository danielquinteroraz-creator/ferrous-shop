# Ferrous Supply Co.

A static, fictional cookware store that demonstrates product discovery, cart, test checkout, shipping estimates, fulfillment, 4 × 6 labels, Letter packing slips, tracking and transactional email. The Foundry office manages products, photos, variant inventory and orders.

## Run

Double-click `index.html` for direct-file mode or serve this directory using any static HTTP server and open its local URL. No build, network dependencies, accounts or keys. HTTP mode stores demo data in localStorage. In direct-file mode navigation can carry browser state in the URL fragment. Use fictional details and keep direct-file demo URLs private.

The Molten graphics run over HTTP in browsers with WebGL 2 and OffscreenCanvas. Three.js loads from the local vendor directory after the headline paints. Direct-file mode and browsers without WebGL use the photo and CSS presentation with the same commerce flow.

## AI assistant

Ask the Foundry sends chat to a small Cloudflare Worker (`worker/`) that calls Workers AI (Llama 3.3 70B) on the free daily allowance; the browser holds no keys and the Worker only accepts requests from the store's own origins. Catalog, policy and shipping context is built in the browser from storefront data, and the assistant falls back to local scripted answers if the Worker is unavailable or the free allowance runs out. Demo order lookups use the exact order number from this browser. Deploy with `cd worker && npx wrangler deploy`. For production, the same Worker can call the Claude API with the key stored as a Worker secret.

## Client acceptance test

1. Open Shop, choose No. 10 Skillet, select Raw and add one to the cart. Open the cart and start checkout.
2. Use `cook@example.test` and a sample shipping address such as `100 Test Foundry Rd, Mountain View, CA 94043`.
3. Wait for carrier quotes, choose UPS Ground and continue.
4. Enter test card `4242 4242 4242 4242`, a future MM/YY, and CVC `123`. Review and place the order. The payment step also accepts Mastercard `5555 5555 5555 4444` and AmEx `378282246310005` with a four-digit CVC. Simulated PayPal uses an approval dialog.
5. Follow **View the email we sent you**. The mailbox displays the confirmation. Open **Foundry office → Orders**, then open the new order.
6. Buy a label, keep UPS Ground, and confirm. Check the two print previews, then close each print dialog. A test UPS tracking number begins with 1Z.
7. Advance status four times until Delivered. Open Account using the same email, verify the full timeline, and open public tracking. In the mailbox, verify the shipped, out-for-delivery and delivered messages.
8. Repeat checkout with `4000 0000 0000 0002`. Verify the inline decline message and retry with the success card or leave the order unplaced.

Reset from **Foundry office → Dashboard → Reset demo data**. This clears the shop’s cart, edits, uploads, orders and mailbox in that browser.

## Structure

- Root HTML pages and `admin/index.html` provide the storefront, office and information pages.
- `css/site.css` and `css/admin.css` provide storefront, office and print styles.
- `js/molten-store.js`, `js/molten/` and `css/molten.css` provide the furnace, scrolling showroom and product viewer. A single worker-owned renderer serves the graphics on each supported page.
- `js/catalog.js` contains the seed catalog and state store. `js/shipping/` and `js/adapters/` supply the simulated service contracts.
- `emails/templates.js` builds inline-styled, table-based HTML emails without HTTP template fetches.
- `assets/` contains local font files and licensed font notices, generated photography and marks.
- `PROPOSAL.md` and `proposal.html` describe the Shopify launch.
