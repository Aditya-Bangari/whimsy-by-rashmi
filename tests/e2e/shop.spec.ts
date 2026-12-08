import { expect, test } from "@playwright/test";

test("browse → add to bag → WhatsApp checkout link", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("WHIMSY")).toBeVisible();

  // Open a real catalogue product's page (free-size ring)
  await page.getByText("Spiral Conch Ring").first().click();
  await expect(page).toHaveURL(/\/product\/spiral-conch-ring/);

  // Free size — no size picker gate, add straight away
  const addButton = page.getByRole("button", { name: "Add to bag" });
  await expect(addButton).toBeEnabled();
  await addButton.click();

  // Bag: checkout link points at wa.me with the order encoded
  await page.goto("/bag");
  const href = await page
    .getByRole("link", { name: /order on whatsapp/i })
    .getAttribute("href");
  expect(href).toContain("https://wa.me/919971534065?text=");
  expect(decodeURIComponent(href!)).toContain("Spiral Conch Ring (free size)");
  expect(decodeURIComponent(href!)).toContain("Total: ₹289");
});
