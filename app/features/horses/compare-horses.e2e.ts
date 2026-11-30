import { expect, test } from "@playwright/test";

const API_URL = "http://localhost:3016";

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

test("shows a picked horse's new name after editing it", async ({ page, request }) => {
  const name = `Pick ${crypto.randomUUID()}`;
  await request.put(`${API_URL}/horse`, { data: { name, profile: {} } });
  const row = page.getByRole("listitem").filter({ hasText: name });
  const tray = page.getByRole("region", { name: "Comparison" });

  // New horses are listed last, and an out-of-range page shows the last one.
  await page.goto("/horses?page=999999");
  await expect(async () => {
    await row.getByRole("checkbox").check();
    await expect(tray).toBeVisible({ timeout: 1000 });
  }).toPass();

  await row.getByRole("link").click();
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByLabel("Name").fill(`${name} renamed`);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name: `${name} renamed` })).toBeVisible();
  await page.getByRole("link", { name: "Back to horses" }).click();

  await expect(tray).toContainText(`${name} renamed`);
});

test("responds 404 when comparing unknown horses", async ({ page }) => {
  const response = await page.goto(
    "/horses/compare?id=00000000-0000-0000-0000-000000000000&id=00000000-0000-0000-0000-000000000001",
  );

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});
