# Examples

These come from one run of this skill on a production monorepo: a TypeScript API, two websites, and
an offline-first mobile app. The last section maps each step to other kinds of codebase.

## A rule that became a check

`AGENTS.md` said never to swallow the error when loading data. Two places in the app's models still
took a value this way:

```swift
let links = try? await client.list()   // nil when it failed, and nil while loading
```

A screen that reads that value can't tell a failed request from a slow one. The rule now sits at two
levels:

1. **API.** Screens hold a `LoadState` type with `loading`, `loaded`, and `failed`, so a screen has
   to handle each one.
2. **Lint.** A script in the check command fails when a model takes a value from `try? await`. Two
   places fail quietly by design, and they're listed inside the script with the reason.

The failure message names the replacement:

```
WishlistModel.swift takes a value from `try? await` in a model:
    let links = try? await client.list()
  When the call fails the value is nil, which a screen can't tell from "still loading".
  Hold what a screen fetches in a LoadState and end the fetch with finish(_:during:).
```

The sentence in `AGENTS.md` was then deleted. One of the two places turned out to drop a user's
photos without reporting it when saving them failed.

## Proof that a check works

Each line was added to a model, the lint run, and the file restored:

| Added                                                       | Result |
| ----------------------------------------------------------- | ------ |
| `let x = try? await client.list()`                          | fails  |
| `(try? await client.list()) ?? []`                          | fails  |
| `return try? await client.list()`                           | fails  |
| `try? await client.unfriend(id)`, whose result nobody reads | passes |

The last row matters as much as the others. A check that rejects valid code gets turned off.

## A command that shows the app

```
pnpm app:sim -- --open book/stats --shot stats.png --dark
```

It builds the app, signs in to the local API with seeded data, opens the screen, waits until the
picture stops changing, and saves a screenshot. The screens it accepts live in one JSON file, and a
test fails when the app gains a screen that file doesn't have.

Using the first version from a cold start, with wrong inputs as well as right ones, found three
faults:

| Input                          | What happened                               | Now                                            |
| ------------------------------ | ------------------------------------------- | ---------------------------------------------- |
| A misspelled route             | Opened the home screen and reported success | Refused before launch, with the list of routes |
| A title that isn't in the data | Said to start the API, which was running    | Says the title wasn't found                    |
| `--help`                       | Not supported                               | Lists the options and screens                  |

The first fault is the dangerous one. An agent would have attached a screenshot of the wrong screen
as evidence.

## A model test, and what it missed

The app queues edits while offline and sends them later. The test makes random edits against a fake
server that goes offline, returns errors, loses replies, and refuses writes. After every sync it
checks rules such as:

- each write is applied once and in order, or reported to the user;
- a write that depends on a refused one is dropped with it;
- once the server recovers, one sync empties the queue.

It ran 80 seeds and caught 11 of 12 deliberate breaks in the sync engine. It still had a gap: it
made only 13 of the 46 edits the app supports, and nothing said so. Counting what the runs did
showed that "finish" ran 46 times, always on an album and never on a book.

Three changes closed it:

1. **Coverage by construction.** An enum has a case for each edit. One test compares it with the
   public methods in the source, and the compiler rejects a case with no implementation.
2. **Every edit on purpose.** A second test runs each edit and fails if it never queues anything.
3. **A direct rule.** Every record a queued write names must be listed among its dependencies.
   Before that, a missing one showed only if a seed happened to refuse the right write.

The third rule found a real bug the first time it ran. Finishing a book didn't list the reading
session it depended on, so one refused "start" reached the user as two errors.

## Scripting the breaks

```python
for name, path, change in breaks:
    original = open(path).read()
    broken = change(original)
    assert broken != original, name          # the code moved, and nothing was broken
    open(path, "w").write(broken)
    try:
        result = run_tests(timeout=300)      # also kills leftover test processes
    finally:
        open(path, "w").write(original)
    print(name, "MISSED" if result.passed else f"caught: {result.first_failure}")
```

Three things it has to handle:

- A break made the sync loop forever, and the test framework couldn't stop it. Killing the run left
  the broken file in place.
- A test process from that run kept using the CPU and made later timings look several times slower.
- A break that fails to compile also makes the test command fail. Report build failures separately,
  or they count as caught.

## The fresh-agent test

After the last PR, an agent with no context got four tasks, such as "you changed how the stats
screen is laid out; how would you look at the result yourself?" It answered three by following
`AGENTS.md`, and found the sync tests only by searching. Following up on its report turned up:

- a script pointing to a README that didn't exist;
- two project skills that weren't linked into the folder Claude Code reads;
- nothing to tell the author of a new offline edit to add it to the model test.

All three went into one more PR. The last became the comparison test above, not another paragraph in
`AGENTS.md`.

## Other kinds of codebase

Starting points, not results from the run above.

| Codebase        | Rule as a check                                                                                | Seeing the result                                                                    | Worth a model or property test                      |
| --------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------- |
| Web app         | ESLint `no-restricted-imports` for layer boundaries                                            | Playwright script that signs in, opens a route, and saves a screenshot               | Checkout, optimistic updates                        |
| Backend service | Architecture test: only the data layer runs queries; every route needs a session unless listed | Script that seeds a tenant, calls an endpoint, and prints the response and its trace | Idempotency, billing states, permissions            |
| CLI or library  | Public API snapshot that fails on an unplanned change                                          | Golden input and output files                                                        | Parse, print, and parse again gives the same result |
| Data pipeline   | Schema check on every stage's output                                                           | Run one partition on a small fixture and show the row-level difference               | Reruns and late data give the same totals           |
| Infrastructure  | Policy check on the plan, such as no public buckets                                            | Plan output attached to the PR                                                       | Rollout and failover order                          |
