# جریان داده
## OTP
```mermaid
sequenceDiagram
  participant U as کاربر
  participant API as سرور
  participant DB as دیتابیس
  participant SMS as آداپتور پیامک (Mock)
  U->>API: درخواست کد (موبایل)
  API->>API: نرمال‌سازی + محدودیت نرخ (Redis)
  API->>DB: ذخیره هش کد + انقضا + شمارش تلاش
  API->>SMS: ارسال (Mock: فقط در محیط غیر production نمایش)
  U->>API: ارسال کد
  API->>DB: بررسی هش/انقضا/تلاش‌ها، مصرف کد
  API->>DB: ساخت نشست (هش توکن)
  API-->>U: کوکی HttpOnly
```
## تسویه و پرداخت
```mermaid
sequenceDiagram
  participant C as مشتری
  participant API as سرور
  participant DB as دیتابیس
  participant G as درگاه (ZarinPal)
  C->>API: ثبت سفارش (سبد + آدرس + کلید idempotency)
  API->>DB: قیمت و موجودی از دیتابیس، ساخت Order+Items (snapshot) در تراکنش
  C->>API: شروع پرداخت آنلاین
  API->>G: request (مبلغ از سرور)
  G-->>C: انتقال به درگاه
  G->>API: callback (Authority, Status)
  API->>G: verify
  API->>DB: Payment=PAID فقط یک‌بار، Order=تأیید پرداخت
```
در کارت‌به‌کارت: آپلود رسید ← `Payment=PENDING` ← فروشنده تأیید/رد می‌کند ← لاگ رویداد.
