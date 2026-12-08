import { defineField, defineType } from "sanity";

export const siteSettingsType = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  fields: [
    defineField({
      name: "brandName",
      title: "Brand name",
      type: "string",
      initialValue: "Whimsy by Rashmi",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number (with country code, digits only)",
      type: "string",
      description: "Example: 919971534065",
      validation: (r) =>
        r.required().regex(/^\d{10,15}$/, { name: "digits only, 10–15 long" }),
    }),
    defineField({
      name: "announcement",
      title: "Announcement bar text",
      type: "string",
    }),
    defineField({
      name: "freeShippingThreshold",
      title: "Free shipping over (₹)",
      type: "number",
    }),
    defineField({
      name: "deliveryNote",
      title: "Delivery note (shown on products)",
      type: "string",
      initialValue: "Ships in 2–3 days",
    }),
  ],
});
