---
name: agent-ready-codebase
description:
  Sets up a new or existing codebase so coding agents can ship correct changes without a person
  checking every attempt. Audits the repo, turns repeated corrections into APIs, types, lint rules
  and CI gates, gives agents a way to run the app and see the result, adds property or model tests
  where state is complicated, and prunes agent instructions. Ships the work as small PRs with
  evidence. Use when asked to "make this repo agent-ready", "set up this codebase for agents",
  "reinvent the SDLC", "give agents hands and eyes", "audit our AGENTS.md or rules", or "turn these
  rules into checks", and when starting a new project that agents will work in.
---

# Agent-ready codebase

Agents copy the code they find, so the codebase is the strongest instruction they get. This skill
improves three things an agent inherits: the examples it copies, the checks that stop it, and the
tools it uses to see whether its change worked.

[examples.md](examples.md) has worked examples of a check, a driving script, a model test, and the
fresh-agent test, from running this on a production app. Its last table has starting points for
other kinds of codebase. Read the matching part before you design one of these. An audit needs only
that table.

## Where a rule belongs

Put each piece of recurring guidance as high in this list as it will go.

1. **Architecture and APIs.** The right approach is the easy one, and the wrong one doesn't compile
   or can't be expressed.
2. **Types, linters, architecture tests, and CI gates.** A precisely defined mistake is rejected.
3. **Agent rules and skills** (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules`). Only for judgment calls.
   Agents can ignore prose, and it goes stale.
4. **Review comments.** They reach one change. Never leave a repeated correction here.

## Pick the mode

Take these from the request, or infer them from the repo:

- **New or existing codebase.** Phase 1 has a section for each. Read only the one that applies.
  Phase 2 covers both; in a new codebase, skip the steps about old code.
- **How far to go.** Audit only; audit or plan, then wait for approval (the default); or go on to
  the highest-value tasks.
- **Known pain, if any.** Recent agent mistakes, repeated review comments, high-churn features.

Before you change anything, find out what merging does, or decide it for a new repo. If a merge
deploys to production, get explicit approval to merge. Approval to merge one set of PRs doesn't
cover the next.

## Phase 1: audit an existing codebase

Read the code, git history, CI and lint config, test setup, and agent instructions first. Cite file
paths, counts, and examples. Don't give advice that would fit any repo. Skip a section that doesn't
apply, and say why in one line.

Mark each finding as observed or inferred. In an audit-only run, don't install, build, or write
anything in the repo unless the user agrees. List what you'd need to run to confirm the inferred
ones.

### 1. The code agents copy

- Count lint, type, and compiler suppressions (`eslint-disable`, `@ts-ignore`, `# noqa`,
  `#[allow]`), casts that hide a type error (`as never`, `as any`), legacy workarounds, and
  error-prone APIs. Check that each suppressed tool is installed: a suppression for a linter the
  repo doesn't run does nothing.
- Trace recent mistakes to their source. For a revert or fixup commit, open the neighboring files
  the author would have read and look for a pattern that misled them. Fix that example before you
  write an instruction about it. If nothing in the code misled them, ask what would have shown the
  mistake sooner.
- List up to 5 old patterns a senior engineer with a free week would delete, replace with a better
  API, or ban with a check.

### 2. How agents see their work

- Find out what an agent can't do today: start the app, sign in, reach a given screen or endpoint,
  load sample data, or read the result.
- Run the checks the way an agent would, including from a second git worktree. Fixed ports, shared
  databases, and container names break there. In an audit-only run, read the scripts for these.
- Read what each documented setup and dev command does. Look for ones that overwrite config, delete
  data, or reach production without warning.
- Trace how a change reaches production, whether CI deploys or a person runs a command. Check
  whether a failing test stops it, how migrations get applied, and which CI jobs are disabled.
- Design one path to one high-churn feature: a small command that starts the app, opens that
  feature, and saves evidence. Prefer a script and a short map of entry points to prose.
- Say what counts as proof in this domain: screenshots or video for UI, golden files for compilers
  and pipelines, request and response pairs for APIs, traces or telemetry for services. "Unit tests
  passed" isn't enough by itself.

### 3. Where ordinary tests aren't enough

- Look for flows with a lot of state: sync, retries, billing, auth, notifications, distributed work,
  and intricate algorithms. Skip CRUD and simple UI, where lint rules and unit tests cost less.
- Pick 1 or 2 and choose the lightest method that fits: property tests, a seeded model test against
  a fake dependency, or a formal tool (TLA+, Alloy, or P for protocols; Kani, Verus, Dafny, or Lean
  for core algorithms).
- If a state diagram from the user's point of view would make the behavior easier to review, include
  one.

### 4. Agent rules and skills

- Test each rule against the code. A rule the code already breaks teaches agents to ignore the rest.
- Flag instructions that are stale, contradict each other, name deleted code, or repeat what a check
  already enforces.
- Sort the rest by the list above: ones a better API or a shared constant would make unnecessary,
  ones that could be checks, and ones that need judgment.
- If the instructions are long, propose an ablation for the 1 to 3 most expensive or doubtful rules:
  the same representative tasks with and without the rule. Delete a rule that makes no difference.

### 5. One small feedback loop

Propose one, with a clear boundary:

- **Triage to evidence.** An agent takes a bug report, reproduces it with the tools from section 2,
  proposes a fix with evidence, and checks the signals after release.
- **A narrow autonomous lane.** Agents own one low-risk tool or subsystem through to release.

Say how a repeated failure feeds back: which bad example gets deleted, which API or check gets
tightened, and which tool gets improved.

### Deliverable

A short report. Put likely bugs you came across first, separate from the rest, then the five
sections, then the 3 to 5 tasks to do first. Order them by dependency, then by value against size.
Put the checks that later tasks rely on first: gating the deploy on the tests makes every later PR
safer. Audit only stops here. Otherwise ask which task to start with, unless the mode says to
proceed.

## Phase 1: set up a new codebase

There's nothing to audit, so phase 1 is a plan. The first feature matters most, because later ones
copy it.

**Ask first** about what you can't infer and would be costly to change: the stack and where it
deploys, who signs in and how, what the core records are, and whether the repo is public. Suggest an
answer to each. Choose the rest yourself and say what you chose.

Then plan these tasks, in this order:

1. **Scaffold and one check command.** Layout, pinned tool versions, a local database if there is
   one, and a command that formats, type-checks, lints, builds, and tests. CI runs the same steps,
   but fails on unformatted code instead of rewriting it. Give each git worktree its own ports and
   database name from the start, so several agents can run it at once.
2. **A gated deploy of the empty app.** A failing check blocks both the merge and the deploy. Push a
   commit that fails on purpose to a branch and confirm that it can't merge. If the host can't
   require checks on this repo, gate only the deploy and say so.
3. **A command that runs the app and shows a result**, with seeded data and a signed-in user: a
   screenshot of a screen, or a request and its response. Build the simplest sign-in it needs. This
   comes before the first feature because it produces that feature's evidence.
4. **One reference feature**, to the standard you want copied. Pick one that touches every layer,
   needs a signed-in user, and can fail in a way the user sees. Include its loading, empty, and
   error states and its tests. If two people can compete for the same thing, such as the last seat,
   test that with concurrent requests now.
5. **Checks for the choices that feature made**: import boundaries, which routes need a session, who
   may read the environment, how errors are handled. There's almost nothing to clean up yet.
6. **A short `AGENTS.md`**: what the parts are, the commands from steps 1 and 3, and the judgment
   calls nothing can check. In a monorepo, give each app its own file.

Keep all six, and make each as small as the project allows. Leave out model tests, formal methods,
and the feedback loop until there's a flow with enough state, or real bug reports, to need them.

Present the plan with the open questions and wait for approval, unless the mode says to proceed. The
first commit of an empty repo goes straight to the default branch. After that, use PRs.

## Phase 2: do the work

Follow these for every task.

### Before you start

- **Check the task against the code again.** Docs and the audit itself go stale, and earlier tasks
  change later ones. If the scope has changed, say so in the PR.
- **Name the evidence first.** State the artifact that will prove the change works, then produce it.
- **For a bug, write the failing test first** and keep its output.
- **Take what's useful from old branches.** List what you took and what you left out.

### Writing checks

- **Clean up all existing violations in the same PR** and enforce the check in CI. If an exception
  is right, list it inside the check with its reason, so nobody finds a suppression to copy.
- **Make the failure message say what to do instead.** Many agents will meet the rule there first.
- **Delete the prose the check replaces.**
- **Run it where it will be noticed.** A check that isn't in the one check command or CI gets
  skipped.
- **Keep it fast.** Give slow steps a time budget that fails the run. When one goes over, see
  whether the machine is busy or an earlier run left a process behind, then measure again.

### Proving a check works

A check that has never failed proves nothing. Break the code on purpose, confirm the check fails for
the right reason, and restore it.

- Script the breaks when there are more than a few. Restore each file in a `finally`, set a timeout,
  kill leftover test processes, and confirm the working tree is clean and the tests pass at the end.
- Include breaks a future author would really make: a new method nobody registered, an overload, a
  forgotten dependency.
- Report the misses. Strengthen the test, or say what it doesn't cover and what does.

### Writing model and property tests

- Seed the randomness and print the seed and the steps with every failure.
- **Count what the random runs actually did.** A run can pass because it never reached the case.
- **Make coverage complete by construction.** Compare the operations in the model with the ones in
  the source, so adding an operation fails the test until the model covers it. Then run each one at
  least once on purpose.
- Prefer a direct rule checked at every step to one that fails only when a rare sequence comes up.
- Bound every loop in the fake dependency. A bug under test can turn into an endless retry that the
  test framework can't cancel.

### Testing the tools from a cold start

Run any new command from scratch, with nothing already running, and look at the result yourself. Try
the wrong inputs too: a bad route, a missing record, the server stopped. It should fail with a
message that says what to do, and never open something nearby and report success.

### Pull requests

One task per PR. Use these sections:

- **What changed** and **Why**.
- **Evidence**: before and after output, the table of breaks and what caught them, screenshots.
- **Not covered**: what the check can't see, and anything you didn't observe. "I haven't seen a
  failing CI run block a deploy" is worth writing down.

Run the full check command before each PR, wait for CI, and confirm the deploy after a merge.

## Phase 3: test what the next agent inherits

When the tasks are done, start a fresh agent with no context and give it 3 or 4 typical tasks for
this repo, such as adding a field, adding a route or screen, and changing the most complicated flow.
Keep it read-only. For each task, have it report:

- how it would check its work, with exact commands;
- which file led it there, and which file led it to that one;
- whether it got there from the instructions alone or had to search;
- what was missing, stale, or ambiguous.

Don't tell it what you built. Fix what it couldn't find, with a check or a link before more prose.
Also check that each agent tool in use loads the instructions and skills. They look in different
places: Claude Code may need a `CLAUDE.md` that contains `@AGENTS.md`, and a skill in
`.agents/skills/` may need a link in `.claude/skills/`.

Finish with a summary of each PR, what proved it, what's still open, and anything you left running.

## Background

The order of constraints and the five audit areas follow the ideas in
[Reinventing the SDLC around superintelligence](https://grok.com/news/reinvent-the-sdlc-around-superintelligence).
The rest comes from doing the work.
