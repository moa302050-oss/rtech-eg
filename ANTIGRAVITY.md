# Running this repo on Google Antigravity

> Index of every harness and which file each one reads: [HARNESSES.md](HARNESSES.md).

Antigravity is Google's agentic IDE plus app, CLI, web and mobile. What matters for Mohamed: **Remote Agents run on Google's servers**, so he can work from the Android app with the laptop closed. This repo already fits it — nothing was added to make it work. This file records what it reads, how to open the repo from the phone, and what does not work.

Checked against the official docs on **2026-12-22**.

## 1. Plans and limits (official)

| Plan | Price | What it gives you |
| --- | --- | --- |
| Individual | **$0/month** | The app, Antigravity Mobile, CLI, IDE extensions and Python SDK; parallel background agents, subagents, browser use, Remote Control and **Remote Agents**; a **baseline agent quota refreshed weekly**; models Gemini Helium and Gemini Hydrogen |
| Google AI Pro | $19.99/month | Everything above plus a quota refreshed every 5 hours and higher weekly limits, `/boost` deep reasoning, multi-agent teamwork, cloud scheduled automations, Gemini Neon / Carbon |

Remote Agents are available on **all individual plans including Free**, on Antigravity Mobile for Android, iOS and iPadOS. Scheduled (cloud) automations need Pro or higher. On a work/Workspace account, hosted remote agents are off by default and an admin has to enable them — and on work accounts **GitHub repository connections are not available on Remote Agents at all**, which matters here: the phone workflow needs a personal Google account.

## 2. Opening this repo from the Android app

1. Install **Antigravity Mobile** on the phone and sign in with the personal Google account.
2. In the composer, switch the runtime from *This Computer* to **Remote**. (Remote Agents do not need a laptop to stay on.)
3. Create a **project** and attach the GitHub repository `moa302050-oss/rtech-eg`. Connecting a GitHub repo is offered to personal accounts only.
4. Open the project and send the first prompt (section 5). Everything the agent needs is already committed: `AGENTS.md` at the root and the skills under `.agents/skills/`.

The same project opens on the web at antigravity.google.com and in the desktop app; a remote conversation can be picked up from any of them.

## 3. What Antigravity reads here (verified, not assumed)

- **Rules:** `AGENTS.md` in the workspace root and in every parent folder up to the repository root. Also `GEMINI.md` and `.agents/rules/*.md`. Rules are cumulative.
- **Skills:** `.agents/skills/<name>/SKILL.md`, scanned **one level deep**. `.agents/skills` is the default; the legacy `.agent/skills` is still read. Frontmatter needs `description`; `name` defaults to the folder name; `disable-slash-command` is optional.
- **Remote Agents:** skills committed under `.agents/skills` in an attached GitHub repo load automatically, and so does `AGENTS.md`. Skills installed only on a local machine do **not** appear in remote sessions.

That is exactly this repo's layout:

```
AGENTS.md                 <- read as rules, already there
.agents/skills/<name>/    <- 35 skills, one symlink per skill into .claude/skills
.claude/skills/<name>/    <- the one real copy of every skill
DESIGN.md                 <- the design system the skills point at
```

Nothing was added for Antigravity. `AGENTS.md` and `.agents/skills/` were already in place for DeepSeek Harness, and Antigravity reads the same two paths.

## 4. What works, and what does not

**Works**
- All 35 skills (31 `rtech-*`, `find-skills`, `agent-reach`, `ponytail`, `skill-inspector`), plus `/<skill-name>` invocation.
- `AGENTS.md`: the read order, the design-system rules, the 390px checks.
- Remote Agents on the Free plan, from the phone, with the repo's rules and skills loaded from GitHub.
- Terminal, previews and browser automation inside the remote environment.

**Does not work / needs care**
- **`.claude/settings.json`** (marketplaces and plugins) is a Claude Code file. Antigravity ignores it; customizations there are `.agents/`, `AGENTS.md`/`GEMINI.md` and `~/.gemini/config/`.
- **Claude-only frontmatter keys.** Antigravity documents `name`, `description` and `disable-slash-command`. Anything else in a `SKILL.md` (`allowed-tools`, `license`, …) has no documented effect. Our skills only use `name` + `description`, so this is fine today.
- **`.claude/skills` is not read by Antigravity.** Only `.agents/skills` (and the legacy `.agent/skills`). That is why the symlinks exist.
- **Symlinks.** `.agents/skills` holds symlinks, not copies. Antigravity's docs do not say whether it follows a symlinked skill folder. If a skill is missing in the app, replace the links with copies for that run (`cp -R .claude/skills/. .agents/skills/`) and remember that copies then have to be re-synced by hand; the git hook will not touch a real directory.
- **Local-only skills and local tools** never reach a remote session. Everything here is committed, so the skills do; the Python/http server used for local previews is not a project dependency, so a remote preview needs its own command.
- **Workspace trust.** Rules and skills load without trusting the folder; executable customizations (hooks, MCP, workspace agents) stay blocked in Restricted Mode until every folder is trusted. This repo has no hooks or MCP config, so nothing is blocked in practice.
- **No dev server is defined.** There is no `package.json` framework here beyond the skills scripts; to preview the demo in a remote session, run `python3 -m http.server 8099` and use the preview/browser tools.

## 5. The first thing to say to it

Send this before anything else, so it follows the design system instead of inventing one:

> Read `AGENTS.md`, then `DESIGN.md`, then `.claude/skills/rtech-design-system/SKILL.md`. Work only from the tokens in `DESIGN.md` — no new colour, no new card or badge, RTL first, Arabic strings exactly as they are in the build. Before you call anything done, check it at 390px and show me a screenshot.

In Arabic, if that is easier on the phone:

> اقرأ `AGENTS.md` بعدين `DESIGN.md` بعدين مهارة `rtech-design-system`. اشتغل بالتوكِنز اللي في `DESIGN.md` بس — مفيش لون جديد ولا كارت جديد، RTL الأول، والنصوص العربي زي ما هي بالحرف. وقبل ما تقول خلصت، شوفها على 390px ووريني سكرين شوت.

## 6. Sources (official)

- Rules, and where `AGENTS.md` / `.agents/rules` are read: https://antigravity.google/docs/rules/
- Skills, `.agents/skills`, frontmatter fields: https://antigravity.google/docs/skills/
- Customization discovery (exact paths, one-level scan depth, trust): https://antigravity.google/docs/customization-discovery/
- Remote Agents (plans, mobile, repo skills, GitHub connections): https://antigravity.google/docs/remote-agents.md
- Pricing and quotas: https://antigravity.google/pricing
