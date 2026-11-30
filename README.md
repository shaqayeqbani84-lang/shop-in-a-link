# Shop-in-a-Link
فروشگاه‌ساز فارسی برای فروشندگان اینستاگرامی و تلگرامی.

**وضعیت: فاز ۰ (مستندات) تحویل شد.** مستندات در `docs/` است و مرجع‌ها در `docs/reference/`.
کد داخل `src/` «پایه آزمایشی» پیش از فاز ۰ است (نصب و آزمایش نشده) و در فاز ۱ و ۲ با ADRها هماهنگ می‌شود.
برای راه‌اندازی همان پایه: `npm install && cp .env.example .env` سپس `npx prisma migrate dev --name init && npm run db:seed && npm run dev`.
فازها: `docs/PHASE_PLAN.md`
