import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PriceBlock } from "./PriceBlock";

describe("PriceBlock", () => {
  it("shows anchor price struck through with percent off", () => {
    render(<PriceBlock price={300} compareAtPrice={499} />);
    expect(screen.getByText("₹499")).toBeInTheDocument();
    expect(screen.getByText("₹499").tagName).toBe("S");
    expect(screen.getByText("₹300")).toBeInTheDocument();
    expect(screen.getByText("−40%")).toBeInTheDocument();
  });

  it("shows only price when no anchor", () => {
    render(<PriceBlock price={349} />);
    expect(screen.getByText("₹349")).toBeInTheDocument();
    expect(screen.queryByText(/−\d+%/)).not.toBeInTheDocument();
  });

  it("ignores anchor not higher than price", () => {
    render(<PriceBlock price={300} compareAtPrice={300} />);
    expect(screen.queryByText(/−\d+%/)).not.toBeInTheDocument();
  });
});
