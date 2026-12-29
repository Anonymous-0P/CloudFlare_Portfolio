// Regenerate the launch scene from the same scene used by the live viewer.
// Run with node scripts/render-world.mjs from the project root.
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
    "/scene": "src/components/world-model.ts",
    "/lib/destinations": "src/lib/destinations.ts",
    "/data/portfolio": "src/data/portfolio.ts",
    "/lib/mark": "src/lib/mark.ts",
  };
  await page.route("http://studio.test/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: '<script type="importmap">{"imports":{"three":"/three.module.js","@/":"/"}}</script>',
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
    const { WebGLRenderer, PCFSoftShadowMap } = await import("three");
    const { buildWorld } = await import("/scene");
    const renderer = new WebGLRenderer({ antialias: true });
    const { scene, camera, view } = buildWorld(false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    window.render = (i) => {
      renderer.setSize(i ? 720 : 1248, i ? 720 : 1248);
      view(1, 0, 0, 0);
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL().split(",")[1];
    };
  });
  for (const i of [0, 1]) {
    const img = await page.evaluate((i) => window.render(i), i);
    await sharp(Buffer.from(img, "base64"))
      .webp({ quality: 86 })
      .toFile(i ? "public/core/launch-mobile.webp" : "public/core/launch.webp");
  }
} finally {
  await browser.close();
}
