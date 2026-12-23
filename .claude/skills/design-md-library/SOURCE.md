# Source

| | |
| --- | --- |
| Repository | https://github.com/VoltAgent/awesome-design-md |
| What it is | 134 `DESIGN.md` analyses of well-known product sites, one folder per site under `design-md/<slug>/` |
| Count at time of writing | **134** files (checked 2026-12-23) |
| Licence | **MIT** — Copyright (c) 2026 VoltAgent, full text in the upstream `LICENSE` |
| How we use it | fetched on demand from `raw.githubusercontent.com`; **not** vendored into this repo |
| Paid alternative | `getdesign.md` is a paid product from the same authors. Not needed here: the free repo carries the files. |

## Why nothing is copied in

The licence would allow vendoring, but 134 files would become a second design source that drifts from `DESIGN.md` and bloats every clone. The skill fetches the one file a task needs, and `DESIGN.md` stays the only system.

## If the upstream moves

Paths may change. Check the repository's tree (`design-md/<slug>/DESIGN.md`) before assuming a slug exists, and update this file if the layout changes.
