import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line jsx-a11y/alt-text
    <img {...props} />
  ),
}));
vi.mock("@/sanity/lib/image", () => ({
  urlFor: () => ({
    width: () => ({
      height: () => ({ fit: () => ({ url: () => "https://cdn.test/x.jpg" }) }),
    }),
  }),
}));

const product: Product = {
  _id: "p1",
  name: "Crystal Trio Ring",
  slug: "crystal-trio-ring",
  photos: [{ asset: { _ref: "image-x" } }],
  category: { name: "Rings", slug: "rings" },
  price: 300,
  compareAtPrice: 499,
  quantity: 2,
};

describe("ProductCard", () => {
  it("links to the product page and shows prices", () => {
    render(<ProductCard product={product} />);
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/product/crystal-trio-ring",
    );
    expect(screen.getByText("₹300")).toBeInTheDocument();
    expect(screen.getByText("2 LEFT")).toBeInTheDocument();
  });

  it("fires quick-add", async () => {
    const onQuickAdd = vi.fn();
    render(<ProductCard product={product} onQuickAdd={onQuickAdd} />);
    await userEvent.click(
      screen.getByRole("button", { name: /add crystal trio ring/i }),
    );
    expect(onQuickAdd).toHaveBeenCalledWith(product);
  });

  it("SOLD state: overlay shown, no quick-add", () => {
    render(
      <ProductCard product={{ ...product, quantity: 0 }} onQuickAdd={vi.fn()} />,
    );
    expect(screen.getByText("SOLD")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
