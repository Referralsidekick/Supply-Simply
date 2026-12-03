import { expect, test } from "@playwright/test";

test("home shows Supply Simply and Landscaper's Depot", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Supply Simply").first()).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Landscaper's Depot" }),
  ).toBeVisible();
});
