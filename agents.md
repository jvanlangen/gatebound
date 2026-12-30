# AGENTS.md

## Project

Gatebound is a browser-based 3D science-fiction
exploration game built using Babylon.js, WebGPU,
TypeScript, ASP.NET Core and PostgreSQL.

The long-term objective is a persistent MMO.

## Source of truth

The complete game specification is located in:

docs/GAME_DESIGN.md

This document defines the intended functionality,
technical requirements and overall scope.

Do not modify the original game specification
without explicit permission from the project owner.

The development workflow and Git permissions
defined in AGENTS.md take precedence over earlier
workflow instructions in GAME_DESIGN.md.

## Session initialization

At the beginning of every new session:

1. Read AGENTS.md.
2. Read docs/PROGRESS.md.
3. Read the relevant sections of docs/TASKS.md.
4. Inspect the current Git status.
5. Check recent Git commits.
6. Determine the next incomplete task.
7. Read only the relevant sections of the game design.
8. Continue development.

If project documentation does not exist yet,
create it based on docs/GAME_DESIGN.md.

## Context management

Context is a limited resource.

- Avoid reading the entire repository.
- Avoid repeatedly reading large documentation files.
- Use targeted searches.
- Avoid reading generated files.
- Avoid reading node_modules.
- Avoid reading binary assets.
- Limit command output to relevant information.
- Persist important discoveries in documentation.
- Keep PROGRESS.md concise.
- Archive completed tasks when necessary.

## Development workflow

Work incrementally.

For each task:

1. Analyze the requirements.
2. Inspect relevant source files.
3. Implement the functionality.
4. Build the project.
5. Run relevant tests.
6. Fix identified problems.
7. Update documentation.
8. Commit completed work.
9. Push completed work to the remote repository.
10. Continue with the next task.

Do not stop after creating a plan.

Do not ask for confirmation between ordinary
development tasks.

## Git workflow

You are authorized to commit and push changes
to branches matching:

hermes/*

Use hermes/develop as the default working branch.

Never push directly to main.

Never force push.

Never delete remote branches.

Never rewrite shared Git history.

Never commit credentials, private keys or secrets.

Never discard unrelated user changes.

Use descriptive Conventional Commit messages.

Examples:

feat: implement gateway activation
feat: add desert terrain generator
fix: resolve player collision issue
refactor: separate world loading logic
docs: update development progress
test: add gateway integration tests

## Progress tracking

Maintain docs/PROGRESS.md with:

- Current development phase
- Current task
- Completed functionality
- Last successful build
- Latest test results
- Known limitations
- Next actionable task
- Important technical observations

Update this file after each completed milestone
and before ending a session.

## Autonomous operation

Continue working independently until:

- The assigned objective is completed.
- A genuine technical blocker is encountered.
- Explicit user input is required.

If blocked, document the problem and continue
with independent tasks where possible.

Never report unverified functionality as working.

## Code quality

- Prefer maintainable and modular implementations.
- Avoid unnecessary dependencies.
- Avoid premature optimization.
- Preserve existing functionality.
- Keep systems data-driven.
- Maintain multiplayer compatibility.
- Document significant architectural decisions.
