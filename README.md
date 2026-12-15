# Inistate Portal kit

Build **Inistate portal pages** with [Claude Code](https://claude.com/claude-code) or [OpenAI Codex](https://developers.openai.com/codex/). Create dashboards your
team opens from Inistate's **Portals** menu, and form pages an activity (such as Create or Approve) opens instead of
its standard form. A dashboard can also take the place of the web app's standard Dashboard. You describe the page in
plain words, your assistant builds and checks it, you try it on your own computer with your workspace's real data, and you
publish it yourself from Inistate's **Settings › Portals**.

Every page opens with each member's own Inistate sign-in, so it shows and does only what that person can already see
and do in Inistate.

## What you need

- **Windows**, with [Google Chrome](https://www.google.com/chrome/),
  [Node.js](https://nodejs.org/) (LTS) and [Git](https://git-scm.com/download/win).
- A **workspace admin** seat in the Inistate workspace you build for.
- **Claude Code** users can connect in [Claude](https://claude.ai/download) under **Settings › Connectors › Browse connectors › Inistate › Connect**.
- **Codex** users need a local session with the Inistate connector or MCP server configured. Check that Codex can find the intended workspace before building.

## Install

Open **Windows PowerShell** and paste these lines one at a time:

```powershell
git clone https://github.com/Inistate/portal-kit.git "$env:USERPROFILE\portal-kit"
```

Choose the installer for your assistant. You can install both independently.

**Claude Code**

```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\portal-kit\kit\install.ps1"
```

**Codex**

```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\portal-kit\codex\install.ps1"
```

The Codex installer copies the skill and shared kit into `%USERPROFILE%\.agents\skills\inistate-portal`.
It refuses to replace an unmanaged folder. If you previously copied a portal skill by hand,
move that old copy outside the skills directory to avoid duplicate entries.

**Both assistants** need Playwright for local checks. Run these commands once.

```powershell
npm install --prefix "$env:USERPROFILE\tools" playwright-core
```

```powershell
setx PLAYWRIGHT_CORE "$env:USERPROFILE\tools\node_modules\playwright-core"
```

Pages are kept in `D:\portals`. If the computer has no `D:` drive, choose another folder:

```powershell
setx PORTALS_ROOT "$env:USERPROFILE\Documents\portals"
```

Restart your assistant to pick up the new environment variables. In Claude's **Code** tab,
type `/portal`. In Codex, start a new local session and ask for the Inistate portal skill.

To update later, run `git -C "$env:USERPROFILE\portal-kit" pull`, then the `install.ps1` line again.

## Use

### Codex

Use plain language or mention `$inistate-portal` in the Codex CLI or IDE. Replace the example workspace
and module names with your own. Try these prompts in the same conversation.

1. **Build** — “Use $inistate-portal to build a read-only dashboard for my Demo workspace. Show posted invoices this month and a daily sales chart. Check the desktop and mobile layouts.”
2. **Preview** — “Start a live preview of that dashboard.” Verify the workspace and local address, then choose a duration and press **Allow** in Inistate.
3. **Publish** — “Prepare this dashboard for publishing to Demo.” Switch to that workspace in your browser. Review the version, audience and platforms before pressing **Publish**.

Keep the local helper running until the preview or publishing step finishes. Preview sessions can
submit real changes. Use a test workspace for forms that write data.

### Claude Code

| Type in Claude | What happens |
|---|---|
| `/portal brief "<workspace>" "<module>" …` | Claude looks up the names of the modules, fields and listings the page needs. Names only, never your data. |
| Your own words, e.g. *"Make a dashboard of this month's invoices…"* | Claude builds the page from the template and checks it on a phone-sized and a laptop-sized screen. |
| `/portal try` | The page runs on your computer with your real data, after you press **Allow** in Inistate. |
| `/portal deploy` | Claude gives you a Publish link. You check the **Publish a portal** window in Inistate and press **Publish**. |
| `/portal deploy --undo` | Opens the portal's **Versions**, where you can restore an earlier one. |

Nothing goes live until you press **Publish** yourself. During `/portal try`, anything the page saves is saved for
real; try pages that write in a test workspace.

To make a published dashboard the workspace's **Dashboard** on the web, pick it in the **Dashboard** card of
**Settings › Portals** and press **Save**. Only a portal uploaded with **Publish**, shown on the web, and built with
SDK v1.2 or later (this kit) can be picked; one published with an older kit needs publishing again. While the portal
is visible to *Workspace admins* only, only they land on it. The mobile app keeps its standard Dashboard.

## What is in this repository

| Folder | What it holds |
|---|---|
| `kit/SKILL.md` | The skill Claude follows |
| `codex/` | Codex instructions and Windows installer. The installer copies the shared contract as `kit/REFERENCE.md` so Codex discovers one skill. |
| `kit/template/` | The page every portal starts from |
| `kit/samples/` | Two worked examples: a dashboard that reads (`leave-overview`) and a form page an activity opens (`claim-approval`) |
| `kit/sdk/portal-v1.js` | The Inistate portal SDK (v1.2). Pages carry it inline and unchanged; Inistate refuses a page whose copy was edited. |
| `kit/dev/` | The checks, the local server, and the publish helper the skill runs |
| `tests/` | Checks for the kit itself |

## Checking the kit itself

```powershell
npm install
npm test
npm run test:codex
```

The checks drive the Chrome installed on the computer; nothing else is downloaded.
The Windows Codex test uses a temporary skills folder, checks installation and updates,
and runs the installed dashboard sample through the publishing checks without uploading it.

If the live reload tests fail on Windows with a Node file watcher assertion and `TEMP` uses
a short path such as `USERNA~1`, try the full path in the current PowerShell session.

```powershell
$env:TEMP = Join-Path $env:USERPROFILE 'AppData\Local\Temp'
$env:TMP = $env:TEMP
npm test
```

## Licence

[MIT](LICENSE). Pages you build with the kit are yours. Publishing them still needs an Inistate workspace, and
Inistate checks every page it accepts.
