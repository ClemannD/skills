# Dylan Clemann's Agent Skills

[![skills.sh](https://skills.sh/b/clemannd/skills)](https://skills.sh/clemannd/skills)

Agent skills and workspace rules I use in my day-to-day software engineering work. Everything here has been battle-tested through daily use on real projects — I only publish a skill or rule once it has proven itself in practice, so this collection grows slowly and deliberately.

**Skills** are self-contained, markdown-based workflows that a coding agent can load and follow instead of improvising. They work with any agent that supports the `SKILL.md` format (Claude Code, Cursor, Codex, and others). Each skill lives in `skills/<name>/` with a `SKILL.md` entry point — frontmatter (`name`, `description`) that the agent uses to decide when the skill applies, and a body with the actual workflow — plus optional reference files for details that don't need to load up front.

**Rules** are shorter Cursor-style `.mdc` policies (conventions, not workflows). They live under `rules/<stack>/` and are meant to be copied into a project's `.cursor/rules/` or `.agents/rules/` directory. See [rules/README.md](./rules/README.md) for format, install, and the full catalog.

## Install

### Skills

```bash
npx skills@latest add ClemannD/skills
```

Or copy a skill folder directly into your agent's skills directory (e.g. `.claude/skills/` for Claude Code).

### Rules

`npx skills add` does **not** install rules. Copy the `.mdc` files you want:

```bash
cp rules/react/*.mdc path/to/project/.cursor/rules/
# or
cp rules/react/*.mdc path/to/project/.agents/rules/
```

Claude Code doesn't read `.mdc` files. For Claude, copy the rules into `.agents/rules/`, then generate `.claude/rules/` from them:

```bash
node rules/sync-claude-rules.mjs path/to/project
```

Adjust `alwaysApply` / `globs` in the frontmatter if a given project shouldn't load every rule on every chat.

## Skills

### [ui-variant-prototype](./skills/ui-variant-prototype/SKILL.md)

Compare 2–5 layout options for a UI component live in the running app instead of in mockups. The skill scaffolds one component per variant behind a small router, a persisted variant switcher, and a floating preview toggle, so you can flip between options while browsing the real app. Once a winner is picked, it collapses everything back to a single implementation and deletes the preview machinery.

Works with any React setup (Vite, Next.js, Remix, …) and any state library; examples use shadcn/ui and Tailwind.

### [full-project-thermo-review](./skills/full-project-thermo-review/SKILL.md)

Audit an entire codebase for code quality — not just a diff. The skill shards the repo into domain-scoped chunks small enough to read in full, fans out one parallel sub-agent per shard applying the [thermo-nuclear-code-quality-review](https://github.com/cursor/plugins/blob/main/thermos/skills/thermo-nuclear-code-quality-review/SKILL.md) standard, and rolls everything up into ticket-ready files: one file per finding, genuine functional bugs split into their own `bugs/` folder, and a cross-shard overview that spots patterns no single reviewer would see. Identification-only by default, with an offer to file the findings as tickets (Linear, Jira, GitHub Issues, …) at the end.

Language- and framework-agnostic — the sharding, fan-out, and synthesis process adapts to whatever codebase it runs in.

### [code-docs-style](./skills/code-docs-style/SKILL.md)

Write and edit READMEs, guides, and other engineering docs in a plain engineer-to-engineer voice. The skill lists the AI speak to cut (personification, filler, grand framing, clipped aphorisms) and gives READMEs a fixed shape: what it is, a working example, then only the sections a caller needs. Includes before/after examples and a checklist for de-slopping existing text.

### [code-comment-style](./skills/code-comment-style/SKILL.md)

Decide whether a code comment should exist, and write the ones that should in plain engineer language. The default is no comment: the skill tries a rename, an extracted function, a type, or a test first, and keeps a comment only for an outside constraint, a deliberate odd choice, a public API contract, or a license header. It bans AI jargon and personification with before/after tables, covers lint and type suppressions, and ends with a checklist to run on every comment in a change.

### [zsh-setup](./skills/zsh-setup/SKILL.md)

Set up the same zsh environment on any Mac: a two-line Starship prompt with time, folder, repo, and git status, Up-arrow history search by prefix, Shift and Option+Shift text selection on the command line, autosuggestions, syntax highlighting, fzf, and zoxide. The skill writes a marked block at the end of `~/.zshrc` and replaces it on rerun, so it's safe to run again. It never reads the rest of the file, which often holds tokens.

macOS with Homebrew only.

### [orchestrator-mode](./skills/orchestrator-mode/SKILL.md)

Run a multi-PR effort as an orchestrator. The agent plans and checks the work, and subagents investigate and implement it. Every message ends with a status list of the PRs the effort owns, read from GitHub that turn:

- each PR as a link, with its position in a stack;
- draft or ready, and whether it is in the merge queue;
- merge conflicts, checks, and review state.

Written for Claude Code subagents and GitHub.

### [agent-ready-codebase](./skills/agent-ready-codebase/SKILL.md)

Set up a new or existing codebase so coding agents can ship correct changes without a person checking every attempt. The skill audits the repo, then works through the fixes as small PRs:

- turns repeated corrections into APIs, types, lint rules, and CI gates, and deletes the prose they replace;
- gives agents a command that runs the app, opens a given screen, and saves the result;
- adds property or model tests where state is complicated, and breaks the code on purpose to prove each check works;
- finishes by giving a fresh agent typical tasks, to see what it can't find.

Language- and framework-agnostic, with worked examples from a production app.

### [backend-domain-architecture](./skills/backend-domain-architecture/SKILL.md)

Structure a backend as domains, each with a data, service, and API layer, where one domain reaches another only through its services. The skill covers where code belongs, how domains share reads and transactions, which types stay inside a layer, and how to enforce the boundaries with a check instead of prose. It has steps for a new backend and for moving an existing one over a use case at a time.

Works with any language, framework, or database.

## Rules

Workspace rules, grouped by stack. Full install notes and catalog: [rules/README.md](./rules/README.md).

### General — [`rules/general/`](./rules/general/)

Conventions for code in any language or stack.

| Rule | Summary |
| ---- | ------- |
| [self-explanatory-code](./rules/general/self-explanatory-code.mdc) | Write code that explains itself with named steps and named rule data, so it needs few comments. |

### React — [`rules/react/`](./rules/react/)

React and Next.js App Router UI conventions.

| Rule | Summary |
| ---- | ------- |
| [component-ordering](./rules/react/component-ordering.mdc) | In a `.tsx` file, place helper/subcomponents **below** the main exported component. |
| [lift-shared-route-utils](./rules/react/lift-shared-route-utils.mdc) | Lift shared helpers to the lowest common `_lib/`; never import across feature folders. |
| [main-container-layout](./rules/react/main-container-layout.mdc) | Use `@*/main:` container queries for main-column density; viewport breakpoints for shell/device. |
| [modular-components](./rules/react/modular-components.mdc) | Feature folders for complex UI; leaf components own API/actions; no god hooks or handler props. |
| [nextjs-app-file-organization](./rules/react/nextjs-app-file-organization.mdc) | App Router colocation: `_components`, `_hooks`, `_state`, `_lib` at the lowest owning segment. |
| [no-callback-props](./rules/react/no-callback-props.mdc) | Colocate event handlers in the lowest component that needs them; don't pass callbacks as props. |
| [no-component-index-files](./rules/react/no-component-index-files.mdc) | Never use `index.ts` / `index.tsx` as a component folder barrel; name the entry file explicitly. |
| [react-inline-prop-types](./rules/react/react-inline-prop-types.mdc) | Inline prop types in the function signature; default-export the primary component. |
| [use-cn-for-conditional-classes](./rules/react/use-cn-for-conditional-classes.mdc) | Use the `cn()` helper for conditional `className` values, not template-literal class strings. |
