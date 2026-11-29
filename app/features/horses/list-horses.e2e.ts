import { expect, test } from "@playwright/test";

// The backend's data may change, so only check that a page of horses renders.
test("lists horses from the backend API", async ({ page }) => {
  await page.goto("/horses/");

  await expect(page).toHaveTitle("Horses");
  await expect(page.getByRole("listitem").first()).toBeVisible();
  expect(await page.getByRole("listitem").count()).toBeLessThanOrEqual(10);
});

test("redirects an invalid page to the first page", async ({ page }) => {
  await page.goto("/horses/?page=abc");

  await expect(page).toHaveURL(/\/horses\/$/);
  await expect(page.getByRole("heading", { name: "Horses" })).toBeVisible();
});
