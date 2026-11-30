# Shop-in-a-Link — فاز ۲ (احراز هویت)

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

## فاز ۲
ورود، ثبت‌نام، بازیابی رمز (لینک در حالت توسعه در کنسول چاپ می‌شود؛ ارسال پیامک نیاز به سرویس واقعی دارد)، نشست با کوکی JWT، middleware برای /dashboard و /admin، ثبت رویدادها (AuditLog).
پس از به‌روزرسانی: `npm install && npx prisma migrate dev --name auth`

وضعیت فازها: docs/PHASES.md
