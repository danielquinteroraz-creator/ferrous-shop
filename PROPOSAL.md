# Ferrous Supply Co. launch proposal

## Recommendation

Launch on Shopify with a custom Online Store 2.0 theme. Shopify’s hosted, PCI-compliant checkout takes cards through Shopify Payments, the Stripe-equivalent in this setup, and supports PayPal where eligible. Keep payment details in the hosted checkout.

## Shipping and fulfillment

Configure weight and package presets with the Pittsburgh origin. Use carrier-calculated rates where the store plan and carrier accounts support them. Shopify Shipping can provide discounted USPS, UPS and eligible DHL labels for a US fulfillment address. Confirm domestic and international service coverage before quoting. Configure the $150 Ground promotion, fragile packaging rules and fulfillment notifications. Staff can add products, edit variant inventory, buy labels and print packing slips from Shopify Admin. Add ShipStation if multi-carrier rules or batch workflows outgrow the native setup.

## Why Shopify for this store

WooCommerce adds WordPress hosting, plugin maintenance and more responsibility for checkout, rates and notifications. Magento offers deeper commerce customization with a larger hosting and maintenance commitment. The single-origin physical catalog fits Shopify’s built-in workflows.

## How the design carries over

Build editable Liquid sections for the pour hero, batch ticker, collection mosaic, gallery, specifications and care blocks. Connect product variants, media, inventory and the cart drawer to Shopify product data and cart endpoints. Use product metafields for pour dates and packaging specifications. Keep the Anybody width-axis animation, magnetic buttons, tilt, reduced-motion treatment and local fonts. Shopify controls the hosted checkout and its customization limits. Map fulfillment tracking and email to Shopify notifications and customer accounts.

## Four weeks to launch

- **Week 1** — Discovery, checkout acceptance criteria and theme design.
- **Weeks 2–3** — Build and test the theme in a Shopify development store.
- **Week 3** — CSV import of products and variants, media migration and content review.
- **Week 4** — Configure payments, shipping and notifications. Verify order to label to customer tracking email, then launch after sign-off.

## What I need from you

Product records, variant SKUs, photos and usage rights, inventory counts, packed weights and dimensions, a verified origin address, packaging costs, shipping and returns rules, tax registrations, business verification and payout details entered directly in Shopify, PayPal access if needed, and domain access. I’ll also need a point of contact to approve theme, checkout, emails and the launch test order.

A custom alternative would pair Stripe Checkout with EasyPost or Shippo through serverless functions. See [adapter contracts](js/adapters/README.md).
