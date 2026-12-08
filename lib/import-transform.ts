export interface CsvRow {
  name: string;
  price: string;
  compareAtPrice?: string;
  category: string;
  sizes?: string;
  quantity: string;
  photo: string;
}

export interface ProductSeed {
  _id: string;
  _type: "product";
  name: string;
  slug: { current: string };
  price: number;
  compareAtPrice?: number;
  sizes?: string[];
  quantity: number;
  categorySlug: string;
  photoFilename: string;
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function rowToSeed(row: CsvRow): ProductSeed {
  const name = row.name?.trim();
  if (!name) throw new Error("Row is missing a name");

  const price = Number(row.price);
  if (!row.price?.trim() || !Number.isFinite(price) || price < 1) {
    throw new Error(`"${name}": price must be a positive number, got "${row.price}"`);
  }

  const quantity = Number(row.quantity);
  if (!row.quantity?.trim() || !Number.isInteger(quantity) || quantity < 0) {
    throw new Error(`"${name}": quantity must be a whole number ≥ 0, got "${row.quantity}"`);
  }

  let compareAtPrice: number | undefined;
  if (row.compareAtPrice?.trim()) {
    compareAtPrice = Number(row.compareAtPrice);
    if (!Number.isFinite(compareAtPrice)) {
      throw new Error(`"${name}": compareAtPrice must be a number`);
    }
    if (compareAtPrice <= price) {
      throw new Error(`"${name}": was-price must be higher than price`);
    }
  }

  if (!row.category?.trim()) throw new Error(`"${name}": missing category`);
  if (!row.photo?.trim()) throw new Error(`"${name}": missing photo filename`);

  const sizes = row.sizes
    ?.split("|")
    .map((s) => s.trim())
    .filter(Boolean);

  const slug = slugify(name);
  return {
    _id: `product-${slug}`,
    _type: "product",
    name,
    slug: { current: slug },
    price,
    ...(compareAtPrice !== undefined ? { compareAtPrice } : {}),
    ...(sizes && sizes.length > 0 ? { sizes } : {}),
    quantity,
    categorySlug: slugify(row.category),
    photoFilename: row.photo.trim(),
  };
}
