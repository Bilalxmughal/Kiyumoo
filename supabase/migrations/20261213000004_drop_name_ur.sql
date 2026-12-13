-- Remove Urdu label column — English-only product
alter table public.categories drop column if exists name_ur;
