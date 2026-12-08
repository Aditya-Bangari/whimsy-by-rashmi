/**
 * Seed the real catalogue (CSV + photos) using the Sanity CLI login.
 * Usage: npx sanity exec scripts/seed-catalogue.ts --with-user-token
 * Reads scripts/catalogue.csv + scripts/catalogue-photos/.
 * Idempotent: deterministic _ids mean re-runs update rather than duplicate.
 * Also removes the Task-13 sample fixtures (crystal-trio-ring / baguette-band).
 */
import { parse } from "csv-parse/sync";
import { createReadStream, readFileSync } from "node:fs";
import path from "node:path";
import { getCliClient } from "sanity/cli";
import { rowToSeed, type CsvRow, type ProductSeed } from "../lib/import-transform";

const client = getCliClient({ apiVersion: "2026-07-01" });
const csvPath = path.join(process.cwd(), "scripts/catalogue.csv");
const photosDir = path.join(process.cwd(), "scripts/catalogue-photos");

async function main() {
  const rows: CsvRow[] = parse(readFileSync(csvPath, "utf8"), {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
  const seeds: ProductSeed[] = rows.map(rowToSeed);
  console.log(
    `Seeding ${seeds.length} products into ${client.config().projectId}/${client.config().dataset}…`,
  );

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

  // Remove the Task-13 sample fixtures now that the real catalogue exists.
  for (const id of ["product-crystal-trio-ring", "product-baguette-band"]) {
    try {
      await client.delete(id);
      console.log(`Removed fixture ${id}`);
    } catch {
      console.log(`Fixture ${id} not present or still referenced — skipped`);
    }
  }
  // Bands category only held the fixture band.
  try {
    await client.delete("category-bands");
    console.log("Removed fixture category-bands");
  } catch {
    console.log("category-bands not present or still referenced — skipped");
  }

  console.log("Catalogue seed complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
