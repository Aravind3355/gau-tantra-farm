-- Gau Tantra Farm catalogue variants: MRP only, as supplied by the farm.
-- Run after 001_init.sql and 002_pages.sql.
update products set is_active = false where slug in ('vermicompost','cow-dung-cakes');

insert into products(name, slug, description, weight, price, stock_quantity, image_url, is_active) values
('Vermicompost – 1 kg','vermicompost-1kg','Vermicompost from Gau Tantra Farm. Select the pack size that suits your garden or farm.','1 kg',90,0,'/images/vermicompost.webp',true),
('Vermicompost – 2 kg','vermicompost-2kg','Vermicompost from Gau Tantra Farm. Select the pack size that suits your garden or farm.','2 kg',100,0,'/images/vermicompost.webp',true),
('Vermicompost – 5 kg','vermicompost-5kg','Vermicompost from Gau Tantra Farm. Select the pack size that suits your garden or farm.','5 kg',200,0,'/images/vermicompost.webp',true),
('Vermicompost – 40 kg','vermicompost-40kg','Vermicompost from Gau Tantra Farm. Select the pack size that suits your garden or farm.','40 kg',600,0,'/images/vermicompost.webp',true),
('Vermicompost – 1000 kg','vermicompost-1000kg','Vermicompost from Gau Tantra Farm. Select the pack size that suits your garden or farm.','1000 kg',12000,0,'/images/vermicompost.webp',true),
('Cow Dung Cakes – 12 pieces','cow-dung-12pcs','Traditional cow dung cakes from Gau Tantra Farm.','12 pieces',90,0,'/images/cow-dung-cakes.webp',true),
('Cow Dung Cakes – 6 pieces','cow-dung-6pcs','Traditional cow dung cakes from Gau Tantra Farm.','6 pieces',60,0,'/images/cow-dung-cakes.webp',true),
('Gau Arka – 200 ml','gau-arka-200ml','Gau Arka, available in a 200 ml bottle.','200 ml',150,0,'/images/gau-arka.webp',true),
('Gau Arka – 450 ml','gau-arka-450ml','Gau Arka, available in a 450 ml bottle.','450 ml',300,0,'/images/gau-arka.webp',true)
on conflict (slug) do update set name=excluded.name, description=excluded.description, weight=excluded.weight,
 price=excluded.price, image_url=excluded.image_url, is_active=true;
