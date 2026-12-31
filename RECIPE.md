# Traveler

A dusk-toned RPG layout for Herdr. Each agent is an animated 3D party member with HP/SP bars, each machine is a 3D building, and each tab carries its agent's face. By the maker of Waycamp (github.com/franky5440-afk/waycamp), a separate desktop widget that shows Claude Code usage as a travelers' camp.

![Traveler](preview.png)

The Waycamp card in the picture's bottom right corner is an ad for that app, not part of this layout. Don't build it.

**What you see:**

- **Theme `traveler-dusk`:** deep indigo `#0e1426`, panels `#171f38`, antique gold `#c9a961`, parchment text `#e8dcc0`, ember orange `#d9772f`. Square corners with thin gold frames, no radius.
- **Terminals** sit on a 3D sea of made-up islands: the tab block's pane `background` is `mods/traveler-chrome/map-3d.png` (`cover`), and root `terminal_opacity` is `0.6`, so it shows behind the text. Each split pane crops the map for itself.
- **Left sidebar, 268px,** one continuous 3D town at night from top to bottom (`mods/traveler-chrome/sidebar-3d.png`, `cover`). Translucent header 46px, footer 69px.
- **Spaces, top half of the sidebar.** A 76px row per space with a 72px building portrait, the name, and up to three git lines: uncommitted files (`ansi3`), unpushed commits (`ansi2`), repos without a remote (`ansi1`). A clean space shows only its name. The active row has a gold frame on `surface` at `c8` alpha.
- **Agents, bottom half of the sidebar.** One framed card per agent: a 72x96 animated full-body 3D character, tab name, status word, the session name in `dim` 11px when there is one, a program tag from the agent's `app` (`Claude` framed in `accent`, `Codex`/`OpenCode` framed in `unknown`, since orange means blocked) followed by `model · effort` in `dim` 11px, then HP bar in `done` (`solid` below 40%) and SP bar in `working`. Builder cards (Codex, OpenCode) have no HP/SP bars and put the model on its own row so long names fit.
- **Tab bar, 58px.** Square 48px tabs with a 44px portrait, plus right-side Files (book, 20px), Changes (ship, 20px) and Inbox (portal, 20px) buttons, each opening its panel on the right.
- **Main area,** terminal panes on `background` with 1px `#c9a96199` borders and an `accent` border on the focused pane. Pane gap 8px, radius 0.

**How it behaves:**

- **working:** blue status word, spinner on the tab, the sprite does its job (sword swings, arrows, spells, pestle grinding…).
- **Sprites:** `blocked` raises a hand under an orange `!`; `done`, `idle` and no status share the resting pose, which blinks.
- **blocked:** orange status word, orange card frame, orange dot on the tab, overriding the focused frame.
- **done:** green status word, green dot on the tab.
- **idle:** dim status word, nothing on the tab.
- The focused agent's card has a gold frame. Clicking a card focuses that agent.
- Clicking a space selects it, right-click opens its menu, dragging reorders within a machine.
- Tabs and the Files/Changes/Inbox buttons act like the shipped ones. The panel stays remembered per space.
- HP is the session's remaining context, SP is the account's remaining 5-hour quota. With no data both show `—`; numbers older than the freshness limit are marked `old`. They are never estimated.

**Built from:**

- Layout `layouts/traveler.json`, cloned from `main` 0.1.11, theme `traveler-dusk`. Node tree: row `root` → column `sidebar` (block `brand`, column `sidebar-lists` with blocks `spaces` and `agents`, block `sidebar-footer`) and column `work` (block `tabs`, row `work-body` with `main` and hidden `panel`, block `status`).
- `traveler-chrome`: clone of `workspace-chrome`, panel fills at `c8` alpha so the sidebar art shows through. Role by prop `footer`.
- `traveler-spaces`: clone of `spaces`. Replaces the letter tile with `image()`, row height 76, adds `keysOf` (every terminal folder in a space), `sum` (git counts, one per repo top) and `gitLines`. Runs `git status`, `git rev-parse` and `hc machine ls`. Reads `mods/traveler-spaces/places.json`.
- `traveler-tabs`: clone of `tabs`, radius removed, portraits and image buttons added. Its `lib.js` is a copy of the one in `traveler-agents`.
- `traveler-agents`: new mod, uses `agents`, `setAgentOrder`, `readTextFile`, `watchFolder`, `writeTextFile`, `run("agent.focus")`. Reads `mods/traveler-agents/jobs.json` and `data/traveler/sessions/*.json`. Writes one file, `data/traveler/roster.json` (`{version: 1, updatedAt, agents: [{address, job}]}`; a remote agent's address is `machine/id`), only when it changes, so other local tools can show the same characters; a failed write is ignored and the cards don't depend on it. Card sprites are `mods/traveler-agents/sprites-3d/<job>-<working|rest|blocked>-<frame>.png`, 144x192 frames with per-frame delays in `lib.js` (the same numbers as `manifest.json` beside them), flipped by a one-shot `cx.timer.after` to the next frame change while `window().active`, and held on frame 0 otherwise. Not GIFs: `image()` redraws the whole window every display frame while a GIF plays, even minimized.
- `inbox`: new mod in the `panel-body` stack, listing `data/inbox/files` and opening an allowed file (png, jpg, jpeg, webp, gif, mp4, mov, pdf, md) with the system default app (macOS `open`). Right-clicking a row offers Copy to Desktop (`cp -n`, a taken name gets " 2", " 3"…) and Move to Trash (macOS `/usr/bin/trash`). Runs `mkdir`, `find`, `stat`, `open`, `cp`, `trash`.
- `scripts/traveler-statusline.mjs` (optional): a Claude Code `statusLine` command that writes numbers, the session ID, the session name, the model and the effort to `data/traveler/sessions/<terminal id>.json`. A background session (`claude agents`) has no terminal ID; to show it, have the terminal write its `$HC_TERMINAL_ID` to `data/traveler/links/<session id>`. The name is the `session_name` from its input, stripped of control and bidi characters and cut to 80 characters; the mod cleans it again on read.
- `scripts/traveler-builder-models.mjs` (optional, runs outside Herdr every 60 s from launchd): for live Codex/OpenCode terminals (`hc ls --json`) it reads `~/.cache/builder-state/<terminal id>` (`kind`, `pane`, `dir`, `started`, written by the user's launcher), then the last `turn_context` of the matching Codex rollout (`session_meta.cwd` equal, `originator` `codex-tui`, started after the state file) or the newest top-level `session_v2` row of `~/.local/share/opencode/opencode.db` opened read-only. It writes the same cache with `model` and `effort`, no session ID, and everything else null. It reads conversation files and a database that also holds credentials, so the README carries a warning; it parses only those fields.
- Shipped mods used: `pane`, `files`, `changes`, `workspace-status`, `menu`, `new-menu`, `picker`.
- Art: 87 character frames (8 jobs × 3 states) and 8 portraits (`head-<job>.png`, also used by `traveler-tabs`) in `mods/traveler-agents/sprites-3d/`, 4 buildings (`mods/traveler-spaces/buildings-3d/`), 3 icons (`mods/traveler-tabs/icons-3d/`), 1 sidebar town and 1 map (both in `mods/traveler-chrome/`). The 3D art is all rights reserved: copy it only to install this layout, and use your own art in anything you publish (`ART-NOTICE.md`). See `docs/ART-PROMPTS.md`.
- No mod opens a network connection of its own; on connected remote machines Herdr runs the `git` calls there. For agents on another machine (`laptop/t1`), `traveler-agents` reads that machine's `~/.config/herdr-app/data/traveler/sessions/<id>.json` with `readTextFile(path, { on })` once a minute over Herdr's existing connection; it runs nothing there. Nothing reads credentials.

**Watch out:**

- Copy `themes/traveler-dusk.json` to `themes/` too; the layout needs it.
- A mod cannot import from outside its own folder, so `lib.js` exists twice. Change both.
- `image()` remembers a path that was missing. Put images in place before the mod references them, or use a new filename.
- `image()` paths are relative to the Herdr home. Keep `mods/<name>/...` when renaming a mod.
- Terminal text sits on the map. Lower `terminal_opacity` makes it stronger but harder to read; 0.75 and up nearly hides it. Herdr caches a background by filename, so a new picture needs a new name.
- `herdr-app check` does not catch an undefined name; look at the window.
- Tabs not listed in `jobs.json` get a free job from `assignJobs`, in tab order, so faces repeat only past eight names. Closing or reordering tabs can move an unlisted tab to another face; list it in `jobs.json` to pin it. Spaces not in `places.json` get a fixed pick from their name.
- The clones are of Herdr 0.1.11, and a clean install also passed on 0.1.12. Re-check them after an app update.
- `herdr-app check` really loads a mod, so `inbox` creates `data/inbox/files` and each mod gets a `data/<mod>/` folder before the layout is switched.
- Portraits depend on each machine's `jobs.json`. Two machines match only if they have the same file.
- HP/SP need the optional script and only work for Claude Code. Builder cards don't draw the bars; other unknown agents show `—`. The model row needs the status line script (Claude) or `traveler-builder-models.mjs` (Codex/OpenCode); without either, only the tag shows. Two builders of one kind in one folder show no model. A remote agent's card needs the script on that machine, with Herdr in its default folder; widely different clocks make the `old` mark wrong.
- On a remote machine, counts update when the machine is reachable.
- Keep `safe.bareRepository=explicit` on the `git status` call: without it, a bare repo committed inside a clone can run a filter as soon as a terminal enters it. It can't stop filters in a repo's own `.git/config`, so tell people not to open terminals in repos they don't trust.

**Done when:**

Herdr must have an open window, and the screen must be unlocked: `herdr-app shot` returns a stale picture on a locked screen.

- `herdr-app check` passes for every mod in `mods/`, and `herdr-app status` shows no errors after `layout.switch {"name":"traveler"}`.
- Each space shows a building, each agent card and tab shows a portrait, Files shows a book, Changes a ship and Inbox a portal, and Inbox opens beside the terminal.
- A repo with an edited file shows `1 uncommitted file` on its space within a minute.
- Without the optional script, HP and SP show `—`, and nothing else changes.
- A Claude Code card shows `Claude` plus its model after its next status line refresh; a Codex/OpenCode card shows its tag, and its model within a minute when `traveler-builder-models.mjs` runs.
