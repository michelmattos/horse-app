import { expect, test, type APIRequestContext } from "@playwright/test";

const API_URL = "http://localhost:3016";

// Each test edits a horse created for it, so parallel tests never see its changes.
async function createHorse(request: APIRequestContext): Promise<string> {
  const created = await request.put(`${API_URL}/horse`, {
    data: {
      name: "E2E horse",
      profile: { favouriteFood: "Hay", physical: { height: 150, weight: 300 } },
    },
  });
  return created.json();
}

test("edits a horse's details, clearing emptied fields", async ({ page, request }) => {
  const id = await createHorse(request);

  await page.goto(`/horses/${id}`);
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page).toHaveURL(`/horses/${id}/edit`);

  await page.getByLabel("Name").fill("Renamed horse");
  await page.getByLabel("Favourite food").fill("");
  await page.getByLabel("Height (cm)").fill("190.5");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page).toHaveURL(`/horses/${id}`);
  await expect(page.getByRole("heading", { name: "Renamed horse" })).toBeVisible();
  for (const [label, value] of [
    ["Favourite food", "-"],
    ["Height", "190.5 cm"],
    ["Weight", "300 kg"],
  ]) {
    await expect(page.getByText(label, { exact: true }).locator("+ dd")).toHaveText(value);
  }
});

test("shows validation errors as fields are left and doesn't save", async ({ page, request }) => {
  const id = await createHorse(request);
  const posts: string[] = [];
  page.on("request", (sent) => {
    if (sent.method() === "POST") posts.push(sent.url());
  });
  await page.goto(`/horses/${id}/edit`);
  const name = page.getByLabel("Name");

  // Leaving a field only validates once the page has hydrated, so retry until it has.
  await expect(async () => {
    await name.fill("");
    await name.blur();
    await expect(name).toHaveAccessibleDescription("Name is required", { timeout: 500 });
  }).toPass();

  const height = page.getByLabel("Height (cm)");
  await height.fill("180cm");
  await height.blur();
  await expect(height).toHaveAccessibleDescription("Height must be a number");

  const weight = page.getByLabel("Weight (kg)");
  await weight.fill("-5");
  await weight.blur();
  await expect(weight).toHaveAccessibleDescription("Weight must be greater than 0");

  await page.getByRole("button", { name: "Save" }).click();
  // Conform focuses the first invalid field when it blocks a submission.
  await expect(name).toBeFocused();
  expect(posts).toEqual([]);
});
