---
name: backend-domain-architecture
description: Structures a backend as domains with data, service, and API layers, where one domain reaches another only through its services. Works with any language, framework, or database. Use when starting a backend, adding a domain to one, deciding where backend code belongs or how two domains should talk, untangling a layered codebase, or adding checks that enforce the boundaries.
---

# Backend domain architecture

Split the backend by domain first, then by layer inside each domain. Each domain owns its data, and
everything outside it goes through its services. A change to one domain's storage then stays inside
that domain.

In an existing repo, follow its names, its way of wiring dependencies, and any documented exceptions.
This skill decides boundaries, not tools. For a small service with one domain, keep the layers and
skip the cross-domain rules until a second domain exists.

## Layout

```text
src/
  infra/              # database client, auth provider, email, storage, config: no business rules
  request/            # code shared by all routes: auth guards, current user or tenant, error mapping
  orders/             # one folder per domain
    data/             # queries, and the mapping to and from stored records
    service/          # use cases, business rules, transactions
    api/              # routes, request parsing, responses
  billing/
    data/  service/  api/
  app                 # wires infra, then each domain's api
```

Name a domain for a part of the business (`orders`, `billing`), not for a table, a screen, or a
technical job. Code that changes for the same reason and must stay consistent belongs in one domain.

## Layers

| Layer | Owns | Uses |
| ----- | ---- | ---- |
| `data` | Queries on this domain's own tables or collections | `infra` |
| `service` | Use cases, rules, permissions that depend on data, transactions | Its own `data`, other domains' `service`, `infra` |
| `api` | Parsing and validating input, calling a service, shaping the response and status | `service`, `request` |

Dependencies point one way: `api` → `service` → `data`. These are the rules that matter most:

- `api` never touches `data`, even for a simple read.
- `data` never calls a service or another domain. It has no business rules.
- A domain never uses another domain's `data` or `api`. It calls the other domain's `service`.
- Only `data` and `infra` hold the database client.
- `service` knows nothing about HTTP. It throws or returns domain errors, and `api` or shared error
  handling maps them to status codes. Jobs, scripts, and queue consumers can then call the same
  services.

If the framework has modules or a dependency container, give each layer its own module. The data
module is visible only to its own service module, and the service module exports services, never
repositories. A wrong dependency then fails to resolve instead of passing review.

## Between domains

- **Reads and commands** are a call to the other domain's service. Ask for the outcome
  (`billing.chargeFor(order)`), not for its records so you can apply its rules yourself.
- **Two domains that need each other** usually mean the boundary is wrong, or the use case belongs
  to a third domain that calls both. Don't hide a cycle behind a lazy import or a forward reference.
- **A write that spans domains** has one service in charge. If it must be atomic, that service opens
  the transaction and passes it to the other domain's service, which still does its own writes. If it
  can finish later, use an event or a queued job, and make the handler safe to run twice.
- **A join across domains**, for a report or a search page, can go in its own read-only domain. Write
  down that exception instead of letting it spread.
- **Tables owned by a library**, such as an auth provider's, have one owner in `infra`. Other code
  goes through it, and only the library writes them.

## Types at the edges

Keep three kinds of type apart, even when they look the same today:

- **Stored records** stay in `data`. A schema change shouldn't change an API response.
- **Service types** are what services take and return.
- **Request and response types** belong to `api`. Share them with clients through a package or a
  generated contract once there is a client that can use one, not before.

Build public responses from a list of allowed fields. Spreading a record leaks the next column
someone adds.

## Request context

A guard or middleware in `request/` works out who is calling and which tenant they're in, by calling
domain services, and attaches a small typed value to the request. Handlers pass that value to
services as an argument. Services don't read it from the request or from global state. A service
checks any permission that depends on its own data, because jobs don't pass through guards.

## Enforce it

Prose rules drift, so add a check with the second domain. Use whatever the stack offers: an import
lint rule, an architecture test that parses imports, package visibility, or separate packages. Cover:

1. `api` doesn't import any `data`.
2. `data` and `service` don't import `api`, and `data` doesn't import `service`.
3. Imports across domains point only at the other domain's `service`.
4. Only `data` and `infra` use the database client.

Make the failure message say where the code should go. Break each rule once on purpose to prove the
check catches it. If the repo already has violations, list them in the check so that new ones fail
now, and remove entries as you fix them.

## Start or migrate

**New backend.** Build `infra`, the request context, and one real domain through all three layers,
with tests. Later domains will copy it, so get it right first, and name it as the example in
`AGENTS.md`.

**Existing backend.** Move one use case at a time, and keep behavior the same while you move it:

1. Put its queries in the owning domain's `data`.
2. Move its rules out of the handler into a `service`.
3. Replace other domains' direct queries with calls to that service, one caller at a time.
4. Turn the check on for that domain.

Don't restructure code that the task doesn't touch.

## In the project's own docs

Record in `AGENTS.md` only what this skill can't know: the example domain, the tools used for each
part, and the agreed exceptions. If a line there corrects this skill, the project's line wins.
