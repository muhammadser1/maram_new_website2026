-- Special subjects for computer hours (ساعات الحاسوب)
-- إعدادي: 90 ₪/hour. ثانوي already exists as حاسوب للثانوي at 120.
INSERT INTO subjects (name_ar, name_en, education_level_id, price_per_hour)
SELECT 'حاسوب إعدادي', 'Computer Middle', (SELECT id FROM education_levels WHERE name_ar = 'إعدادي' LIMIT 1), 90.00
WHERE EXISTS (SELECT 1 FROM education_levels WHERE name_ar = 'إعدادي')
  AND NOT EXISTS (SELECT 1 FROM subjects WHERE name_ar = 'حاسوب إعدادي');
