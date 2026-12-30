-- Gau Tantra Farm product catalogue and MRP pack sizes
-- Run this migration after 001_init.sql and 002_pages.sql.
-- Prices below are the MRP values supplied by the farm. Cost and sale columns
-- from the supplied price sheet are intentionally not published.
-- Stock is set to zero until the farm enters actual available quantities.

update products set is_active = false
where slug in ('vermicompost', 'cow-dung-cakes');

insert into products(name, slug, description, weight, price, sale_price, stock_quantity, image_url, is_active)
values
('Vermicompost', 'vermicompost-1kg', 'Organic vermicompost from Gau Tantra Farm. Select the pack size that suits your garden or farm. Price shown is MRP.', '1 KG', 90, null, 0, '/images/vermicompost-ai.webp', true),
('Vermicompost', 'vermicompost-2kg', 'Organic vermicompost from Gau Tantra Farm. Select the pack size that suits your garden or farm. Price shown is MRP.', '2 KG', 100, null, 0, '/images/vermicompost-ai.webp', true),
('Vermicompost', 'vermicompost-5kg', 'Organic vermicompost from Gau Tantra Farm. Select the pack size that suits your garden or farm. Price shown is MRP.', '5 KG', 200, null, 0, '/images/vermicompost-ai.webp', true),
('Vermicompost', 'vermicompost-40kg', 'Organic vermicompost from Gau Tantra Farm. Select the pack size that suits your garden or farm. Price shown is MRP.', '40 KG', 600, null, 0, '/images/vermicompost-ai.webp', true),
('Vermicompost', 'vermicompost-1000kg', 'Bulk vermicompost from Gau Tantra Farm. Price shown is MRP.', '1000 KG', 12000, null, 0, '/images/vermicompost-ai.webp', true),
('Cow Dung Cakes', 'cow-dung-12pcs', 'Traditional cow dung cakes from Gau Tantra Farm. Price shown is MRP.', '12 Pieces', 90, null, 0, '/images/cow-dung-cakes-ai.webp', true),
('Cow Dung Cakes', 'cow-dung-6pcs', 'Traditional cow dung cakes from Gau Tantra Farm. Price shown is MRP.', '6 Pieces', 60, null, 0, '/images/cow-dung-cakes-ai.webp', true),
('Gau Arka', 'gau-arka-200ml', 'Gau Arka from Gau Tantra Farm. Price shown is MRP.', '200 ML', 150, null, 0, '/images/gau-arka-ai.webp', true),
('Gau Arka', 'gau-arka-450ml', 'Gau Arka from Gau Tantra Farm. Price shown is MRP.', '450 ML', 300, null, 0, '/images/gau-arka-ai.webp', true)
on conflict (slug) do update set
 name=excluded.name, description=excluded.description, weight=excluded.weight,
 price=excluded.price, sale_price=null, image_url=excluded.image_url, is_active=true;

