---
name: inistate-portal
description: Build, check, preview, publish or restore an Inistate dashboard or activity form using the Inistate Portal kit. Use for Inistate portal requests, including a schema-only brief.
---

# Inistate portals in Codex

Resolve `kit/` relative to this installed skill. Read `kit/REFERENCE.md` for the shared hard rules,
page contract, host behavior and portal.json format. Its Claude commands label workflows.
In Codex use the Node helpers below, with absolute, quoted paths. Never run the Claude installer.

## Choose the scope

- Confirm the requested server and workspace with the corresponding Inistate MCP connection.
  Use `list_workspaces` or `set_workspace` and pass the verified workspaceId on subsequent calls.
  Stop if you cannot verify the workspace. Never switch connections without permission.
- For a brief, use `get_module_schema` (extended) for module, listing, field and state names.
  For activity pages use `get_module_canvas` and, for Create, `get_form` without an entry.
  Keep names, types and IDs only. Do not fetch entries, aggregates, history or attachments.
  Never put workspace records in prompts, files or screenshots. For a brief alone, stop here.
- Build requests include local checks. Live preview, writes, publishing, restoring, changing the
  workspace Dashboard and binding an activity each need their own explicit user request.

## Build and check

Use the user's existing page folder, or a new folder under `PORTALS_ROOT` (default
`D:\portals`, or `%USERPROFILE%\portals` if D: is unavailable). Keep pages outside repositories
and the installed skill. Keep the existing portal.json identity when updating.

Start new pages from `kit/template/`. See `kit/samples/leave-overview` for a read-only dashboard
and `kit/samples/claim-approval` for a form. Preserve the SDK, security policy, state screens
and kit helpers. Use named listings with Portal.list and handle unavailable columns.
Use Portal.submit only for requested activities. Keep the page responsive and self-contained.

Run `node "<skill>\kit\dev\check.js" "<page>"`. Fix failures and inspect the generated
ready-360.png, ready-1280.png and embed-1280.png under shots/. Checks use simulated data.

## Preview and publish

- For a live trial run `node "<skill>\kit\dev\serve.js" "<page>"` in the background.
  Add `--entry=<id>` for a custom activity. Warn that live submissions write records and can
  trigger automations. Open the debug link for the verified workspace. The user reviews the
  local address and duration and presses **Allow**. Never inspect session storage or launch codes.
- To publish, verify the active browser workspace first. Run
  `node "<skill>\kit\dev\deploy.js" "<page>"` and open the generated link only on this PC.
  Keep the nonce private. Never upload through MCP or use credentials to upload.
  Have the admin review the name, version, audience and platforms and press **Publish**.
  For a restore request add `--undo` and have the admin select the version in Inistate.
- Report the actual outcome. A publish link only opens the dialog. Verify the recorded version
  and the live copy when possible. Do not change visibility or the default Dashboard as a side effect.
