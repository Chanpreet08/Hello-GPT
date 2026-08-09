import fs from "node:fs/promises";
import path from "node:path";

let cachedSystemPrompt: string | null = null;

export async function getSystemPrompt() {
  if (cachedSystemPrompt) {
    return cachedSystemPrompt;
  }

  cachedSystemPrompt = await fs.readFile(
    path.join(process.cwd(), "features", "ai", "prompts", "system.md"),
    "utf8"
  );

  return cachedSystemPrompt;
}
