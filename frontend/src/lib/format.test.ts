import { describe, expect, it } from "vitest";
import { formatMoney, statusClass } from "./format";

describe("format helpers", () => {
  it("formats money with currency symbol and code", () => {
    expect(formatMoney(2180, "AU$", "AUD")).toBe("AU$2,180.00 AUD");
  });

  it("returns a stable status class", () => {
    expect(statusClass("Overdue")).toBe("status-badge status-overdue");
  });
});
