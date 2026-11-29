import { expect, test } from "@playwright/test";

// The backend's data may change, so compare whichever horses are listed first
// on the first two pages.
test("compares two horses selected on different pages", async ({ page }) => {
  const list = page.getByRole("list").first();
  const tray = page.getByRole("region", { name: "Comparison" });

  await page.goto("/horses/");
  const firstRow = list.getByRole("listitem").first();
  const first = await firstRow.getByRole("link").textContent();
  // A click before hydration is lost, so retry until the tray shows the pick.
  await expect(async () => {
    await firstRow.getByRole("checkbox").check();
    await expect(tray).toBeVisible({ timeout: 1000 });
  }).toPass();

  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.getByText("Page 2 of")).toBeVisible();
  const secondRow = list.getByRole("listitem").first();
  const second = await secondRow.getByRole("link").textContent();
  await secondRow.getByRole("checkbox").check();
  await expect(list.getByRole("checkbox").nth(1)).toBeDisabled();

  await page.goBack();
  await expect(page.getByText("Page 1 of")).toBeVisible();
  await expect(firstRow.getByRole("checkbox")).toBeChecked();
  await expect(tray).toContainText(second!);

  await tray.getByRole("link", { name: "Compare" }).click();

  await expect(page).toHaveURL(/\/horses\/compare\?id=[^&]+&id=[^&]+$/);
  await expect(page.getByRole("columnheader")).toHaveText([first!, second!]);
  await expect(page.getByRole("rowheader", { name: "Height" })).toBeVisible();

  await page.goBack();
  await expect(tray).toContainText(first!);
  await expect(tray).toContainText(second!);
});

test("responds 404 when comparing unknown horses", async ({ page }) => {
  const response = await page.goto(
    "/horses/compare?id=00000000-0000-0000-0000-000000000000&id=00000000-0000-0000-0000-000000000001",
  );

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});
