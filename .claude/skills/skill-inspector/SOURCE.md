# Source

**This folder is `skill-inspector`, copied unmodified from its author's public repository.**

> **Precedence in this repository.** The `rtech-*` skills in `.claude/skills/` are this project's own and take precedence. This skill must not modify, overwrite, rename or remove any `rtech-*` skill, and must not replace one without asking first.

| | |
| --- | --- |
| Upstream | https://github.com/NVIDIA/SkillSpector |
| File taken | `skills/skill-inspector/SKILL.md` |
| Exact URL | https://raw.githubusercontent.com/NVIDIA/SkillSpector/main/skills/skill-inspector/SKILL.md |
| Blob SHA (git) | `0c3f287288` — verified byte-identical with `git hash-object` after download |
| Last upstream commit touching the file | `2d13acf54a34b34fd6d08f9cfdd51af0d6b4b8d4`, 2026-11-29, "fix(skill-inspector): resolve the installed artefact, not the default-branch clone (#1112) (#1119)" |
| License | Apache-2.0 — Copyright NVIDIA Corporation. No NOTICE file upstream.. Full text in `LICENSE` in this folder |
| Pulled on | 2026-12-21 |

This is NVIDIA SkillSpector's own skill file. Its frontmatter name is `skill-inspector`, so the folder here matches that name. The tool it drives (`pip install skillspector`) is installed separately; the skill does not bundle it.

## Updating

Re-download the raw files, confirm `git hash-object` matches the blob SHA from the GitHub API, and update this table. Keep the precedence note.
