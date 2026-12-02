---
name: code-comment-style
description: Decides whether a code comment should exist and, when it should, writes it in plain engineer-to-engineer language with no AI jargon or personification. Load it before any edit that adds, changes, or keeps a code comment, doc comment, docstring, TODO, or lint suppression, including comments written as part of a feature, refactor, fix, or test. Also use when asked to "clean up comments", "remove useless comments", "de-slop these comments", or review the comments in a diff.
---

# Code comment style

The default is no comment. Add one only when the reader needs a fact that the code cannot show.
When you add one, write it the way you would say it to a teammate: short, exact, and in the words
engineers already use.

## 1. Decide whether the comment should exist

Before you write a comment, try to make it unnecessary:

- **Rename** the variable, function, or type so the name says it.
- **Extract** the block into a function whose name is the comment.
- **Encode** the rule in a type, an assertion, or a test.
- **Delete** the dead path the comment apologizes for.

Keep a comment only when it says one of these:

- A constraint from outside the code you control: a vendor bug, a platform limit, a protocol rule,
  a browser quirk. Link the issue or spec when there is one.
- A choice that looks wrong or arbitrary but is deliberate: a precedence order, a magic number, a
  deliberate no-op.
- The contract of a public API: what it returns, what it throws, units, defaults.
- A legal or license header.

A surprise in your own code is not a reason to comment. It is a reason to fix the code so it stops
surprising. If you cannot fix it in this change, say so to the user. Do not leave a comment that
explains around it.

If you are not sure a comment meets the list above, delete it.

## 2. Never write these

- **Narration.** `// Loop over the users`, `// Return the result`, `// Call the API`.
- **Restating the signature or types.** "Takes a user id and returns a user."
- **Walking the branches.** A comment that tells each `if` in order. The body is right below.
- **Commented-out code.** Git has it.
- **Banners and section dividers.** `// ===== Helpers =====`.
- **History and status.** "Added for the migration", "we used to", "not implemented yet". Put it in
  the PR description.
- **Issue IDs.** `git blame` links the PR. The one exception is a TODO that names the issue that
  removes it: `// TODO(SOUR-7400): drop once every client sends v2.`
- **Cross-references.** "Mirrors `X`", "same as in `foo.ts`". They go stale. Share the code instead.
  External specs are fine.
- **Alternatives you did not pick.** "We could have used X, but…". That is PR description material.
- **Speculation.** "So a caller can reuse this later."
- **Alibis.** `IMPORTANT`, `do not remove`, `fine for now`, `too risky to change`. If the
  constraint is real, encode it in a type, test, or lint rule. If you cannot, state the constraint
  itself in one line, without the warning words.

## 3. No AI jargon

Use the standard engineering term. If engineers have a word for it (normalize, serialize, retry,
idempotent, debounce, cache, default), use that word.

Do not invent vocabulary for parts of your own code. "The first arm", "the happy leg", "this
prong", "the clause above" make the reader decode your shorthand. Describe the behavior, or give
the concept a real name in code. Finding the term already in the file is not a reason to keep it.

Replace these on sight:

| Don't write | Write |
| --- | --- |
| substrate, bedrock, foundation | base, or the real name |
| surface, API surface | the exported functions, the props |
| primitive (as a noun) | the type or function name |
| wedge in, thread through, plumb | add, pass |
| vector, avenue | way, path |
| leverage, utilize | use |
| ensures, guarantees | the mechanism: "throws if", "retries until" |
| robust, seamless, graceful | what it does on failure |
| essentially, basically, simply, just | delete |
| in order to | to |
| serves as, acts as | is |
| single source of truth | where it is stored, and who reads it |
| ratchet, flywheel, north star | the real mechanism |

Also cut:

- **Clipped aphorisms.** "Same input, same output." Write the full sentence: "Serializes
  deterministically."
- **Triplets and dash chains.** "Fast, safe, and simple." Make one concrete claim. Use periods and
  commas, not em dashes.
- **Promises.** "Every", "always", "never", "all" only when code or a test enforces it.

## 4. No personification

Code does not want, know, feel, try, or remember. Say what it does.

| Don't write | Write |
| --- | --- |
| The store knows which tab is open. | The store holds the open tab id. |
| This hook wants a stable callback. | Pass a memoized callback, or the effect reruns every render. |
| The guard protects us from bad input. | Returns early when `input` is empty. |
| The cache remembers each request. | Caches responses by URL for 60 seconds. |
| The parser gets confused by tabs. | The parser fails on tab characters. |
| The handler that answers every failure. | Returns a 500 with an `ErrorBody` for unhandled errors. |
| We tell the server to retry. | Sets `retry: true` on the request. |

Standard terms that sound like personification are fine when they are the precise term: a parent
component "owns" state, a process "listens" on a port, a thread "waits" on a lock.

## 5. How to write the comment

- One to three lines. A comment longer than the function it documents is almost always wrong.
- Lead with what it is or does: "Returns…", "Thrown when…", "Timeout in milliseconds."
  Not "This function is responsible for…".
- Name the exact condition. "Called for any error that isn't a `ValidationError` or a 4xx" beats
  "called for unexpected errors".
- Give units and defaults. "Timeout in milliseconds. Defaults to 10 seconds."
- Say the why, not the what. The code shows what. The comment says the reason the code cannot.
- Use the language's doc syntax for doc comments (`/** */`, docstrings), above the declaration.
- Active voice, one fact per sentence. Name the actor: "The loader parses the file", not "The file
  is parsed".
- Test names follow the same rules. `prefers the reviewer when both arms apply` becomes
  `prefers the reviewer when the requester also owes a review`.

## 6. Lint and type suppressions

`eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `# type: ignore`, and `// prettier-ignore`
are comments too.

- Keep a suppression only when the rule is wrong for this line or style-only. Add the reason on
  the same line.
- If the rule catches real bugs or protects type safety, fix the code instead of suppressing it.
- Prefer `@ts-expect-error` over `@ts-ignore`, so the suppression fails once the error is gone.

## Examples

```ts
// Before
// Here we loop through all the items and filter out the ones that are inactive,
// ensuring only active items make it to the UI.
const active = items.filter((item) => item.active);

// After (no comment; the code says it)
const active = items.filter((item) => item.active);
```

```ts
// Before
/** The handlers that answer every failure with a clean error. */
// After
/** Returns `notFound` and `onError` handlers that respond with an `ErrorBody`. */
```

```ts
// Before
// IMPORTANT: do not remove this delay!! The animation breaks without it.
await sleep(16);

// After
// Safari applies the transition only after a paint, so wait one frame.
await nextFrame();
```

```ts
// Before
// Reviewer arm first: when both apply, the branch is blocked on the review
// the user still owes.
// After
// Being asked to review wins over having requested one, since the branch is
// blocked on the review this person still owes.
```

```python
# Before
def retry(fn, attempts=3):
    """Robustly retries a flaky operation, ensuring resilience against transient failures."""

# After
def retry(fn, attempts=3):
    """Calls `fn` up to `attempts` times with exponential backoff. Re-raises the last error."""
```

## Before you finish

For every comment the change adds, changes, or keeps:

1. Could a rename, extract, type, or test replace it? Then do that and delete the comment.
2. Read the comment, then the code. If the code told you the same thing as fast, delete the
   comment.
3. Does it use a word from section 3, a verb from section 4, or a term you invented? Rewrite it.
4. Check every "every", "always", "never", and "all" against the code.
5. Read it aloud. If you would not say it to a teammate, rewrite it.
