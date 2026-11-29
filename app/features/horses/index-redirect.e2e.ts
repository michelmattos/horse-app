import { expect, test } from "@playwright/test";

test("redirects the root URL to the horse list", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/horses$/);
  await expect(page.getByRole("heading", { name: "Horses" })).toBeVisible();
});
