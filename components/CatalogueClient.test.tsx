import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Category, Product } from "@/lib/types";
import { CatalogueClient } from "./CatalogueClient";

vi.mock("next/image", () => ({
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

const p = (over: Partial<Product>): Product => ({
  _id: "x",
  name: "X",
  slug: "x",
  photos: [{ asset: { _ref: "image-x" } }],
  category: { name: "Rings", slug: "rings" },
  price: 300,
  quantity: 5,
  ...over,
});

const products = [
  p({ _id: "1", name: "Crystal Trio Ring", slug: "ring-1" }),
  p({
    _id: "2",
    name: "Baguette Band",
    slug: "band-1",
    category: { name: "Bands", slug: "bands" },
  }),
];
const categories: Category[] = [
  { name: "Rings", slug: "rings" },
  { name: "Bands", slug: "bands" },
];

describe("CatalogueClient", () => {
  it("shows all products by default, filters by tab", async () => {
    render(<CatalogueClient products={products} categories={categories} />);
    expect(screen.getByText("Crystal Trio Ring")).toBeInTheDocument();
    expect(screen.getByText("Baguette Band")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Bands" }));
    expect(screen.queryByText("Crystal Trio Ring")).not.toBeInTheDocument();
    expect(screen.getByText("Baguette Band")).toBeInTheDocument();
  });

  it("search filters by name, case-insensitive", async () => {
    render(<CatalogueClient products={products} categories={categories} />);
    await userEvent.click(screen.getByRole("button", { name: /search/i }));
    await userEvent.type(screen.getByRole("searchbox"), "crystal");
    expect(screen.getByText("Crystal Trio Ring")).toBeInTheDocument();
    expect(screen.queryByText("Baguette Band")).not.toBeInTheDocument();
  });

  it("clears the query when search is closed, so no invisible filter lingers", async () => {
    render(<CatalogueClient products={products} categories={categories} />);
    const search = screen.getByRole("button", { name: /search/i });

    await userEvent.click(search);
    await userEvent.type(screen.getByRole("searchbox"), "crystal");
    expect(screen.queryByText("Baguette Band")).not.toBeInTheDocument();

    await userEvent.click(search);
    expect(screen.getByText("Baguette Band")).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("shows a friendly empty state", async () => {
    render(<CatalogueClient products={products} categories={categories} />);
    await userEvent.click(screen.getByRole("button", { name: /search/i }));
    await userEvent.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText(/nothing sparkly matches/i)).toBeInTheDocument();
  });
});
