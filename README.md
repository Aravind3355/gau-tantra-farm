# Gau Tantra Farm store (first stage)
## Setup
1. Create a Supabase project. Run `supabase/001_init.sql`, then `002_pages.sql`, then `003_catalog_products.sql` in the SQL editor.
2. Authentication > Providers > Email: enable email/password sign-up and configure password reset email settings. Phone OTP is not used for customer login.
3. Copy `.env.example` to `.env.local` and add the project URL and anon key. Never use the service-role key here.
4. `npm install`, then `npm run dev`. On Vercel, add the same two variables.

## Running the shop (Supabase table editor)
- products: set price, stock_quantity, weight, description, image_url.
- settings: set shipping_charge (flat rate) and cod_enabled = true.
- orders: change order_status and payment_status (mark paid only after cash is collected).
- Make yourself admin: `update profiles set role='admin' where phone='91XXXXXXXXXX';`

COD accepts any valid-format PIN code. Courier serviceability is not checked.

## Not built yet
Razorpay and payment pages, email, WhatsApp, courier tracking, categories, coupons, reviews, notification logs, sales reports and exports, database carts, Our Farm and policy pages, animations.

## Product catalogue and MRP
The catalogue seed file `supabase/003_catalog_products.sql` adds the MRP-only variants:
- Vermicompost: 1 kg ₹90, 2 kg ₹100, 5 kg ₹200, 40 kg ₹600, 1000 kg ₹12,000.
- Cow dung cakes: 12 pieces ₹90, 6 pieces ₹60.
- Gau Arka: 200 ml ₹150, 450 ml ₹300.

The storefront groups each product family into one card. Customers select the pack size and add that selected variant to cart. Prices are shown as MRP only. Stock starts at zero intentionally; set `stock_quantity` in the Supabase products table before enabling orders.

## Contribution
The contribution page currently invites visitors to contact the farm. No donation amount or payment flow has been invented. Add a verified contribution method and approved wording before accepting online contributions.
