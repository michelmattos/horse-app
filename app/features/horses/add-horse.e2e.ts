import { expect, test } from "@playwright/test";

test("adds a horse with only a name from the horse list", async ({ page }) => {
  await page.goto("/horses/");
  await page.getByRole("link", { name: "Add horse" }).click();
  await expect(page).toHaveURL("/horses/add");

  await page.getByLabel("Name", { exact: true }).fill("Added horse");
  await page.getByRole("button", { name: "Add horse" }).click();

  await expect(page).toHaveURL(/\/horses\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { name: "Added horse" })).toBeVisible();
  for (const label of ["Type", "Favourite food", "Height", "Weight"]) {
    await expect(page.getByText(label, { exact: true }).locator("+ dd")).toHaveText("-");
  }
});
