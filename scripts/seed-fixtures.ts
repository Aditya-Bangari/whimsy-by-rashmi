/**
 * Seed the fixture catalogue using the Sanity CLI login (no write token needed).
 * Usage: npx sanity exec scripts/seed-fixtures.ts --with-user-token
 * Same upsert semantics as scripts/import.ts — deterministic _ids, safe to re-run.
 */
import { parse } from "csv-parse/sync";
import { createReadStream, readFileSync } from "node:fs";
import path from "node:path";
import { getCliClient } from "sanity/cli";
import { rowToSeed, type CsvRow, type ProductSeed } from "../lib/import-transform";

const client = getCliClient({ apiVersion: "2026-07-01" });

const csvPath = path.join(process.cwd(), "scripts/fixtures/sample.csv");
const photosDir = path.join(process.cwd(), "scripts/fixtures/photos");

async function main() {
  const rows: CsvRow[] = parse(readFileSync(csvPath, "utf8"), {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
  const seeds: ProductSeed[] = rows.map(rowToSeed);
  console.log(`Seeding ${seeds.length} products into ${client.config().projectId}/${client.config().dataset}…`);

  const categorySlugs = [...new Set(seeds.map((s) => s.categorySlug))];
  for (const [i, slug] of categorySlugs.entries()) {
    const name = slug.charAt(0).toUpperCase() + slug.slice(1);
    await client.createIfNotExists({
      _id: `category-${slug}`,
      _type: "category",
      name,
      slug: { current: slug },
      displayOrder: (i + 1) * 10,
    });
  }
  console.log(`Categories ensured: ${categorySlugs.join(", ")}`);

  await client.createIfNotExists({
    _id: "siteSettings",
    _type: "siteSettings",
    brandName: "Whimsy by Rashmi",
    whatsappNumber: "919971534065",
    announcement: "Free shipping over ₹499",
    freeShippingThreshold: 499,
    deliveryNote: "Ships in 2–3 days",
  });
  console.log("Site settings ensured.");

  for (const [i, seed] of seeds.entries()) {
    const photoPath = path.join(photosDir, seed.photoFilename);
    const asset = await client.assets.upload(
      "image",
      createReadStream(photoPath),
      { filename: seed.photoFilename },
    );
    const { categorySlug, photoFilename, ...doc } = seed;
    await client.createOrReplace({
      ...doc,
      photos: [
        {
          _type: "image",
          _key: "photo-1",
          asset: { _type: "reference", _ref: asset._id },
        },
      ],
      category: { _type: "reference", _ref: `category-${categorySlug}` },
    });
    console.log(`  [${i + 1}/${seeds.length}] ${seed.name}`);
  }
  console.log("Seed complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
