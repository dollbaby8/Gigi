# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Status

This repository (`dollbaby8/Gigi`) holds no application source code yet. It currently
vendors three third-party Claude Code skill repositories as git submodules under
`.claude/skills/`. There are no build, test, or lint commands.

When application source code lands, update this file with:

- **Build / test / lint commands** — the exact invocations, including how to run a single test.
- **Architecture overview** — the cross-file structure and data flow that is not obvious from reading any single file.
- **Project-specific conventions** — anything non-obvious about how code in this repo is organized, named, or wired together.

Do not invent commands or architecture; read the actual files that get added and update this file based on them.

## Skill Submodules

Each directory below is a git submodule pointing at an upstream GitHub repository. After
cloning this repo, run `git submodule update --init --recursive` to populate them. To pull
upstream changes, run `git submodule update --remote <path>` and commit the new pointer.
Do not edit files inside a submodule from this repo; changes belong upstream.

| Path | Upstream | Where the skill lives |
|------|----------|-----------------------|
| `.claude/skills/hyperFrames-video-shotcraft` | `louiseliu/hyperFrames-video-shotcraft` | `SKILL.md` at the submodule root (discovered directly by Claude Code), plus a bundled `assets/audio/` library of SFX and BGM |
| `.claude/skills/claude-remotion-skill` | `haidrrrry/claude-remotion-skill` | `remotion-motion-graphics/SKILL.md` with `references/` and `assets/theme.ts`; `examples/` is a Remotion project; `remotion-motion-graphics.skill` is the packaged build from `scripts/build-skill.sh` |
| `.claude/skills/claude-video-editing-god-mode` | `F0rger123/claude-video-editing-god-mode` | A collection of skills under `.agents/skills/<name>/SKILL.md` (add-zooms, cut-silences, cut-mistakes, editing-videos, collage, business-motion-film, and others) |

Only a `SKILL.md` directly under `.claude/skills/<dir>/` is auto-discovered, so of the three
only hyperFrames-video-shotcraft loads as a skill by default. The nested skills in the other
two must be read by path or symlinked into `.claude/skills/` to be used.

## Working Branch

Per the task configuration, development happens on `claude/eager-lamport-ys1oe2`. Commit and push work to that branch.
