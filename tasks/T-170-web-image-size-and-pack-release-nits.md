# T-170 Web image size (tracing) + pack-release nits
Role: builder   Lane: WS2 (apps/web/src/lib/csp-manifest.ts, apps/web/scripts) + WS4 (apps/web/Dockerfile)   Wave: after launch (not blocking; staging works)
Status: todo

## Goal
A smaller web image, and `pack-release` that fails loudly on anything unexpected.

## Acceptance criteria
- [ ] Find why the Next standalone layer is 2.88 GB. 🟡 Lead: Turbopack warns "dynamic filesystem access causes tracing of the whole project" at `apps/web/src/lib/csp-manifest.ts:23`. Fix the tracing (static path or `outputFileTracingExcludes`) so only run-time files are traced; report before/after image and layer size (baseline 3.86 GB, 2026-11-28).
- [ ] `pack-release.mjs`: a bundle other than `images/` fails or warns by name instead of being skipped silently; unit test for the no-manifest path.
- [ ] Smoke photo check prints the content-type on failure.
- [ ] Staging hero still ranks cars and serves a photo after deploy (smoke-web `hero_check`); fresh review; `Verified:` on every commit; CI/smoke changes in their own gate PR.

## Inputs
INBOX 2026-11-28 10:45 UTC follow-ups (c) and (e); #241 and #243 reviews; T-168.

## Out of scope
Release format; AppInfra production.

## Handoff notes

## Review
