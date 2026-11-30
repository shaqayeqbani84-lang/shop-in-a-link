import { describe, it, expect } from "vitest";
import { toFaDigits, toEnDigits, formatToman, isValidIranMobile } from "../src/lib/format";
describe("format", () => {
  it("اعداد فارسی", () => { expect(toFaDigits(1405)).toBe("۱۴۰۵"); expect(toEnDigits("۰۹۱۲")).toBe("0912"); });
  it("تومان", () => { expect(formatToman(1250000)).toBe("۱٬۲۵۰٬۰۰۰ تومان".replace("٬", ",")); });
  it("موبایل", () => { expect(isValidIranMobile("۰۹۱۲۱۱۱۱۱۱۱")).toBe(true); expect(isValidIranMobile("0812")).toBe(false); });
});
