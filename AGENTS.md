<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Auto-Execution Rule

When recommending local terminal commands or automated actions (like running tests, builds, linters, audits, or installations), ALWAYS execute them automatically using the run_command tool instead of asking the user to run them, provided the necessary executables are available in the environment — **except** git commits, git pushes, Vercel deployments, or other live/external mutations, which always require explicit user approval.

# Explicit Approval for Commits, Pushes & Deployments

NEVER commit to git, push code to production, trigger Vercel deployments, or modify live user-facing copy based on assumptions. You MUST ALWAYS wait for the user's explicit approval before committing, pushing, or deploying.

# Full Lifecycle Execution Rule

When asked for a change, ALWAYS develop and test locally first. Wait for explicit user approval before committing, pushing, or deploying live changes.

# Node Environment Rule

The npm, npx, and node executables are located at `C:\Program Files\nodejs\`. Whenever you need to run these commands using the `run_command` tool in Windows PowerShell 5.1, you MUST use their `.cmd` versions explicitly (`npm.cmd`, `npx.cmd`, `claude.cmd`) to avoid PowerShell execution policy errors with `.ps1` files, and prepend the directory to `PATH` (e.g., `$env:PATH = "C:\Program Files\nodejs;" + $env:PATH; npm.cmd run test:e2e`).

# Pre-Push & Pre-Deploy Quality Gate (Match CI)

Before requesting approval to push or deploy, run and pass all local checks that mirror `.github/workflows/ci.yml`:
1. `npm.cmd ci --dry-run` (verifies `package.json` and `package-lock.json` are strictly in sync without local `.npmrc` workarounds)
2. `npm.cmd audit --omit=dev --audit-level=moderate` (zero moderate/high/critical production vulnerabilities)
3. `npm.cmd run lint`
4. `npx.cmd tsc --noEmit`
5. `npx.cmd vitest run`
6. `npm.cmd run build`
7. `npm.cmd run test:e2e` (full Playwright QA pass across Chromium, Firefox, and Mobile Chrome)

If any check fails, fix the root cause before deploying.

# Post-Push GitHub Actions CI Verification Rule

After every approved `git push`, ALWAYS check the GitHub Actions workflow runs for the pushed commit SHA and confirm **every job passes (`success`)**. Pending, cancelled, or unchecked runs do not count as passing. If CI fails, diagnose and fix the root cause immediately — never weaken, skip, or delete a check to get a green run without explicit approval.

# Post-Deploy Live Production Verification Rule

After every approved Vercel production deployment, confirm the intended build is aliased to `https://dcamoving.ca` and run `npm.cmd run verify:prod` (`scripts/verify-prod.mjs`). Report any failure and propose a rollback (never roll back without approval). Whenever public routes or removed routes change, update `scripts/verify-prod.mjs` to match.

# Clean Tree, Dependency & Dependabot Hygiene

- Before proposing a commit, run `git status` and account for every untracked file. Any file that affects installs or builds (lockfiles, config) must be committed or cleanly removed — never rely on untracked local `.npmrc` overrides.
- Commit `package.json` and `package-lock.json` together after any dependency change.
- Never add new npm packages or merge Dependabot PRs without explicit approval, green CI, reviewing release notes for major/breaking upgrades (Next.js, React, Tailwind, Resend, GitHub Actions), and running local E2E + production build checks.

# Security, Secrets, CSP & PIPEDA Sync

- **Environment variable parity:** Any new or renamed env var must be documented in `.env.example`, given a safe non-secret placeholder in `.github/workflows/ci.yml` if needed at build/test time, and synced to Vercel only with user approval. Never print secret values to stdout or commit `.env*` or `Vercel token.txt`.
- **CSP & PIPEDA move together:** Any added or removed third-party script, analytics provider, iframe, image host, or data processor requires matching updates to `next.config.mjs` (CSP) and `src/app/privacy/page.tsx` (PIPEDA disclosures), plus verifying zero browser console CSP violations.
- **Lead-form & API invariants:** Changes to forms or `/api/*` must preserve `SlideToVerify` (`Human_Check_Token`), the `Website_URL` honeypot, `validateLeadForm`, same-origin CSRF checks, and 12-hour rate limiting, with unit/E2E tests covering rejection. Never submit test leads to live production.

# Architecture & Dual-Model Workflow Rules

- **Server Components first:** Default to React Server Components in `src/app/`; add `'use client'` only for interactive islands.
- **Canonical brand consistency:** Always use `https://dcamoving.ca` and `hello@dcamoving.ca` (never `.com` or `info@dcamoving.com`).
- **Dual-model delegation (Antigravity + Claude Pro):** Keep Antigravity as the build/test/git/deploy orchestrator. When delegating to Claude Code CLI (`claude.cmd -p --model sonnet`), default to read-only proposal mode (`--tools "Read,Grep,Glob" --no-session-persistence`) and rely on `CLAUDE.md` + `.claude/settings.json` guardrails.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
