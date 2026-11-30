import { getEnv } from "./env";
export interface SmsProvider { send(phone: string, text: string): Promise<void>; }

/** آداپتور آزمایشی: پیامکی ارسال نمی‌شود. برای سرویس واقعی (مثلاً کاوه‌نگار) یک کلاس جدید با همین اینترفیس بنویسید. */
class MockSms implements SmsProvider {
  async send() { /* عمداً هیچ چیزی ارسال یا لاگ نمی‌شود؛ کد OTP هرگز در لاگ نمی‌آید */ }
}
export function getSmsProvider(): SmsProvider {
  switch (getEnv().SMS_PROVIDER) { default: return new MockSms(); }
}
