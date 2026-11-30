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

  // Compare by link (horse id), as parallel tests may rename these horses.
  await page.goto("/horses/");
  const first = await rows.nth(0).getByRole("link").getAttribute("href");
  await rows.nth(0).getByRole("checkbox").check();
  await expect(page.getByText("1 of 2 selected")).toBeVisible();

  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.getByText(/^Page 2 of/)).toBeVisible();
  const second = await rows.nth(0).getByRole("link").getAttribute("href");
  await rows.nth(0).getByRole("checkbox").check();

  await page.getByRole("link", { name: "Compare" }).click();

  const headers = page.getByRole("columnheader").getByRole("link");
  await expect(headers.nth(0)).toHaveAttribute("href", first!);
  await expect(headers.nth(1)).toHaveAttribute("href", second!);

  await page.goBack();
  await expect(page.getByText(/^Page 2 of/)).toBeVisible();
  await expect(page.getByText(/ of 2 selected/)).toBeHidden();
});

test("responds 404 when comparing unknown horses", async ({ page }) => {
  const response = await page.goto(
    "/horses/compare/00000000-0000-0000-0000-000000000000/00000000-0000-0000-0000-000000000001",
  );

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});
