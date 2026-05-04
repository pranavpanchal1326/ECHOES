import { readFileSync } from "fs";
import { join } from "path";
import type { Response } from "express";

export const DEMO_MODE = process.env["DEMO_MODE"] === "true";

function loadResponse(filename: string): unknown {
  const filePath = join(process.cwd(), "DEMO_RESPONSES", filename);
  const raw = readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

export function demoRespond(res: Response, filename: string): boolean {
  if (!DEMO_MODE) return false;
  try {
    const data = loadResponse(filename);
    res.json(data);
    return true;
  } catch {
    res.json({ error: "Demo response not found", file: filename });
    return true;
  }
}
