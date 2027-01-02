@AGENTS.md

# Claude Code CLI & Headless Delegation Rules

When invoked via `claude.cmd -p` (headless or delegated by Antigravity), follow these rules strictly:

## 1. Default Mode: Read-Only Proposal
- Unless the prompt explicitly states `MODE: APPLY` with a concrete file allowlist, **DO NOT modify, create, or delete any files**. Return structured recommendations, diffs, or code blocks to stdout.
- Even in `MODE: APPLY`, edit **only** the allowlisted paths. Never modify live user-facing copy unless the prompt explicitly confirms user approval.

## 2. Strictly Forbidden Actions
- **NEVER** run `git commit`, `git push`, `git reset`, `git checkout --`, `vercel`, or any deployment or network-mutating command.
- **NEVER** install or upgrade npm packages (`npm install`, `npm update`) unless explicitly instructed in the prompt.
- **NEVER** read, print, search, or reference secrets or local credential files: `Vercel token.txt`, `.env`, `.env.local`, `.env.*.local`, or `.vercel/**` (only `.env.example` may be read).
- **NEVER** start lingering background servers (such as `next dev`).

## 3. Windows & Next.js 16 Runtime Constraints
- Node and npm live at `C:\Program Files\nodejs`. In PowerShell, always use `npm.cmd` / `npx.cmd` and prepend `C:\Program Files\nodejs` to `$env:PATH`.
- This project runs **Next.js 16.5.3 + React 19.3 + Tailwind CSS v4**. Check `node_modules/next/dist/docs/` before using unfamiliar Next.js APIs.

## 4. Architecture, Brand & Security Invariants
- **Hybrid styling:** Main site uses BEM classes + CSS custom properties in `src/app/globals.css` (`--navy`, `--orange`, `--cream`, `--font-jakarta`, `--font-inter`); `/white-glove` uses Tailwind CSS v4 + `wg-*` classes. Preserve zero horizontal overflow (`e2e/layout-qa.spec.ts` asserts `scrollWidth <= clientWidth + 1` across Desktop and Pixel 5 mobile).
- **Canonical brand facts (never invent or alter):**
  - Canonical URL: `https://dcamoving.ca` (never `.com` or `info@dcamoving.com`)
  - Phone: `(416) 832-7474` | Email: `hello@dcamoving.ca` | Address: `53 Sherwood Park Dr, Concord, ON L4K 4X7`
  - Verified proof points: `5.0 ★ on Google`, `200+ reviews`, owner-operated by Denis since 2017. Never fabricate reviews, stats, or insurance dollar figures.
- **Security invariants:** All lead forms must keep `SlideToVerify` (`Human_Check_Token`), the hidden `Website_URL` honeypot, server-side `validateLeadForm`, same-origin CSRF checks, and 12-hour rate limiting. Any new third-party script, image host, or iframe requires a matching CSP update in `next.config.mjs` and a PIPEDA disclosure update in `src/app/privacy/page.tsx`.

## 5. Claude Pro Quota & Output Hygiene
- Never scan or read `node_modules/`, `.next/`, `package-lock.json`, `playwright-report/`, or `test-results/`. Read only the specific files needed for the task.
- Keep responses concise, concrete, and referenced by file path and line number.
