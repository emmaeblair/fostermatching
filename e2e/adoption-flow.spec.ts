import { test, expect, Page } from "@playwright/test";

async function completeOnboarding(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /find your new best friend/i })).toBeVisible();
  await page.getByRole("button", { name: /find my best friend/i }).click();
  await expect(page.getByText(/companion 1 of/i).filter({ visible: true })).toBeVisible();
}

test.describe("AdoptionMatch core flows", () => {
  test("guest onboarding, neutral deck browsing, and end-of-deck state", async ({ page }) => {
    await completeOnboarding(page);

    // Guests see Local Rescues sidebar and do not see "Not My Fit"
    await expect(page.getByText("Local Rescue Partners").filter({ visible: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /not my fit/i })).toHaveCount(0);

    // Step forward through every pet using the neutral Next button
    const nextBtn = page.getByRole("button", { name: "Next companion" });
    while (await nextBtn.isVisible()) {
      await nextBtn.click();
    }

    // Reaches clean end-of-deck message with no Start Over / Review Deck Again button
    await expect(page.getByRole("heading", { name: /no more pets to look through/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /review deck again/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /adjust search radius/i })).toBeVisible();
  });

  test("lazy sign-in on save, saved pet excluded from deck, dashboard profile modal & archive", async ({ page }) => {
    await completeOnboarding(page);

    // Grab the first pet name before saving
    const firstHeading = page.getByRole("heading", { level: 2 }).filter({ hasText: "—" }).first();
    const firstPetText = (await firstHeading.textContent()) ?? "";
    const firstPetName = firstPetText.split("—")[0].trim();

    // Clicking Save & Match as a guest opens contextual Sign In modal
    await page.getByRole("button", { name: /save & match/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("heading", { name: new RegExp(`Sign in to save ${firstPetName}`, "i") })).toBeVisible();

    // Sign in with Google -> closes modal, saves pet, shows signed-in filters & Not My Fit
    await page.getByRole("button", { name: /continue with google/i }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /not my fit/i })).toBeVisible();
    await expect(page.getByText("Pet Attribute Filters").filter({ visible: true })).toBeVisible();

    // Open User Pack Dashboard, verify saved pet appears and opens Profile modal
    await page.getByRole("button", { name: /my pack \(1\)/i }).click();
    await expect(page.getByRole("button", { name: new RegExp(firstPetName, "i") }).first()).toBeVisible();
    await page.getByRole("button", { name: /view profile/i }).first().click();
    await expect(page.getByText("Lifestyle Compatibility Decoder")).toBeVisible();
    await page.getByRole("button", { name: /close/i }).click();

    // Switch to Archive tab and confirm previously saved unavailable pets appear
    await page.getByRole("button", { name: /archive/i }).click();
    await expect(page.getByText("Previously Saved • No Longer Available")).toBeVisible();
    await expect(page.getByText("No longer on shelter site").first()).toBeVisible();
  });

  test("mobile viewport onboarding and filter drawer", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await completeOnboarding(page);

    await page.getByRole("button", { name: /filters/i }).click();
    await expect(page.getByText("Lifestyle Compatibility").filter({ visible: true })).toBeVisible();
    await page.getByRole("button", { name: /show \d+ companions/i }).click();
    await expect(page.getByText(/companion 1 of/i).filter({ visible: true })).toBeVisible();
  });
});
