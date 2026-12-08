import { describe, expect, it } from "vitest";
import { formatINR } from "./format";

describe("formatINR", () => {
  it("formats without decimals", () => {
    expect(formatINR(300)).toBe("₹300");
  });
  it("uses en-IN grouping", () => {
    expect(formatINR(1299)).toBe("₹1,299");
    expect(formatINR(125000)).toBe("₹1,25,000");
  });
});
