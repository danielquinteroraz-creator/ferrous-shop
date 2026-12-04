# Commerce adapter contracts

The classic scripts expose promises under the shared `F` namespace. All demo calls run in the browser and reject with an Error for invalid input.

| Call | Input | Result |
| --- | --- | --- |
| `F.getRates({zip, lines, residential})` | Five-digit US ZIP, line items with `price, qty, weight, dims, fragile` and residential boolean. Pounds and inches. | Array of `{id, carrier, service, cost, transit, delivery, zone, weight, dimWeight, fragile}`. Amounts USD, delivery ISO timestamp, transit business days. |
| `F.createLabel({order, rate})` | Saved order with ID, destination and lines plus selected rate. | `{tracking, rate, events}`. Events have `{status, city, at}`. The initial event is Label created. |
| `F.getTracking({tracking})` | Normalized tracking number. | Label with events or null. |
| `F.createPayment({method, card, expiry, cvc, approved, amount})` | Demo method, test-card fields or approval flag and USD total. | `{id, method, last4?}`. Rejects invalid or declined test payments. |

The shipping implementation lives in `js/shipping/rates.js`.

## Custom production stack

Use Stripe Checkout for the payment UI and replace the demo payment signature at the browser boundary with a checkout-session request containing cart IDs and quantities. Compute totals server-side, create the session there, and fulfill only after a verified Stripe webhook. Keep raw card data out of the application. Use serverless functions wrapping EasyPost or Shippo for rates and label purchases, storing tokens server-side. Validate destination, authorize order access and label purchases, and use idempotency keys. Persist orders and shipment events in a database. Verify carrier webhooks, deduplicate events, and send transactional email through a provider. Replace browser-local account access with authenticated order access.

