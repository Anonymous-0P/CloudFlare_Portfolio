import { expect, test } from "@playwright/test";

test("scroll animations survive deep-link reloads and responsive reinitialization", async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 960 });

  for (const id of ["systems", "contact"]) {
    await page.goto(`/#${id}`);
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
    await expect
      .poll(() =>
        page.locator(`#${id}`).evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const expected =
            el.id === "contact" ? Math.max(88, innerHeight - rect.height) : 88;
          return Math.abs(rect.top - expected);
        }),
      )
      .toBeLessThan(5);
    await page.reload();
    await expect(page.locator("h1")).toContainText("BUILDING");
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
    await expect
      .poll(() =>
        page.locator(`#${id}`).evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const expected =
            el.id === "contact" ? Math.max(88, innerHeight - rect.height) : 88;
          return Math.abs(rect.top - expected);
        }),
      )
      .toBeLessThan(5);
    expect(errors).toEqual([]);
  }

  await page.setViewportSize({ width: 900, height: 960 });
  await expect(page.locator("html")).not.toHaveClass(/gsap-smooth/);
  await page.setViewportSize({ width: 1440, height: 960 });
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/gsap-smooth/);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");

  await page.locator('.nav-links a[href="/#work"]').click();
  await expect
    .poll(() =>
      page
        .locator("#work")
        .evaluate((el) => Math.abs(el.getBoundingClientRect().top - 88)),
    )
    .toBeLessThan(5);
  const preview = page.locator(".project-visual img").first();
  await expect(preview).toBeVisible();
  await expect
    .poll(() => preview.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
