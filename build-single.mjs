import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");

function stripModuleBoilerplate(code) {
  return code
    .replace(/^import[\s\S]*?from\s+["'][^"']+["'];\s*$/gm, "")
    .replace(/^export\s+(?=(const|let|var|function|class)\b)/gm, "");
}

const css = read("style.css");
const bodyHtml = read("index.html")
  .match(/<body>([\s\S]*?)<script type="module" src="\.\/main\.js"><\/script>/)[1]
  .trim();

const combinedJs = [
  `import * as THREE from "three";`,
  `import { OrbitControls } from "three/addons/controls/OrbitControls.js";`,
  stripModuleBoilerplate(read("gymData.js")),
  stripModuleBoilerplate(read("scene.js")),
  stripModuleBoilerplate(read("animations.js")),
  stripModuleBoilerplate(read("main.js")),
].join("\n\n");

const standaloneHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="theme-color" content="#0f172a" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Park Gym PPL" />
  <title>3D Outdoor Gym & PPL Workout Visualizer</title>
  <style>
${css}
  </style>
  <script type="importmap">
    {
      "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
      }
    }
  </script>
</head>
<body>
${bodyHtml}
  <script type="module">
${combinedJs}
  </script>
</body>
</html>
`;

const outPath = path.join(__dirname, "outdoor-gym-standalone.html");
fs.writeFileSync(outPath, standaloneHtml, "utf8");
console.log("Built", outPath, `(${(Buffer.byteLength(standaloneHtml) / 1024).toFixed(1)} KB)`);
