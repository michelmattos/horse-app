import { expect, test } from "@playwright/test";

test("adds a horse with only a name from the horse list", async ({ page }) => {
  await page.goto("/horses/");
  await page.getByRole("link", { name: "Add horse" }).click();
  await expect(page).toHaveURL("/horses/add");

  await page.getByLabel("Name").fill("Added horse");
  await page.getByRole("button", { name: "Add horse" }).click();

  await expect(page).toHaveURL(/\/horses\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { name: "Added horse" })).toBeVisible();
  for (const label of ["Type", "Favourite food", "Height", "Weight"]) {
    await expect(page.getByText(label, { exact: true }).locator("+ dd")).toHaveText("-");
  }
});

test("requires a name and doesn't save without one", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (sent) => {
    if (sent.method() === "POST") posts.push(sent.url());
  });
  await page.goto("/horses/add");
  const name = page.getByLabel("Name");

  // Leaving a field only validates once the page has hydrated, so retry until it has.
  await expect(async () => {
    await name.focus();
    await name.blur();
    await expect(name).toHaveAccessibleDescription("Name is required", { timeout: 500 });
  }).toPass();

  await page.getByRole("button", { name: "Add horse" }).click();
  await expect(name).toBeFocused();
  expect(posts).toEqual([]);
});
