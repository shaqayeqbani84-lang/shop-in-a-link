# معماری
```mermaid
flowchart TB
  Browser[مرورگر / PWA] --> Next[Next.js روی Vercel: صفحات + Route Handlers]
  Next --> PG[(PostgreSQL مدیریت‌شده)]
  Next --> Blob[(ذخیره‌ساز شیء: تصاویر/رسیدها)]
  Next --> Redis[(Redis: محدودیت نرخ)]
  Next --> SMS[آداپتور پیامک]
  Next --> PAY[آداپتور درگاه]
  Cron[Vercel Cron] --> Next
```
## پشته (ADRهای کامل در DECISIONS.md)
Next.js 14 (App Router) + TypeScript، Tailwind، Prisma + PostgreSQL، Zod، Vitest + Playwright. ماژولار: `src/modules/{auth,stores,catalog,orders,payments,admin}` هرکدام با لایه service و اعتبارسنجی؛ Route Handlerها فقط ورودی را به service می‌دهند.
## اصول
منطق و دسترسی فقط سمت سرور؛ هر کوئری فروشنده با `storeId` مالک فیلتر می‌شود؛ هیچ فایل محلی ماندگار نیست؛ کلیدها فقط در ENV.
