import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { mark } from "../src/lib/mark.ts";
const browser = await chromium.launch();
const load = async (path, mime) =>
  "data:" + mime + ";base64," + (await readFile(path)).toString("base64");
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  const font = await load("src/app/fonts/geist.woff2", "font/woff2");
  for (const [slug, heading, subtitle, art] of [
    [
      "portfolio",
      "Prakash<br/>Karekar",
      "Software developer · Bengaluru, India",
      "core/assembled.webp",
    ],
    [
      "rotra-logistics",
      "Rotra<br/>Logistics",
      "Backend & mobile",
      "studies/rotra-logistics.svg",
    ],
    [
      "thetatracker",
      "ThetaTracker",
      "Full-stack development",
      "studies/thetatracker.svg",
    ],
    [
      "certifypro",
      "CertifyPro",
      "Document automation",
      "studies/certifypro.svg",
    ],
    [
      "merlin-hydraulics",
      "Merlin<br/>Hydraulics",
      "Responsive web design",
      "merlin-hydraulics.webp",
    ],
  ]) {
    const home = slug === "portfolio";
    const src = await load(
      "public/" + art,
      art.endsWith("svg") ? "image/svg+xml" : "image/webp",
    );
    await page.setContent(`<!DOCTYPE html><style>
    @font-face{font-family:g;src:url(${font});font-weight:100 900}
    body{margin:0;background:#f5f4ee;color:#151612;font:520 24px g;letter-spacing:-.04em}
    header{margin:44px 56px;display:flex;align-items:center;gap:24px;padding-bottom:28px;border-bottom:1px solid #bbb}
    main{margin:0 56px;display:flex;align-items:center;height:420px;justify-content:space-between}
    h1{font-size:${slug === "thetatracker" ? 84 : home ? 121 : 100}px;line-height:.95;letter-spacing:-.07em;margin:0 0 32px;font-weight:600}
    img{width:${home ? 600 : 515}px;border-radius:10px;${home ? "margin-right:-40px;filter:drop-shadow(0 30px 18px #27190430)" : ""}}
    span{color:#b56437}
    </style><header><svg width="54" height="33" viewBox="0 0 53 32"><path d="${mark}" fill-rule="evenodd"/></svg>${home ? "Behind the screen" : "Prakash Karekar / Selected work"}</header>
    <main><div><h1>${heading}<span>.</span></h1>${subtitle}</div><img src="${src}"/></main>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "public/share/" + slug + ".png" });
  }
} finally {
  await browser.close();
}
