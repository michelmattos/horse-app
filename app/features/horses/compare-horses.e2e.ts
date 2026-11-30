import { expect, test } from "@playwright/test";

const API_URL = "http://localhost:3016";

// The backend's data may change, so compare whichever horses are listed first
// on pages 1 and 2, creating horses until there is a second page.
test("compares two horses picked across pages", async ({ page, request }) => {
  const response = await request.get(`${API_URL}/horse`);
  const horses: unknown[] = await response.json();
  for (let count = horses.length; count < 12; count++) {
    await request.put(`${API_URL}/horse`, {
      data: { name: "E2E horse", profile: {} },
    });
  }
  const rows = page.getByRole("list").first().getByRole("listitem");
  const compare = page.getByRole("button", { name: "Compare" });

  // The server-rendered checkboxes ignore clicks until React has loaded and
  // taken over the page, so wait for its scripts to finish loading first.
  await page.goto("/horses/", { waitUntil: "networkidle" });
  const first = await rows.nth(0).getByRole("link").textContent();
  await rows.nth(0).getByRole("checkbox").check();
  await expect(page.getByText("1 of 2 horses selected")).toBeVisible();
  await expect(compare).toBeDisabled();

  await page.getByRole("button", { name: "Clear" }).click();
  await expect(rows.nth(0).getByRole("checkbox")).not.toBeChecked();
  await expect(compare).toBeHidden();

  await rows.nth(0).getByRole("checkbox").check();
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.getByText(/^Page 2 of/)).toBeVisible();
  const second = await rows.nth(0).getByRole("link").textContent();
  await rows.nth(0).getByRole("checkbox").check();
  await expect(rows.nth(1).getByRole("checkbox")).toBeDisabled();

  await page.getByRole("link", { name: "Compare" }).click();

  await expect(page).toHaveURL(/\/horses\/compare\?id=[^&]+&id=[^&]+$/);
  await expect(page.getByRole("columnheader")).toHaveText([first!, second!]);
  await expect(page.getByRole("rowheader", { name: "Height" })).toBeVisible();

  await page.goBack();
  await expect(page.getByText(/^Page 2 of/)).toBeVisible();
  await expect(page.getByText(/horses selected/)).toBeHidden();
});

test("responds 404 when comparing unknown horses", async ({ page }) => {
  const response = await page.goto(
    "/horses/compare?id=00000000-0000-0000-0000-000000000000&id=00000000-0000-0000-0000-000000000001",
  );

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});
