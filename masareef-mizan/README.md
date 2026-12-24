# مصاريفي المحل

نسخة من «مصاريفي» مخصّصة لمحل: دخل ومصروف بالليرة، تسعيرات بكبسة وحدة، وجرد حسب الاسم.

- الموقع: https://masareef-mizan.pages.dev (مشروع Pages: `masareef-mizan`)
- `public/`: التطبيق (ملف HTML واحد). البيانات بالجهاز (localStorage `mizan.v1`، ولكل حساب مفتاحه `mizan.v1.<led>`). بيشتغل أوفلاين عبر `sw.js`: مع كل تعديل على الأصول زيد رقم `CACHE`.
- `sync/`: خادم المزامنة `masareef-mizan-sync` (Durable Object). بيشوف نص مشفّر فقط.
- الحساب: رقم هاتف + كلمة سر. من كلمة السر منشتق (PBKDF2) مفتاح دخول ومفتاح تغليف لمفتاح السجل، وكلمة السر ما بتوصل للسيرفر. الـQR بيحمل مفتاح السجل نفسه.
- الاختبار: `node tests/app.test.js` محلياً، أو مع رابط الموقع ليفحص المزامنة كمان.
- العامل: باركود `#worker=` فيه مفتاح مشتق باتجاه واحد من مفتاح المدير ورقم `wk`. بيقدر بس يضيف لصندوق على السيرفر (`/api/inbox`)، وجهاز المدير بيسحبه وبيقبل منه دخل بس. إلغاء الباركود بيسكّر الصندوق وبيزيد `wk`. الاختبار: `node tests/worker.test.js [URL]`.
- التثبيت (ومنه مساعدة شاومي): `node tests/install.test.js [URL]`.
- الوضع العرضي: `node tests/landscape.test.js [URL]`.
- النشر: `./deploy.sh`. أول مرة فقط: `npx wrangler@4 pages project create masareef-mizan --production-branch main --force`.

النسخة الأصلية (`masareef`) مشروع مستقل، وما بينلمس من هون.
