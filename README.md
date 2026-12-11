# dsh-oma-studio

**OMA Studio (Oh My Agent)** builds custom agent roles for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness): you describe one role as a small record, the plugin compiles it into a Cordis composition and registers it as an **Agent Preset** — the same object the preset picker lists, a session mounts, and a subagent can be delegated with.

No YAML editing, no restart, no hand-written plugin rows: a role becomes live the moment you save it — from **专家市场 (Expert Market)** in the left sidebar, or from the agent itself.

```
record  →  entry list (persona / tools / skills / delegation)  →  agentPresets.register()  →  presets.json
```

## Screenshots

**专家市场** — the roster lives in the sidebar; each card carries mount state, tool/skill counts and a chat switch.

![The 专家市场 roster](docs/screenshots/market.png)

**The editor** — identity, capabilities and the optional guide are three tabs; panels stay mounted, and the tab that owns a validation problem carries a dot.

| Identity | Capabilities |
| --- | --- |
| ![Identity tab](docs/screenshots/editor-identity.png) | ![Capabilities tab](docs/screenshots/editor-capabilities.png) |

**Delegation** — default role, allowlist and depth share one row; the question mark next to the label explains how the three combine.

![Delegation row](docs/screenshots/editor-delegation.png)

## DSH compatibility

Built for DeepSeek Harness **0.2.2-rc.5 and later 0.2.x** (declared as `engines.dsh: "^0.2.2-rc.5"`, matched with prerelease semantics) on Node 22.19.0+. Older 0.2.2-rc.1-era `@deepseek-ai/dsh-*` builds are no longer used.

## Why

An agent team is only useful when every member is *deterministic*: the researcher never writes files, the reviewer never runs destructive commands, the coder never browses the web. That determinism lives in the composition — which tools, which skills, which persona, which delegation rights — not in a prompt sentence asking the model to behave.

OMA Studio makes that composition a first-class, editable artifact:

- **One record, one role.** Persona prefix, tool switches, skill roots, delegation rights.
- **Live mount.** Saving a record mounts the composition immediately; no profile restart, no patch file.
- **Two identical faces.** The `oma_studio` agent tool and the 专家市场 page call the same Host service methods, so what the user clicks and what the model writes cannot diverge.
- **Crash-safe persistence.** A record reaches disk only after its composition mounted *and* was audited as usable; a failed re-mount rolls the previous composition back.

## Install

```bash
dsh plugin --profile <profile> add /absolute/path/to/dsh-oma-studio
```

Or add it to a profile manifest by hand:

```jsonc
{
  "dependencies": { "dsh-oma-studio": "link:/absolute/path/to/dsh-oma-studio" },
  "dsh": { "profile": { "bundles": ["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "dsh-oma-studio"] } }
}
```

```bash
cd ~/.dsh/profiles/<profile> && pnpm install && dsh <profile>
```

The Host half loads when the profile process starts, so after editing this package restart DSH; refreshing the window only reloads the browser half (a stale Host answers the new UI with `404` on routes it does not have yet).

The Host half needs `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-sandbox` and `@deepseek-ai/dsh-typert-protocol`; they are declared as dependencies, so a plain `pnpm install` inside the package directory (or the profile's install of the linked package) resolves them.

## The record

```json
{
  "id": "researcher",
  "name": "研究员",
  "description": "只做检索、阅读与综述；只读文件系统，不联网写入。",
  "order": 10,
  "persona": { "prefix": "你是一名严谨的研究员。结论必须标注来源。" },
  "tools": { "web": true, "fs": "read-only", "bash": false, "jobs": false, "todo": true, "askUser": true, "present": true },
  "skills": { "mode": "isolated", "dirs": ["/abs/path/role-skills/researcher"] },
  "subagent": { "provider": "spawn", "toolName": "subagent", "agentPreset": "standard", "allowedAgentPresets": ["researcher", "implementer"], "maxDepth": 1 }
}
```

| Field | Meaning |
| --- | --- |
| `id` | Preset id: lowercase letters, digits, hyphens. Immutable, must not collide with a profile preset. |
| `name` / `description` / `order` | Roster metadata; `order` sorts the preset picker. |
| `persona.prefix` | The system-prompt paragraph prepended to every turn. Empty mounts no persona row. |
| `tools.web` | `@deepseek-ai/dsh-tool-web` with fetch enabled. |
| `tools.fs` | `read-only` → read + readImage only, no write/edit. `read-write` → the full fs tool. `none` → no fs row at all. |
| `tools.bash` | `@deepseek-ai/dsh-tool-bash`, disabled on Windows by the same `!!js` expression the shipped compositions use. |
| `tools.jobs` / `todo` / `askUser` / `present` | The matching tool rows. |
| `skills.mode` | `none` mounts nothing. `default` mounts the host skill roots plus the skill loader. `isolated` mounts a `cordis:group` with `isolate.skills` whose filesystem provider sees **only** `skills.dirs`. |
| `subagent.provider` | `null` mounts nothing. `spawn` mounts a `cordis:group` (isolated workflow engine) with `@deepseek-ai/dsh-tool-subagent` for an independent preset, model selection and a depth budget. `pi` mounts the same tool against the local Pi coding agent. |
| `subagent.agentPreset` | Default child preset for `spawn`; omitted (`null`) inherits the parent agent. Most roles should point at `standard` so an unnamed delegation lands on the native DSH agent instead of a copy of the caller. Ignored by `pi`. |
| `subagent.allowedAgentPresets` | The allowlist the model may name through `agent_preset`; **not** a default target. An empty list hides the parameter, so only `agentPreset` (or parent inheritance) applies. The editor edits it as a chip multi-select and pins `agentPreset` inside it. |

Every preset also carries a `@deepseek-ai/dsh-time-context` row, so a role always knows the current time.

### Skills are discovered, not typed

The role form no longer asks for skill paths. A three-way source control replaces the directory text fields: **no skills**, **all host skills**, or **only the ones I pick**. Discovery happens in the last mode and has the same two dimensions the skill loader reads: **global** — `~/.dsh/skills` and `~/.agents/skills`, plus the bundled root and any custom profile root — and **project** — `<workspace>/.dsh/skills` and `<workspace>/.agents/skills`, read both at the workspace and at its project root, so a folder opened inside a repository still sees repository-wide skills. The picker lists the two groups with their counts and paths, and renders a searchable checkbox list with name, description, `whenToUse` and source. Ticking one records that directory in `skills.dirs`; unticking the last one falls back to `none`. The other two modes stay one line of prose instead of a list nobody needs to read.

A checkbox is a directory because that is the unit a record mounts: a bundle skill owns its own directory, while several flat Markdown skills in one root really do mount together, and the row says so. Modes explain their own trade-off, and the all-host mode says out loud that project skills follow the workspace. Directories a record already carries outside the discovered list stay editable below the list, and `list_skills` gives the model the same view.
### The `pi` provider is narrower, on purpose

`dsh-subagent-pi` registers `NO_START_CAPABILITIES`: no agent presets, no child model selection, no depth limit, no output schema. `tool-subagent` refuses those fields at mount time, so OMA Studio compiles a `pi` delegation as provider + tool name only, and the role form disables the other three fields with that explanation. Use `spawn` when a role must delegate to a *named role*.

## The two faces

**Agent tool `oma_studio`** — `list`, `get`, `create`, `update`, `remove`, `set_chat_visible`. Results are JSON: `{ok: true, value}` or `{ok: false, error: {code, message}, nextStep}`. `list` merges this package's presets with the profile's own declarations and marks each `active` or reports its registry diagnostic.

**专家市场 (left sidebar) → the market panel** — the same roster as cards (name, id, source badge, mounted/error badge, tool count, diagnostic), a search field over name/id/description, and an editor dialog for every field of the record. The dialog groups the record into three tabs — identity, capabilities (tools, skills, delegation), and the optional card descriptions — keeps every panel mounted so switching is instant, puts a warning dot on the tab that owns a validation problem (Save jumps there), closes on Esc or a scrim click, keeps Tab inside, and asks before discarding unsaved edits. The delegation block puts default role, allowlist and depth on one row; the allowlist is a chip multi-select whose default role is pinned and cannot be removed, and the question mark next to its label explains the rule on demand instead of printing it permanently. All three controls share one height token, so the row reads as a single line. It has its own main panel and sidebar row; the Settings page no longer carries an OMA Studio section. The roster refreshes when the panel regains focus — the agent can add a role from any conversation — cards offer a duplicate action, and deleting a role or closing a form with unsaved edits goes through an in-app confirm instead of a native dialog. Profile presets appear read-only: they are edited in the profile patch file, and the page says so.

The four presets the shipped `@deepseek-ai/dsh-web-app` bundle declares (`standard`, `ptc`, `minimal`, `cordis`) are hidden by default, so the page opens on your own roles; tick **Show system presets** to include them. The filter is that fixed id list, never the preset source, so a role you declared in your own patch layer (for example `coordinator`) always appears. The `oma_studio` tool takes the same `includeSystem` flag, and an explicit `get` by id reads a system preset even while the list hides it.

Every owned card carries a switch on its right: turn it off to take that role out of the chat agent picker. An off preset stays listed and editable on this page, but is unmounted — the chat picker reads the mounted roster, so an off preset is simply not offered to new sessions; turning it back on remounts it without re-entering anything. The choice is stored on each preset as `chat` in `presets.json`, so it survives a restart. Profile presets are not owned here and cannot be switched off. The `oma_studio` tool exposes the same state through `set_chat_visible`.

Every mutation (from either face) asks for `danger-full-access` approval first: it registers Host plugin rows, mounts them inside every session that selects the preset, and persists the record under the DSH home. `list`/`get` are read-only and need no approval. Without an approval channel a mutation fails closed and nothing is written.

## State and safety

- Document: `$DSH_HOME/state/oma-studio/presets.json` (default `~/.dsh/state/oma-studio/presets.json`), overridable with the `stateDir` config.
- Writes are atomic: full temp file, then one `rename`.
- A record is persisted **after** its composition mounted and audited; a failed audit unmounts it and leaves the document alone.
- An update that cannot mount restores the previous composition before reporting the failure.
- Startup mounts each stored preset independently: one broken record is reported in its card and never stops the others from mounting.

## How the Remote methods are declared without a build step

The shipped plugins are compiled from TypeScript, so their sources use `@Remote("x")` and their output carries `__esDecorate` boilerplate. This package has no build step; it applies the protocol's own public decorator to the class prototype at load time (`markRemote` in `lib/index.js`), which writes exactly the frozen version-1 method descriptor the compiler emits. The Host gateway's source-mode discovery then claims `omaStudio/list`, `omaStudio/get`, `omaStudio/create`, `omaStudio/update` and `omaStudio/remove`.

The browser half talks to the same service methods over the profile's authenticated `/api/oma-studio/{list,get,save,remove}` connection routes, the same channel the other first-party plugins use, because the Client's Remote mount table is a build-time artifact of `@deepseek-ai/dsh-api-remotes` that a hand-written package cannot extend. One service, two transports, no duplicated logic.

## Development

```bash
pnpm install
pnpm run check        # node --check on both halves
```

Layout: `lib/index.js` (service, compiler, agent tool, skill discovery, routes), `lib/client.js` (专家市场 page and sidebar row), `cordis.patch.yml` (one Host row), `locale/*.json` (roster metadata).

## License

MIT.
