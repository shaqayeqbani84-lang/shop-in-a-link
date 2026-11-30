# راهنمای راه‌اندازی فاز ۱
**وضعیت: کد نوشته شده ولی هنوز نصب، لینت، تایپ‌چک، تست و build اجرا نشده است** (محیط ساخت اینترنت نداشت). اولین اجرای شما این‌ها را می‌سنجد.

## پیش‌نیاز
Node.js 20+ ، PostgreSQL 14+

## دستورها
```bash
npm install
cp .env.example .env          # DATABASE_URL و APP_URL را تنظیم کنید
npx prisma migrate dev --name init
npm run db:seed
npm run lint && npm run typecheck && npm test
npm run dev                   # http://localhost:3000
npm run build && npm start    # نسخه production
```
## متغیرهای محیطی
`DATABASE_URL`، `APP_URL` ضروری‌اند. `SMS_PROVIDER=mock`. `OTP_DEBUG_SHOW_CODE` در production باید false بماند. بقیه (Redis، Blob، زرین‌پال) برای فازهای بعد است.

## آنچه در این فاز هست
- پایه Next.js/TypeScript/Tailwind، فونت Vazirmatn، RTL، توکن‌های رنگ (کرم/قهوه‌ای)
- کامپوننت‌ها: دکمه، فیلد، هشدار، کارت، نشان، اسپینر/اسکلت، حالت خالی، اعلان (toast)، قالب پنل با منوی موبایل
- صفحه اصلی تأییدشده، صفحه‌های ورود/ثبت‌نام (رابط OTP)، داشبورد نمونه، 404، خطا، آفلاین
- PWA: manifest، آیکون، service worker با کش فقط فایل‌های ثابت (صفحه‌ها، API و پنل هرگز کش نمی‌شوند)
- `/api/health` بدون اطلاعات حساس؛ اعتبارسنجی ENV؛ هدرهای امنیتی پایه
- Seed و اسکیمای Prisma (بدون رمز عبور)

## هنوز کار نمی‌کند (عمداً)
- ورود/ثبت‌نام: API پیام «در فاز ۲ فعال می‌شود» (۵۰۱) می‌دهد
- لینک‌های `/features`، `/pricing`، `/help`، `/support`، `/terms`، `/privacy` تا فاز ۷ صفحه ندارند و 404 می‌دهند
- CSP کامل و محدودسازی نرخ با Redis: فاز ۲ و ۷
- فایل migration هنوز تولید نشده؛ دستور بالا آن را می‌سازد (آن را در git کامیت کنید)

## نیاز به حساب بیرونی (فازهای بعد)
دیتابیس مدیریت‌شده، Redis، ذخیره‌ساز فایل، سرویس پیامک، درگاه پرداخت، حساب Vercel.
