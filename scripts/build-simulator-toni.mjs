import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

// Reuse the game's drawing without loading its chat or animation controller.
export function simulatorToni() {
  const window = {};
  const source = new URL("../tarif-toni-robot.js", import.meta.url);
  runInNewContext(readFileSync(source, "utf8"), { window });
  const svg = window.createToniRobot().trim()
    .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace("<defs>", `<style>
        svg { --beam: #51efff; --rim-light: #a8e7ff; }
        .t-smile, .t-rest, .t-holo, .t-sparks { display: none; }
      </style>
      <defs>`);
  return `<!-- Generated from tarif-toni-robot.js by npm run build:simulator-toni -->
${svg}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("../simulator/toni.svg", import.meta.url), simulatorToni());
}
