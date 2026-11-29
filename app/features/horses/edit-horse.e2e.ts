import { expect, test } from "@playwright/test";

const API_URL = "http://localhost:3016";

// Edit a horse created for this test so parallel tests never see its changes.
test("edits a horse's details", async ({ page, request }) => {
  const created = await request.put(`${API_URL}/horse`, {
    data: { name: "E2E horse", profile: { favouriteFood: "Hay", physical: null } },
  });
  const id: string = await created.json();

  await page.goto(`/horses/${id}`);
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page).toHaveURL(`/horses/${id}/edit`);

  await page.getByLabel("Name").fill("Renamed horse");
  await page.getByLabel("Favourite food").fill("Apples");
  await page.getByLabel("Height (cm)").fill("190.5");
  await page.getByLabel("Weight (kg)").fill("410");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page).toHaveURL(`/horses/${id}`);
  await expect(page.getByRole("heading", { name: "Renamed horse" })).toBeVisible();
  for (const [label, value] of [
    ["Favourite food", "Apples"],
    ["Height", "190.5 cm"],
    ["Weight", "410 kg"],
  ]) {
    await expect(page.getByText(label, { exact: true }).locator("+ dd")).toHaveText(value);
  }
});
