// Regenerate the transparent posters from the same scene used by the live viewer.
// Run with node scripts/render-core.mjs from the project root.
import { chromium } from "@playwright/test";
import ts from "typescript";
import sharp from "sharp";
import { readFile, mkdir } from "node:fs/promises";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  await mkdir("public/core", { recursive: true });
  const page = await browser.newPage();
  const sources = {
    "/scene": "src/components/processor.ts",
    "/lib/mark": "src/lib/mark.ts",
  };
  await page.route("http://studio.test/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: '<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>',
      });
    if (sources[path]) {
      const code = await readFile(sources[path], "utf8");
      return route.fulfill({
        contentType: "text/javascript",
        body: ts.transpile(code, {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
        }),
      });
    }
    if (["/three.module.js", "/three.core.js"].includes(path))
      return route.fulfill({
        path: "node_modules/three/build" + path,
        contentType: "text/javascript",
      });
    return route.abort();
  });
  await page.goto("http://studio.test");
  await page.evaluate(async () => {
    const { WebGLRenderer } = await import("three");
    const { assembly } = await import("/scene");
    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    const { scene, camera, pose } = assembly(false);
    renderer.setSize(1800, 1500);
    window.render = (i) => {
      pose(
        i >= 0 ? 1 : 0,
        Array.from({ length: 6 }, (_, k) => Number(k === i)),
      );
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL().split(",")[1];
    };
  });
  for (let i = -1; i < 6; i++) {
    const image = await page.evaluate((i) => window.render(i), i);
    if (i === -1)
      await sharp(Buffer.from(image, "base64"))
        .resize(648)
        .webp({ quality: 88 })
        .toFile("public/core/small.webp");
    const name = i === -1 ? "assembled" : "layer-" + (i + 1);
    await sharp(Buffer.from(image, "base64"))
      .resize(i === -1 ? 1296 : 864)
      .webp({ quality: i === -1 ? 94 : 87 })
      .toFile("public/core/" + name + ".webp");
  }
} finally {
  await browser.close();
}
