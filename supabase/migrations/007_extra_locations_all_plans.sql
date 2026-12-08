-- 007: every plan can add locations; each extra location is billed monthly on the owner's invoice.
-- Lite and Pro used to refuse a second location (extra_location_price = null). Now they charge for it.
--   Lite  ₹999 per extra location · Pro ₹1,499 · Scale ₹999 (after the 5 it includes)
-- Pro's extra is dearer than Scale's so that Scale becomes the cheaper plan from the 5th location.
update public.plans set extra_location_price = 999  where key = 'lite';
update public.plans set extra_location_price = 1499 where key = 'pro';
