// Package only the static site. Keep locally supplied design references out of the release.
import { readdir, mkdir } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

const files = (await readdir("out", { recursive: true, withFileTypes: true }))
  .filter((file) => file.isFile())
  .map((file) =>
    path
      .relative("out", path.join(file.parentPath, file.name))
      .replaceAll("\\", "/"),
  )
  .filter(
    (file) =>
      !/^(references|threejs-cpu-portfolio-starter|project-thumbnails)\/|^og\.(svg|png)$/.test(
        file,
      ),
  );
if (!files.includes("index.html") || !files.includes("Prakash-Karekar.pdf"))
  throw Error("Build the portfolio first.");
await mkdir("review", { recursive: true });
const result = spawnSync(
  "tar",
  [
    "-a",
    "-cf",
    path.resolve("review/Prakash-Karekar-site.zip"),
    "-C",
    path.resolve("out"),
    "-T",
    "-",
  ],
  { input: files.join("\n") + "\n", encoding: "utf-8" },
);
if (result.status !== 0)
  throw Error(result.stderr || "Could not package with bsdtar.");
console.log("Packaged " + files.length + " files");
