#!/usr/bin/env node
// Claude Code statusLine: writes this session's context, 5-hour quota, session
// id, name and current model/effort to a cache file for the traveler mod.
// Prints nothing. Reads no credentials.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

// Same rule as cleanText in mods/traveler-agents/lib.js: drop control and
// text-direction characters, collapse whitespace, cap the length.
const text = (v, max) => {
  if (typeof v !== "string") return null;
  const s = v.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, "").replace(/\s+/g, " ").trim();
  return s === "" ? null : [...s].slice(0, max).join("");
};
const name = (v) => text(v, 80);
const model = (v) => text(v, 40);
// Lets other local tools match this terminal to a conversation; never cut, a partial id is wrong.
const sessionId = (v) => (typeof v === "string" && v.length <= 64 && /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(v) ? v : null);
const pct = (v) => (typeof v === "number" && v >= 0 && v <= 100 ? v : null);

const TERMINAL_ID = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
// Background sessions (`claude agents`) have no HC_TERMINAL_ID. The terminal that
// shows one can write its own id to links/<session id>.
function linkedTerminal(session) {
  if (session === null) return "";
  const dir = process.env.TRAVELER_LINKS_DIR
    || join(homedir(), ".config/herdr-app/data/traveler/links");
  try {
    return readFileSync(join(dir, session), "utf8").trim();
  } catch {
    return "";
  }
}

function main() {
  let raw;
  try {
    raw = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return;
  }

  const session = sessionId(raw?.session_id);
  const id = process.env.HC_TERMINAL_ID || linkedTerminal(session);
  if (!TERMINAL_ID.test(id)) return;

  const context = pct(raw?.context_window?.remaining_percentage);
  const used = pct(raw?.rate_limits?.five_hour?.used_percentage);
  const data = {
    updatedAt: Math.floor(Date.now() / 1000),
    contextRemainingPct: context === null ? null : Math.round(context),
    fiveHourRemainingPct: used === null ? null : Math.round(100 - used),
    sessionId: session,
    sessionName: name(raw?.session_name),
    // The model's display name; effort only exists for models that support it.
    model: model(raw?.model?.display_name),
    effort: model(raw?.effort?.level),
  };

  const dir = process.env.TRAVELER_CACHE_DIR
    || join(homedir(), ".config/herdr-app/data/traveler/sessions");
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `.${id}.${process.pid}.tmp`);
  writeFileSync(tmp, JSON.stringify(data), { mode: 0o600 });
  renameSync(tmp, join(dir, `${id}.json`));
}

try {
  main();
} catch {
  // A status line must never disturb the session.
}
