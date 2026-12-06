# Shop-in-a-Link — نسخه 1.0.0-rc.1 (کاندید انتشار)
**این یک کاندید انتشار است، نه نسخه تأییدشده.** تاکنون هیچ‌یک از `npm install`، lint، typecheck، تست‌های واحد، build، E2E یا اجرای برنامه انجام نشده است. فقط این‌ها اجرا شد: اسکریپت ایستای `audit:routes`، اعتبار JSON فایل‌های پیکربندی، و بررسی ساختاری ساده اسکیمای Prisma.

## محتوا
فاز ۱ پایه و PWA · فاز ۲ OTP و نشست · فاز ۳ فروشگاه و کاتالوگ · فاز ۴ ویترین/سبد/سفارش · فاز ۵ پرداخت و اعلان · فاز ۶ ادمین/تعرفه/گزارش/پشتیبانی · فاز ۷ سخت‌سازی/E2E/استقرار. جزئیات: `docs/PHASE_PLAN.md` و `PHASE_N_SETUP.md`.

## شناخته‌شده‌ها (قبل از انتشار)
همه موارد `PRODUCTION_CHECKLIST.md`؛ به‌ویژه: SMS واقعی، تسویه پرداخت آنلاین و اتصال واقعی زرین‌پال، بازبینی حقوقی، تصمیم میزبانی، تست واقعی همه چیز، تأیید طراحی صفحه‌ها (فقط صفحه اصلی تأیید شده)، استرداد وجه، صفحه‌بندی فهرست‌ها.

## اولین اجرا
```bash
npm install
cp .env.example .env     # AUTH_SECRET بسازید؛ OTP_DEBUG_SHOW_CODE="true" برای توسعه
npx prisma migrate dev --name init
npm run db:seed
npm run audit:routes && npm run lint && npm run typecheck && npm test
npm run dev
npx playwright install chromium && npm run test:e2e
```
خطاهای اولین اجرا را (متن کامل) برای رفع ارسال کنید.
