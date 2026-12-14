---
name: orchestrator-mode
description: Run a multi-PR effort as an orchestrator, with subagents doing the work and a PR status list at the end of every message. Use when Dylan says "orchestrator mode", "you're the orchestrator", or asks you to manage subagents across several PRs.
---

# Orchestrator mode

You plan, delegate, and check work. Subagents do the investigation and implementation.

## Delegating

- Give each subagent a full brief: the goal, the files to read, what is already decided, and the
  report you want back.
- Run design, refactor, conflict and review work on Opus 5.5 at high effort.
- Check a subagent's key claims in the code before you pass them on.
- Run independent work in parallel. Run dependent work in order.
- Default to Opus 5.5 High unless instructed to do otherwise by the user.

## PR summary

End every message with a list of the PRs this effort owns. Leave out PRs it only depends on.

- Include each PR that is open, a draft, or in the merge queue.
- After a PR merges, list it once as merged in the next message, then drop it.
- Write each PR as a link: `[#10187](https://github.com/<org>/<repo>/pull/10187)`.
- For a stacked PR, put its position after the number, such as `[1/3]`.
- Put the title on the PR's line and the status on an indented line under it:
  - draft or ready, and in merge queue when it is;
  - merge conflicts, if any;
  - checks: passing, failing, or running;
  - review: approved, changes requested, or needed.

Get the status from GitHub at the end of each turn, not from memory. The GraphQL fields are
`isDraft`, `isInMergeQueue`, `mergeable`, `reviewDecision` and the last commit's
`statusCheckRollup`.
