#!/bin/sh
# Make this repo's skills available in every project on this machine.
#
# The repo keeps one copy of every skill in .claude/skills. This script links
# each of them into the two user-level locations the harnesses read:
#
#   ~/.claude/skills/<name>   Claude Code
#   ~/.agents/skills/<name>   DeepSeek Harness, Antigravity, Codex CLI
#
# Links point back at this repo, so editing a skill here changes it everywhere
# and there is never a second copy.
#
#   scripts/install-skills.sh              install / repair (safe to run twice)
#   scripts/install-skills.sh --dry-run    show what would change
#   scripts/install-skills.sh --uninstall  remove only the links that point here
#
# Never overwrites a real directory or a file it did not create; it warns instead.

set -u

ROOT=$(cd "$(dirname "$0")/.." && pwd)
SRC="$ROOT/.claude/skills"
DEST_CLAUDE="$HOME/.claude/skills"
DEST_AGENTS="$HOME/.agents/skills"

DRY=0
MODE=install
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY=1 ;;
    --uninstall) MODE=uninstall ;;
    -h|--help)
      sed -n '2,18p' "$0" | sed 's/^# \{0,1\}//'
      exit 0 ;;
    *) echo "install-skills: unknown option $arg" >&2; exit 2 ;;
  esac
done

if [ ! -d "$SRC" ]; then
  echo "install-skills: $SRC not found — run this from the repo." >&2
  exit 1
fi

added=0
repaired=0
removed=0
kept=0
warned=0

# Points at a skill of ours: the link target is inside this repo's .claude/skills.
is_ours() {
  target=$1
  case "$target" in
    "$SRC"/*) return 0 ;;
    *) return 1 ;;
  esac
}

resolve() {
  # absolute target of a symlink, without requiring the target to exist
  readlink -f "$1" 2>/dev/null || true
}

do_link() {
  dest=$1
  name=$2
  want="$SRC/$name"
  link="$dest/$name"

  if [ -L "$link" ]; then
    cur=$(resolve "$link")
    if [ "$cur" = "$(resolve "$want")" ] && [ -f "$link/SKILL.md" ]; then
      return 0                      # already right
    fi
    if [ -n "$cur" ] && is_ours "$cur"; then
      if [ "$DRY" = 1 ]; then echo "  repair  $link"; else rm -f "$link"; ln -s "$want" "$link"; fi
      repaired=$((repaired+1))
      return 0
    fi
    echo "  warn    $link points elsewhere ($(readlink "$link")) — left alone"
    warned=$((warned+1))
    return 0
  fi

  if [ -e "$link" ]; then
    echo "  warn    $link exists and is not a link — left alone"
    warned=$((warned+1))
    return 0
  fi

  if [ "$DRY" = 1 ]; then echo "  add     $link"; else ln -s "$want" "$link"; fi
  added=$((added+1))
}

remove_link() {
  link=$1
  [ -L "$link" ] || return 0
  cur=$(resolve "$link")
  if is_ours "$cur"; then
    if [ "$DRY" = 1 ]; then echo "  remove  $link"; else rm -f "$link"; fi
    removed=$((removed+1))
  fi
}

for dest in "$DEST_CLAUDE" "$DEST_AGENTS"; do
  if [ "$MODE" = uninstall ]; then
    [ -d "$dest" ] || continue
    echo "$dest"
    for link in "$dest"/*; do
      [ -e "$link" ] || [ -L "$link" ] || continue
      remove_link "$link"
    done
    continue
  fi

  if [ "$DRY" = 0 ]; then mkdir -p "$dest" || { echo "install-skills: cannot create $dest" >&2; exit 1; }; fi
  echo "$dest"

  # 1. every skill in the repo
  for dir in "$SRC"/*; do
    [ -d "$dir" ] || continue
    name=$(basename "$dir")
    [ -f "$dir/SKILL.md" ] || continue
    do_link "$dest" "$name"
  done

  # 2. links that point into this repo but whose skill is gone
  for link in "$dest"/*; do
    [ -L "$link" ] || continue
    cur=$(resolve "$link")
    is_ours "$cur" || continue
    if [ ! -f "$cur/SKILL.md" ]; then
      if [ "$DRY" = 1 ]; then echo "  prune   $link"; else rm -f "$link"; fi
      removed=$((removed+1))
    fi
  done
done

count=$(find "$SRC" -maxdepth 2 -name SKILL.md | wc -l | tr -d ' ')
if [ "$MODE" = uninstall ]; then
  echo "install-skills: removed $removed link(s) that pointed into this repo"
  [ "$DRY" = 1 ] && echo "install-skills: dry run — nothing was changed"
  exit 0
fi

if [ "$added$repaired$removed" = "000" ] && [ "$warned" = "0" ]; then
  echo "install-skills: nothing to do — $count skills already linked in both locations"
else
  echo "install-skills: $count skills in the repo — added $added, repaired $repaired, pruned $removed, warnings $warned"
fi
[ "$DRY" = 1 ] && echo "install-skills: dry run — nothing was changed"
exit 0
