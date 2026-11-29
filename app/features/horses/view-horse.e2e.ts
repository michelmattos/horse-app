import { expect, test } from "@playwright/test";

// The backend's data may change, so pick whichever horse is listed first.
test("opens a horse's page from the list", async ({ page }) => {
  await page.goto("/horses/");
  const horse = page.getByRole("listitem").first().getByRole("link");
  const name = await horse.textContent();

  await horse.click();

  await expect(page).toHaveURL(/\/horses\/[^/]+$/);
  await expect(page).toHaveTitle(name!);
  await expect(page.getByRole("heading", { name: name! })).toBeVisible();
  await expect(page.getByText("Favourite food")).toBeVisible();
});

test("responds 404 for an unknown horse", async ({ page }) => {
  const response = await page.goto("/horses/00000000-0000-0000-0000-000000000000");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});
