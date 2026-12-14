// Moonlit Reel — The Night Market Catch (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html, no library, no network request).
// This program hands it in: it copies game/ and screenshots/ to /output and
// writes /output/dossier.json with buildDossier from the vendored make.fun
// library, exactly as the kit's starter does. Outside the grader's
// container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's own caps: 3-4 screenshots of at most 256 KiB each, the game
// tree bounded in files, bytes and path length, dossier text bounded.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  if (!existsSync(join(here, "game", "index.html"))) {
    throw new Error("game/index.html is missing beside main.ts");
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, "game"), join(out, "game"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  if (existsSync(join(here, "screenshots"))) {
    cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
  }
  try {
    writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error("dossier refused:", err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log("Moonlit Reel handed in: game/, screenshots/ and dossier.json are in " + out);
}

main();
