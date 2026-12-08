import { describe, expect, it } from "vitest";
import { scarcityFor } from "./scarcity";

describe("scarcityFor", () => {
  it("0 is sold", () => expect(scarcityFor(0)).toEqual({ kind: "sold" }));
  it("1 is last-one", () =>
    expect(scarcityFor(1)).toEqual({ kind: "last-one" }));
  it("2 and 3 are n-left", () => {
    expect(scarcityFor(2)).toEqual({ kind: "n-left", n: 2 });
    expect(scarcityFor(3)).toEqual({ kind: "n-left", n: 3 });
  });
  it("4+ is none — silence keeps badges meaningful", () => {
    expect(scarcityFor(4)).toEqual({ kind: "none" });
    expect(scarcityFor(50)).toEqual({ kind: "none" });
  });
});
