# Shop-in-a-Link — مرحله ۱ (پایه)

**وضعیت:** کد نوشته شده ولی هنوز نصب، اجرا و تست نشده است (محیط ساخت به اینترنت دسترسی نداشت).

## پیش‌نیازها
Node.js 20+، PostgreSQL 14+

## راه‌اندازی
```bash
npm install
cp .env.example .env        # مقادیر را ویرایش کنید
npx prisma migrate dev --name init
npm run db:seed
npm run dev                 # http://localhost:3000
npm test
```
## Production
```bash
npm run build && npm run db:deploy && npm start
```
## حساب‌های آزمایشی (فقط توسعه — پس از اجرا حتماً رمز را عوض کنید)
- مدیر: 09120000000 / ChangeMe!12345
- فروشنده: 09121111111 / Demo!12345

## مراحل بعد
احراز هویت، پنل فروشنده، فروشگاه عمومی، پرداخت، پنل ادمین.
