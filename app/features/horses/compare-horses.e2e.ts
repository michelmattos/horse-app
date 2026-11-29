import { expect, test } from "@playwright/test";

// The backend's data may change, so compare whichever horses are listed first
// on the first two pages.
test("compares two horses selected on different pages", async ({ page }) => {
  await page.goto("/horses/");
  const firstRow = page.getByRole("listitem").first();
  const first = await firstRow.getByRole("link").textContent();
  await firstRow.getByRole("checkbox").click();
  await expect(firstRow.getByRole("checkbox")).toBeChecked();

  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.getByText("Page 2 of")).toBeVisible();
  const secondRow = page.getByRole("list").first().getByRole("listitem").first();
  const second = await secondRow.getByRole("link").textContent();
  await secondRow.getByRole("checkbox").click();
  await expect(secondRow.getByRole("checkbox")).toBeChecked();
  await expect(page.getByRole("list").first().getByRole("checkbox").nth(1)).toBeDisabled();

  await page.getByRole("link", { name: "Compare" }).click();

  await expect(page).toHaveURL(/\/horses\/compare\?id=[^&]+&id=[^&]+$/);
  await expect(page.getByRole("columnheader")).toHaveText([first!, second!]);
  await expect(page.getByRole("rowheader", { name: "Height" })).toBeVisible();

  await page.goBack();
  await expect(page.getByRole("region", { name: "Comparison" })).toContainText(second!);
});

test("responds 404 when comparing unknown horses", async ({ page }) => {
  const response = await page.goto(
    "/horses/compare?id=00000000-0000-0000-0000-000000000000&id=00000000-0000-0000-0000-000000000001",
  );

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});
