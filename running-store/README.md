# Free Run 5.0 storefront demo

An independent frontend portfolio project based on Muhammad Basit Umais’s supplied product page. The original HTML, stylesheet, product gallery, size guide, and product details were used as the starting point. This revision adds a working shopping bag and checkout without a framework or build step.

This is not an official Nike site or a live store. The product imagery is generated for illustration, the prices and reviews are sample data, and the checkout uses fixed fictional contact and card details.

## Run locally

1. Extract the ZIP and open `running-store/index.html` in a modern browser.
2. To test the same origin behavior as hosting, open a terminal in `running-store` and run `python -m http.server 8000`. Visit `http://localhost:8000`.

Changing color updates the main gallery, the large photos in the product story, and all four thumbnails in More Views of This Color. Clicking a lower thumbnail opens that angle in the main gallery.

Only the bag and saved colorways are stored locally. A demo receipt is shown on screen; it is not an order record.

## Code map

| File | Responsibility |
| --- | --- |
| `index.html` | Product page, navigation, size guide, review dialogs, and bag container. |
| `styles.css` | Existing product layout, CSS variables in `:root`, responsive styles, focus states, and the checkout panel. |
| `script.js` | Sample catalog, image gallery, size/color selection, search, reviews, and carousels. Edit `COLORWAYS` and `SIZES` here. |
| `checkout.js` | Persistent bag, favorites, integer-cent totals, sample delivery/contact/billing, decline/retry and order confirmation. |
| `*.webp` | Local WebP images for all four colorways. No image links to the original retailer. |

## Quick demo

1. Select **Phantom/Sail/Black** and **M 8 / W 9.5**, then add it to the bag. The bag shows **$79.97** with free standard demo delivery.
2. Choose **Demo checkout**. The delivery screen shows the fictional contact and shipping address. Choose **Express** to see the total change to **$93.97**.
3. Continue to payment. Expand the optional sample billing address and select **Decline test payment**. Confirm the bag is kept.
4. Switch to **Approve test payment**. The confirmation shows a demo reference, and the bag is cleared.
5. To check persistence, add a size/color and refresh before ordering. The bag retains both the selected variant and quantity.

## Deployment boundary

For a portfolio preview, publish the contents of `running-store/` together on a static host. Keep the demo disclosure. For a real client launch, replace the sample catalog and images with authorized client assets. Use a backend to validate prices, inventory, shipping and taxes, create orders, and verify payment events. Collect payments in a provider-hosted checkout, not by making the demo's card details editable.
