# راهنمای استقرار روی Vercel
**وضعیت: این راهنما نوشته شده ولی هیچ‌یک از مراحل آن واقعاً اجرا و آزمایش نشده است.** قبل از انتشار عمومی، یک بار کامل آن را روی محیط Preview/Staging اجرا کنید.

## ۰. پیش‌نیازها (حساب و تصمیم‌های انسانی)
حساب GitHub و Vercel، سرویس PostgreSQL مدیریت‌شده (دارای pooler و پشتیبان‌گیری)، Vercel Blob، دامنه، سرویس پیامک واقعی، حساب درگاه پرداخت (اگر آنلاین می‌خواهید). فهرست کامل: `PRODUCTION_CHECKLIST.md`. **تصمیم‌های بازِ مهم** (دسترسی Vercel برای کاربران ایرانی، تسویه پرداخت آنلاین، بازبینی حقوقی) را اول ببندید.

## ۱. دیتابیس
- یک PostgreSQL بسازید (ترجیحاً نزدیک به کاربران و کارکرد Vercel). دو آدرس لازم است: **pooled** برای برنامه (`DATABASE_URL`، معمولاً با `?pgbouncer=true&connection_limit=1`) و **مستقیم** برای migration (`DIRECT_URL`).
- پشتیبان‌گیری خودکار/PITR را روشن کنید (`BACKUP_RESTORE.md`).

## ۲. Migration
اسکیمای فعلی بدون پوشه `prisma/migrations` تحویل شده است. یک‌بار روی سیستم توسعه:
```bash
npx prisma migrate dev --name init     # پوشه prisma/migrations ساخته می‌شود؛ آن را کامیت کنید
```
سپس روی production همیشه فقط `npx prisma migrate deploy` (دستی یا با workflow «Migrate production DB» پس از تأیید). `db push` فقط برای دیتابیس آزمایشی CI است.

## ۳. راه‌اندازی اولیه production (بدون داده نمایشی)
```bash
DATABASE_URL=... DIRECT_URL=... ADMIN_PHONE=09xxxxxxxxx npm run db:bootstrap
```
پلن‌ها و مدیر اول ساخته می‌شود. پلن‌های پولی غیرفعال و بدون قیمت‌اند؛ قیمت واقعی را در `/admin/plans` بدهید. **`npm run db:seed` را روی production اجرا نکنید** (اسکریپت هم خارج از localhost امتناع می‌کند).

## ۴. پروژه Vercel
Import از GitHub؛ Framework = Next.js؛ Build Command = `npm run vercel-build` (پیش‌فرض Vercel هم کافی است). متغیرها (Production و Preview جدا):

| متغیر | مقدار / توضیح |
|---|---|
| `DATABASE_URL` / `DIRECT_URL` | آدرس pooled / مستقیم |
| `APP_URL` | آدرس نهایی با https (برای کال‌بک پرداخت و sitemap) |
| `AUTH_SECRET` | `openssl rand -hex 32` (هرگز در گیت نگذارید) |
| `STORAGE_PROVIDER` | `blob` |
| `BLOB_READ_WRITE_TOKEN` | از Vercel Blob |
| `SMS_PROVIDER` | فعلاً فقط `mock` پیاده شده؛ آداپتور واقعی لازم است (checklist) |
| `OTP_DEBUG_SHOW_CODE` | `false` (در production مقدار true خطای راه‌اندازی می‌دهد) |
| `PAYMENT_MODE` / `ZARINPAL_MERCHANT_ID` | `live` + کد پذیرنده؛ بدون آن فقط کارت‌به‌کارت |
| `CRON_SECRET` | رشته تصادفی ≥۱۶ کاراکتر؛ Vercel آن را به‌صورت Bearer به Cron می‌فرستد |
| `ORDER_EXPIRY_HOURS` | پیش‌فرض ۷۲ |
`DISABLE_RATE_LIMIT` را در production **هرگز** تنظیم نکنید (خطای راه‌اندازی می‌دهد).

## ۵. دامنه
دامنه را به پروژه وصل کنید، HTTPS خودکار، `APP_URL` را به همان آدرس تنظیم و redeploy کنید. در درگاه پرداخت آدرس بازگشت `APP_URL/api/pay/callback` باید مجاز باشد.

## ۶. Cron
`vercel.json` روزانه `/api/cron/subscriptions` را صدا می‌زند (انقضای اشتراک، لغو سفارش‌های پرداخت‌نشده، پاکسازی نشست/OTP/سبد/rate-limit). بعد از استقرار دستی بررسی کنید:
`curl -H "Authorization: Bearer $CRON_SECRET" https://دامنه/api/cron/subscriptions` ← JSON با شمارنده‌ها.

## ۷. تست دود پس از استقرار
`/api/health` = `{"status":"ok"}` · صفحه اصلی و `/pricing` · ورود با OTP واقعی (نیاز به SMS واقعی) · ساخت فروشگاه و محصول و تصویر (Blob) · سفارش مهمان کارت‌به‌کارت و رسید · (در صورت live) یک پرداخت آنلاین واقعی با مبلغ کم · `/sitemap.xml` و `/robots.txt` · نصب PWA روی موبایل.

## ۸. پایش
Vercel Logs و Alerts، پایش بیرونی `/api/health` (UptimeRobot مشابه)، هشدار فضای/اتصال دیتابیس، (اختیاری) Sentry برای خطاها. پیشنهاد: هشدار روی افزایش ۴۲۹/۵۰۰ و خطای verify درگاه.

## ۹. بازگشت (Rollback)
برنامه: در Vercel استقرار قبلی را Promote کنید. دیتابیس: migrationها باید سازگار با نسخه قبل باشند (expand → deploy → contract)؛ بازگشت دیتابیس فقط از پشتیبان/PITR (`BACKUP_RESTORE.md`).
