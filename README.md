# یارخودرو

ذخیره‌سازی: همیشه روی `localStorage` + همگام‌سازی با Cloudflare D1.

## ساختار
- `public/` فایل‌های سایت
- `functions/api/sync.js` API ‏(Pages Function)
- `schema.sql` ساختار جدول D1

## راه‌اندازی
```bash
npm i -g wrangler && wrangler login
wrangler d1 create yarkhodro          # database_id را در wrangler.toml بگذارید
wrangler d1 execute yarkhodro --remote --file=schema.sql
wrangler pages deploy public --project-name yarkhodro
```
اگر بایندینگ بعد از دیپلوی شناخته نشد: Cloudflare Dashboard ← Pages ← پروژه ← Settings ← Bindings ← D1 با نام `DB`.

## تست محلی
```bash
wrangler d1 execute yarkhodro --local --file=schema.sql
wrangler pages dev public
```

## نحوه کار
- هر `save()` اول در localStorage ثبت می‌شود، سپس (با تأخیر ۰٫۸ ثانیه) به D1 فرستاده می‌شود.
- هنگام باز شدن برنامه، نسخه جدیدتر (بر اساس `ts`) برنده است.
- هر دستگاه یک «کد همگام‌سازی» دارد (پروفایل). همان کد را در دستگاه دیگر وارد کنید.
- آفلاین بودن مشکلی ایجاد نمی‌کند؛ با اولین ذخیره یا اتصال مجدد ارسال می‌شود.
