import { defineField, defineType } from "sanity";

export const productType = defineType({
  name: "product",
  title: "Product",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "Link name (tap Generate)",
      type: "slug",
      options: { source: "name" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "photos",
      title: "Photos (1–4)",
      type: "array",
      of: [{ type: "image", options: { hotspot: true } }],
      description: "Tap the crop icon on a photo to set its focus point.",
      validation: (r) => r.required().min(1).max(4),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "category" }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "price",
      title: "Price (₹)",
      type: "number",
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: "compareAtPrice",
      title: "Was-price (₹, optional)",
      type: "number",
      description: "Shown struck through, e.g. ₹499 → ₹300. Leave empty for no discount.",
      validation: (r) =>
        r.custom((was, ctx) => {
          const price = (ctx.document as { price?: number } | undefined)?.price;
          if (was != null && price != null && was <= price) {
            return "Was-price must be higher than the price";
          }
          return true;
        }),
    }),
    defineField({
      name: "sizes",
      title: "Sizes",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      description: "Leave empty for free size / adjustable.",
    }),
    defineField({
      name: "quantity",
      title: "How many do you have?",
      type: "number",
      initialValue: 1,
      description: "0 shows the piece as SOLD (it stays visible).",
      validation: (r) => r.required().min(0),
    }),
    defineField({
      name: "featured",
      title: "Show near the top?",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "description",
      title: "One-line description (optional)",
      type: "text",
      rows: 3,
    }),
  ],
  preview: {
    select: { title: "name", media: "photos.0", quantity: "quantity" },
    prepare({ title, media, quantity }) {
      return {
        title,
        media,
        subtitle: quantity === 0 ? "SOLD" : `${quantity} in stock`,
      };
    },
  },
});
