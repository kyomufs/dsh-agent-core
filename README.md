# dsh-toolmap

Tool manifest for DSH: one system-prompt section mapping "domain → tool → fallback → when", plus rules, Nix commands and installation notes. Edited in **Settings → Tools → ToolMap** without a restart.

## What it does

- Registers the `toolmap:manifest` section (order 18000) in every agent's system prompt.
- Reads config on every prompt assembly: a Settings change applies on the next step.
- Keeps one source of truth instead of copies in `AGENTS.md` and `TOOLS.md`.

The plugin executes nothing and probes no tools — it is a selection policy only.

## Config

Schema: `lib/schema.js`; defaults: `lib/defaults.js`. All fields except `order` are `volatile`.

| Field | Type | Meaning |
| --- | --- | --- |
| `header` | string | section header |
| `order` | number | prompt position, default 18000 |
| `rules` | string[] | rules below the table |
| `domains` | `{domain, tool, fallback, when}[]` | routes |
| `nix` | `{shell, oneoff, persistent, rule}` | Nix commands |
| `install` | `{name, how}[]` | how to install MCP servers, CLIs and plugins |

User edits live in the profile config (`profiles/<profile>/`), not in the package. "Reset" in the GUI removes the override and restores the factory defaults.

## Settings → Tools → ToolMap

The `client.js` page (order 14) provides:

- a route table: edit, add, remove and reorder with arrows;
- rules as one textarea, one rule per line;
- Nix fields;
- "how to install other tools" rows;
- Save / Reset, an unsaved-changes badge and host errors.

Writes go through one atomic ConfigForms mutation; validation runs on the client and again through the host schema.

## Installation

```yaml
- insert:
    - id: toolmap
      name: dsh-toolmap
      inject: [ systemPrompt, webServer ]
```

Profile package: `github:kyomufs/dsh-toolmap#<sha>`. The client half is wired through `dsh.client` in `package.json`.

## Probe: did the section reach the prompt?

Editing config and seeing the row in the GUI does not prove the section reached the model's prompt: a preset with `complete: true` replaces all sections at once. The **Check in prompt** button (or `GET /toolmap/probe`) assembles the real system prompt and answers with facts:

```json
{ "ok": true, "present": true, "position": 13, "total": 23, "chars": 1820, "describe": "Section present: 1820 chars, 6% of prompt text, position 13 of 23." }
```

- `present: false, frozenByComplete: true` — the prompt was assembled from one section with `complete: true`; ours was displaced.
- `present: false` with `total > 1` — the section is not registered or the plugin is not loaded.

The route responds with `cache-control: no-store` and does not read the request body.

## Checks

```sh
node --test test/*.test.js   # schema, render, section registration, probe
node scripts/selftest.mjs    # prompt budget and required routes
node scripts/selfcheck.mjs   # six evidence checks, including the newest session log
node scripts/render.mjs      # rebuild TOOLS.md from lib/defaults.js
```

`selfcheck` exits 1 on any failure and prints the fact next to each check: section length, domain count, and header occurrences in the session log.

## Compatibility and license

`engines.dsh: >=0.2.2-rc.1 <0.4.0`. MIT license, see `LICENSE`.

`TOOLS.md` is a human-readable snapshot of the defaults; the plugin config is the source of truth.
