# Source

**This folder is `agentphone`, copied unmodified from its author's public repository.**

> **Precedence in this repository.** The `rtech-*` skills in `.claude/skills/` are this project's own and take precedence. This skill must not modify, overwrite, rename or remove any `rtech-*` skill, and must not replace one without asking first.

| | |
| --- | --- |
| Upstream | https://github.com/AgentPhone-AI/skills |
| Files taken | `SKILL.md`, `references/rest-api.md`, `references/mcp-tools.md`, `.mcp.json` |
| Exact URLs | https://raw.githubusercontent.com/AgentPhone-AI/skills/main/SKILL.md , .../references/rest-api.md , .../references/mcp-tools.md , .../.mcp.json |
| Blob SHAs (git) | `SKILL.md` `3fc91a167397183abd8db25e46ebfd9b3609232c` · `rest-api.md` `a2cbc74e6b827fb5203ece4943b1ec8bd62c3120` · `mcp-tools.md` `8d66d7c1f3b47f5de5802acbbd20378f7c0520cd` · `.mcp.json` `dc99196f608b79ce1a48b8a1f80c1c1c8b594f5c` — all verified byte-identical with `git hash-object` after download |
| Upstream version | skill `0.8.0` (from `SKILL.md` frontmatter and `.claude-plugin/plugin.json`) |
| Last upstream commits touching these files | `4977ec5fbb218c4e88b1dd2df8e6323a626b5014` 2026-11-13 (`SKILL.md`, `mcp-tools.md`) · `f3efa13866e890692b0154e8b7009a413085bb21` 2026-09-04 (`rest-api.md`) · `2a08f0dc30df9d11459f6692b0779f8e60b6bc02` 2026-08-24 (`.mcp.json`) |
| License | MIT — stated in the upstream `README.md` and in `.claude-plugin/plugin.json`. The upstream repository carries no `LICENSE` file, so none was copied. |
| Pulled on | 2027-01-01 |

## Not copied

The upstream repo also holds `README.md`, `.gitignore` and `.claude-plugin/plugin.json`. They belong to the plugin wrapper, not to the skill, so they are not here.

## Installing it did nothing

Nothing in this folder runs at install time. There is no script, no dependency, and no credential. Keeping the folder in the repo costs nothing.

To actually use it, one of these is needed, and neither exists yet:

- **API key path** — `AGENTPHONE_API_KEY` in the environment, then plain HTTP calls to `https://api.agentphone.ai` (see `references/rest-api.md`).
- **MCP path** — the hosted server `https://mcp.agentphone.ai/mcp` with a browser OAuth sign-in. The `.mcp.json` in this folder is inert: Claude Code reads `.mcp.json` at the project root, not inside a skill folder. Enabling it is a separate decision.

Using it for real also means an account and a paid US/Canada number. See the pricing on https://agentphone.ai/pricing before switching anything on.

## Updating

Re-download the raw files, confirm `git hash-object` matches the blob SHA from the GitHub API, and update this table. Keep the precedence note.
