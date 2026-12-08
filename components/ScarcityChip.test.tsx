import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScarcityChip } from "./ScarcityChip";

describe("ScarcityChip", () => {
  it("LAST ONE at 1", () => {
    render(<ScarcityChip quantity={1} />);
    expect(screen.getByText("LAST ONE")).toBeInTheDocument();
  });
  it("N LEFT at 2-3", () => {
    render(<ScarcityChip quantity={3} />);
    expect(screen.getByText("3 LEFT")).toBeInTheDocument();
  });
  it("silent at 4+ and at 0 (SOLD is the card's job)", () => {
    const { container: a } = render(<ScarcityChip quantity={4} />);
    const { container: b } = render(<ScarcityChip quantity={0} />);
    expect(a).toBeEmptyDOMElement();
    expect(b).toBeEmptyDOMElement();
  });
});
