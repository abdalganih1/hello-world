# مواعيد · نظام حجز مواعيد للعيادات (SaaS)

Worker منفصل (`mawaid`) عن `sammem`، على `clinic.md2.dev`. كل عيادة على `clinic.md2.dev/<slug>/` كتطبيق PWA باسمها وشعارها.

- `worker/index.js`: الـ API، الجلسات، المواعيد، التنبيهات المجدولة (cron كل 5 دقايق)، لوحة صاحب المنصة `/admin`.
- `worker/push.js`: Web Push بدون مكتبات (VAPID + aes128gcm).
- `worker/demo.js`: عيادة الديمو `/demo/`، بترجع لحالتها كل يوم 4 الصبح بتوقيت دمشق.
- `public/`: صفحة التعريف وإنشاء عيادة (`index.html`)، التطبيق (`app.html` + `assets/app.*`)، `assets/sw.js`.
- `schema.sql`: جداول D1 (`mawaid`).

الأدوار: طبيب، سكرتيرة، مريض. الدخول رقم الهاتف + رمز 4 أرقام لكل عيادة، وقفل بعد 5 محاولات غلط (15 دقيقة وبتتضاعف).
بطاقة QR بتحمل رابط فيه رمز عشوائي طويل بيعرّف الحساب بس، وبدها رمز المريض. الملاحظات الطبية للطبيب بس.

نشر: `npx wrangler deploy` من هالمجلد. أسرار: `VAPID_PRIVATE` (JWK)، `ADMIN_KEY`. مخطط القاعدة: `npx wrangler d1 execute mawaid --remote --file schema.sql`.
