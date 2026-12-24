# مصاريفي المحل

نسخة من «مصاريفي» مخصّصة لمحل: درج كاش، سحوبات بالاسم، موظفين ورواتب، وديون عملاء (ل.س و$).

- الموقع: https://masareef-mizan.pages.dev (مشروع Pages: `masareef-mizan`)
- `public/`: التطبيق (ملف HTML واحد). البيانات بالجهاز (localStorage `mizan.v1`).
- `sync/`: خادم المزامنة `masareef-mizan-sync` (Durable Object). بيشوف نص مشفّر فقط.
- الاختبار: `node tests/app.test.js` محلياً، أو مع رابط الموقع ليفحص المزامنة كمان.
- النشر: `./deploy.sh`. أول مرة فقط: `npx wrangler@4 pages project create masareef-mizan --production-branch main --force`.

النسخة الأصلية (`masareef`) مشروع مستقل، وما بينلمس من هون.
