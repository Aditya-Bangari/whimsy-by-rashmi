const url = process.env.NEXT_PUBLIC_SITE_URL;
if (!url) throw new Error("Missing environment variable: NEXT_PUBLIC_SITE_URL");
export const siteUrl = url;
