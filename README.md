# iftikhar-medical-store
node_modules/
.env
.env.*
.supabase/
# IFTIKHAR MEDICAL STORE — سیٹ اپ گائیڈ

یہ ZIP ایک **Admin-only medicine inventory starter website** ہے۔ اس میں PKR قیمتیں، medicine/batch records، الگ low-stock threshold، 60 دن کی expiry warning، CSV export اور محفوظ admin login شامل ہیں۔

## اہم بات
یہ تیار شدہ source-code ہے، مگر آپ کے Supabase project اور email provider سے connect کیے بغیر live نہیں ہوگا۔ آپ نے ابھی Gmail، اسٹور کا فون نمبر اور Supabase project details نہیں دیے، اس لیے انہیں placeholders رکھا گیا ہے۔ **اپنا password، Supabase service-role key یا Resend secret کسی کو نہ بھیجیں۔**

## 1) Supabase project
1. https://supabase.com پر project بنائیں یا اپنا موجودہ project کھولیں۔
2. Project Settings → API سے Project URL اور publishable/anon key لیں۔
3. Supabase Authentication → Providers میں Email فعال رکھیں اور email confirmation لازمی کریں۔
4. Authentication → Users میں اپنا admin account invite/create کریں۔ صرف اپنا کنٹرول شدہ email استعمال کریں۔
5. SQL Editor میں `supabase/schema.sql` کا پورا SQL چلائیں۔
6. Authentication → Users میں اپنے verified admin user کی UUID copy کریں۔
7. `schema.sql` کے آخر میں موجود INSERT line سے comment ہٹائیں، UUID لگائیں اور SQL Editor میں صرف وہ INSERT چلائیں:
   `insert into public.admins(user_id) values ('YOUR-ADMIN-UUID');`

**اہم سکیورٹی:** کسی دوسرے user کی UUID کو admins table میں شامل نہ کریں۔ اس سے اسے مکمل admin اختیار مل جائے گا۔ Public sign-up بند رکھیں۔

## 2) Website کو Supabase سے connect کریں
1. `app.js` کھولیں۔
2. شروع میں یہ دو values درج کریں:
   - `SUPABASE_URL` = آپ کا Project URL
   - `SUPABASE_ANON_KEY` = publishable/anon key
3. یہ صرف public browser key ہے۔ `service_role` key یہاں کبھی نہ لگائیں۔
4. `index.html`, `styles.css`, `app.js` اور `supabase` folder کو اپنی hosting پر upload کریں۔ GitHub Pages یا Netlify static hosting استعمال کی جا سکتی ہے۔
5. اپنی website کھول کر verified admin email اور password سے login کریں۔

## 3) Medicine records
- ہر batch کو الگ record کے طور پر درج کریں تاکہ مختلف expiry dates الگ رہیں۔
- Quantity، purchase/sale price، batch number، supplier اور expiry date درج کریں۔
- Low-stock threshold ہر batch/record کے لیے الگ رکھا گیا ہے۔ مثال کے طور پر 5 یا 20۔
- Expiry alert کی مدت 60 دن ہے۔
- CSV Export سے inventory spreadsheet میں محفوظ کر سکتے ہیں۔

## 4) Gmail پر خودکار Alerts
Email alert بھیجنے کے لیے Resend email service استعمال کی گئی ہے؛ alert آپ کے Gmail inbox میں موصول ہوگا۔ یہ براہِ راست Gmail password استعمال نہیں کرتی۔

1. https://resend.com پر account بنائیں اور sending domain verify کریں۔ Resend کی موجودہ ہدایات کے مطابق sender address configure کریں۔
2. Supabase CLI سے function deploy کریں:
   `supabase functions deploy send-alerts`
3. Supabase Edge Functions → Secrets میں یہ secrets محفوظ کریں:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (صرف Edge Function secret؛ browser میں ہرگز نہیں)
   - `RESEND_API_KEY`
   - `ALERT_TO_EMAIL` (وہ Gmail جہاں alerts چاہییں)
   - `ALERT_FROM_EMAIL` (verified sender address)
   - `CRON_SECRET` (ایک لمبا random secret)
4. Function کو scheduler سے روزانہ چلائیں۔ Supabase Cron/pg_cron + pg_net کے ذریعے روزانہ مثلاً صبح 8 بجے Edge Function URL پر POST کریں اور Authorization header میں `Bearer YOUR_CRON_SECRET` بھیجیں۔ Cron setup آپ کے Supabase plan/extensions کے مطابق ہو سکتا ہے۔
5. پہلے function کو دستی طور پر test کریں؛ پھر test medicine کے ساتھ low stock اور expiry alert verify کریں۔

Function low stock اور آئندہ 60 دن میں expiry ہونے والے batches کی اطلاع دیتا ہے۔ موجودہ version ہر scheduled run میں matching alerts بھیجتا ہے؛ alert history/deduplication ابھی شامل نہیں، اس لیے اگر ہر روز یہی batch alert criteria میں رہے تو روزانہ email آ سکتی ہے۔

## 5) احتیاط اور اگلے مرحلے
- Expired stock کو فروخت یا dispense نہ کریں۔ Dashboard alert صرف record-keeping ہے؛ physical package، batch اور expiry لازماً verify کریں۔
- یہ inventory tool ہے، prescription validation یا clinical decision system نہیں۔
- باقاعدہ database backups فعال کریں اور کسی دوسرے admin کو صرف ضرورت کے مطابق access دیں۔
- اگلے مرحلے میں sales/POS، purchase invoices، barcode scanning، supplier ledger، returns، stock adjustment audit log، alert history اور role-based staff access شامل کیے جا سکتے ہیں۔

## فائلیں
- `index.html` — ویب صفحہ
- `styles.css` — Blue/White design
- `app.js` — login اور inventory UI
- `supabase/schema.sql` — database اور Row Level Security
- `supabase/functions/send-alerts/index.ts` — scheduled email alerts
