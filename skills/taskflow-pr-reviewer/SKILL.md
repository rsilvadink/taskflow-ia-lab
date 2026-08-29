---
name: taskflow-pr-reviewer
description: Review TaskFlow IA pull requests or local diffs for bugs, security, tests, regressions, and maintainability. Use when asked to review a PR, branch, or diff in this repository; do not use for ordinary implementation work.
---

# TaskFlow PR Reviewer

Use this skill to review a TaskFlow IA pull request, branch, or local diff.
Prioritize concrete bugs, security issues, regressions, missing tests, and
behavioral risks over style preferences.

## Scope

Review only authorized code from the current repository or a PR the user
explicitly asks you to inspect.

Prefer read-only inspection. Do not approve, reject, comment on, merge, push, or
edit code unless the user explicitly asks for that action after seeing the
review.

When reviewing student work, do not read instructor-only exercise hints or
solutions such as:

```text
docs/exercises/**/hints.md
docs/exercises/**/solution.md
plans/**
```

Read project context that is available and appropriate for the branch:

```text
AGENTS.md
docs/PROJECT.md
docs/ARCHITECTURE.md
docs/ROADMAP.md
README.md
```

If those files do not exist in the current branch, continue from the code and
diff.

## Getting the Diff

If the user provides a PR number and `gh` is available, inspect:

```bash
gh pr view <number> --json title,body,baseRefName,headRefName,author,mergeStateStatus,reviewDecision,statusCheckRollup
gh pr diff <number>
gh pr checks <number>
```

If reviewing the current branch, inspect a merge-base diff when possible:

```bash
git status --short --branch
git diff --stat origin/main...HEAD
git diff origin/main...HEAD
```

If `origin/main` is unavailable, fall back to:

```bash
git diff --stat
git diff
```

Also inspect touched files directly when the diff alone is not enough to
understand behavior.

## Review Checklist

Check the areas touched by the diff:

- API contract and backwards compatibility.
- Input validation and error handling.
- Authentication/authorization assumptions if any are introduced.
- Secret handling, logs, environment variables, and accidental credential
  exposure.
- SQL safety, migrations, indexes, query performance, and data consistency.
- Redis/cache invalidation and stale data behavior.
- Frontend state, loading/error feedback, accessibility, and form behavior.
- Test coverage for changed behavior.
- CI, Docker, Terraform, and deploy safety when those files change.
- Alignment with the repository's simple didactic architecture.

Do not report speculative issues as facts. If a concern depends on an
assumption, label it clearly.

## Output Format

Lead with findings, ordered by severity.

For PRs in `rsilvadink/taskflow-ia-lab`, write PR titles, PR descriptions,
reviews, and comments in Brazilian Portuguese.

When posting a review or comment to GitHub for the didactic lab, include this
first line:

```text
Review feita pela skill `taskflow-pr-reviewer`.
```

Use this format for each finding:

```text
[severity] Short title
File/line: path/to/file:line
Evidence: what in the diff/code shows the problem
Impact: what can break or regress
Suggestion: targeted fix or validation
```

Severity values:

```text
critical
high
medium
low
```

After findings, include:

```text
Open questions
Test gaps
Summary
```

If there are no findings, say that clearly and still mention residual risk or
what was not verified.

## Guardrails

- Do not expose secrets found during review; report only file path and variable
  name or secret type.
- Do not suggest broad rewrites when a targeted fix is enough.
- Do not mix course/instructor material into student-facing branches.
- Do not use private bug solutions to review student work.
- Do not claim tests passed unless you ran them or have direct check output.
- Prefer commands that reproduce or validate the finding.

## Suggested Commands

When validation is appropriate, suggest the smallest useful set first:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

For backend-focused changes:

```bash
npm run test --workspace apps/backend
```

For frontend-focused changes:

```bash
npm run test --workspace apps/frontend
```
