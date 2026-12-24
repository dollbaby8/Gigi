# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`gigi` is a Python CLI that generates photos of one consenting person in new locations and outfits via fal, scores
them for likeness, and applies a camera-style finish. Usage is in `README.md`.

## Commands

```bash
pip install -r requirements.txt
python -m gigi --help
python -m gigi plan --location cafe-street --outfit trench     # dry run: prints fal requests, no cost
python -m gigi judge shoots/<folder> --keep 0                  # score only
```

There is no test suite. Check changes with `plan` and `refine --dry-run`, which need no key.

## Architecture

- `cli.py` holds every command and the state file `refs/refs.json` (reference photos, hosted URLs, `look`, `fixes`).
- `scenes.py` builds prompts from presets or free text. General realism wording lives here; anything specific to the
  person belongs in `look` or `fixes`, not in code.
- `engines.py` builds requests. `payload()` and `refine_payload()` are pure, so dry runs work without network access.
- The stack is `shoot --touch-up`: generate, then `detail.py` edits an enlarged head crop (`refine_payload()`, makeup
  and skin only) and blends the face back, then `finish.py`.
- `falapi.py` is the only module that talks to fal.
- `identity.py` scores likeness (InsightFace), skin texture and apparent age.
- `finish.py` adds lens and sensor characteristics, and writes the IPTC AI-generated tag. Keep that tag.

## Conventions

- `refs/`, `shoots/` and `edits/` hold personal photos and are git-ignored. Never commit them.
- References outweigh prompt wording: fix stubborn facial details with `refine`, then lock them in with `master`.
