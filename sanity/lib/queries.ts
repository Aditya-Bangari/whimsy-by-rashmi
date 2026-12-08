const PRODUCT_FIELDS = `
  _id,
  name,
  "slug": slug.current,
  photos,
  price,
  compareAtPrice,
  sizes,
  quantity,
  featured,
  description,
  category->{ name, "slug": slug.current }
`;

export const PRODUCTS_QUERY = `*[_type == "product" && defined(slug.current)]
  | order(featured desc, (quantity == 0) asc, _createdAt desc) { ${PRODUCT_FIELDS} }`;

export const PRODUCT_BY_SLUG_QUERY = `*[_type == "product" && slug.current == $slug][0] { ${PRODUCT_FIELDS} }`;

export const PRODUCT_SLUGS_QUERY = `*[_type == "product" && defined(slug.current)]{ "slug": slug.current }`;

export const CATEGORIES_QUERY = `*[_type == "category"] | order(displayOrder asc) { name, "slug": slug.current }`;

export const SETTINGS_QUERY = `*[_type == "siteSettings"][0] {
  brandName, whatsappNumber, announcement, freeShippingThreshold, deliveryNote
}`;

export const STOCK_QUERY = `*[_type == "product"]{ _id, quantity }`;
