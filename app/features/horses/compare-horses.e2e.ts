import { expect, test } from "@playwright/test";

// The backend's data may change, so compare whichever horses are listed first.
test("compares two selected horses", async ({ page }) => {
  const rows = page.getByRole("list").first().getByRole("listitem");
  const tray = page.getByRole("region", { name: "Comparison" });

  await page.goto("/horses/");
  const first = await rows.nth(0).getByRole("link").textContent();
  const second = await rows.nth(1).getByRole("link").textContent();
  // A click before hydration is lost, so retry until the tray shows the pick.
  await expect(async () => {
    await rows.nth(0).getByRole("checkbox").check();
    await expect(tray).toBeVisible({ timeout: 1000 });
  }).toPass();

  await rows.nth(1).getByRole("link").click();
  await expect(page.getByRole("heading", { name: second! })).toBeVisible();
  await page.goBack();
  await expect(rows.nth(0).getByRole("checkbox")).toBeChecked();

  await rows.nth(1).getByRole("checkbox").check();
  await expect(rows.nth(2).getByRole("checkbox")).toBeDisabled();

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
