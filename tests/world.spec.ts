import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { destinations } from "../src/lib/destinations";

test("launch, drive, map travel, case study, session return and WebGL loss", async ({
  page,
}) => {
  test.setTimeout(100000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const dialog = page.locator(".world");
  await expect(dialog).toBeVisible();
  const launch = page.locator(".start-drive");
  await expect(launch).toBeEnabled({ timeout: 15000 });
  await launch.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/WASD/)).toBeVisible();
  await page.waitForTimeout(1600);
  const marker = page.locator(".radar>circle");
  const initial = Number(await marker.getAttribute("cx"));
  await page.keyboard.down("w");
  await expect
    .poll(async () => Number(await marker.getAttribute("cx")))
    .toBeGreaterThan(initial + 2);
  await page.keyboard.up("w");
  await page.getByRole("button", { name: "Reset rover" }).click();
  await expect(marker).toHaveAttribute("cx", "75");
  for (const d of destinations) {
    await page.getByRole("button", { name: "Map", exact: true }).click();
    await dialog.getByRole("button", { name: new RegExp(d.name) }).click();
    await expect(page.locator(".destination h2")).toHaveText(d.name);
    await expect(page.locator(".destination a")).toHaveAttribute(
      "href",
      d.href,
    );
  }
  await page.getByRole("button", { name: "Map", exact: true }).click();
  await dialog.getByRole("button", { name: /CertifyPro/ }).click();
  await dialog.getByRole("link", { name: /Case study/ }).click();
  await expect(page).toHaveURL(/work\/certifypro\//);
  await expect(page.locator(".case-numbers")).toContainText("10,000+");
  await page.getByText("All selected work").click();
  await expect(page).toHaveURL(/#work$/);
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: "Play in 3D" }).click();
  await launch.click();
  await expect(page.locator(".world.loaded")).toBeVisible({ timeout: 15000 });
  await page.locator(".world canvas").dispatchEvent("webglcontextlost");
  await expect(dialog).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("mobile start shortcut, game controls and direct contact", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 360, height: 760 },
    hasTouch: true,
  });
  await page.goto("/");
  await page.getByRole("button", { name: "View portfolio" }).tap();
  await expect(page.locator(".world")).toHaveCount(0);
  await page.getByRole("button", { name: "Play in 3D" }).tap();
  await page.locator(".start-drive").tap({ timeout: 15000 });
  await page.getByRole("button", { name: "Drive up" }).tap();
  await page.getByRole("button", { name: "Map", exact: true }).tap();
  await page.getByRole("button", { name: /Contact/ }).tap();
  await page.locator(".destination a").tap();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#address")).toBeInViewport();
  await page.close();
});
test("list and gallery, native scrolling, modal focus restoration, request and clipboard", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#work");
  const feature = page.locator(".project-thumbnail");
  await feature.hover();
  const y = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 150);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y + 80);
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.locator(".case-link")).toHaveCount(4);
  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await page
    .getByRole("button", { name: /Rotra Logistics/ })
    .first()
    .focus();
  await page.keyboard.press("ArrowRight");
  const preview = page.getByRole("button", { name: "Preview ThetaTracker" });
  await preview.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("ThetaTracker");
  await page.keyboard.press("Escape");
  await expect(preview).toBeFocused();
  await page.getByRole("button", { name: "Run request" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("API accepts", {
    timeout: 4000,
  });
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "prakashkarekar4@gmail.com",
  );
  await expect(page.locator("a[download]")).toHaveAttribute(
    "href",
    "/Prakash-Karekar.pdf",
  );
});
test("first visit and each case pass automated WCAG checks", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const url of ["/", ...destinations.slice(0, 4).map((d) => d.href)]) {
    await page.goto(url);
    if (url === "/")
      await expect(page.locator(".world")).toBeVisible({ timeout: 15000 });
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      result.violations.map((v) => [
        v.id,
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ]),
      url,
    ).toEqual([]);
  }
});

test("every project has a canonical, social preview, live link and next project", async ({
  page,
  request,
}) => {
  for (const [i, d] of destinations.slice(0, 4).entries()) {
    await page.goto(d.href);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(d.href + "$"),
    );
    const image = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    const response = await request.get(new URL(image!).pathname);
    expect(response.ok()).toBeTruthy();
    await expect(page.locator(".next-project a")).toHaveAttribute(
      "href",
      destinations[(i + 1) % 4].href,
    );
    await expect(
      page.getByRole("link", { name: "Visit live website" }),
    ).toHaveAttribute("href", /^https:\/\//);
  }
  const resume = await request.get("/Prakash-Karekar.pdf");
  expect((await resume.body()).subarray(0, 4).toString()).toBe("%PDF");
});
