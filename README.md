# dsh-edge-office

The **decision layer** for an editable Univer sidebar in DeepSeek Harness (DSH), rebuilt as an independent, zero-dependency package from `0.0.0` with fine-grained, per-task releases.

> Status: **decision layer ready** (v0.0.8). The URL builder, edit gate, and narrow-sidebar CSS slice are implemented and unit-tested. This package does **not** bundle the Univer editor — see [INTEGRATION.md](INTEGRATION.md) for how to wire it into a real host.

## What you get

- `buildEditableViewerUrl()` — build the sidebar viewer URL with `mode=embedded&scope=trunk&editable=true`.
- `readMode` / `readEditable` / `trunkEditableNow` — reproduce the upstream edit gate.
- `SIDEBAR_EDIT_CONTROLS_CSS` / `sidebarEditControlsStyleTag()` — keep the edit opt-in visible in a narrow iframe.

All logic is extracted from upstream `dsh-univer-office` v0.6.2, stripped of its 100+ private Univer dependencies, and compiled at pack time with Node 22 (no build dependencies).

## Why a new project

Upstream [`dsh-univer-office`](https://github.com/dream-num/dsh-univer-office) renders `.univer` documents in the DSH right sidebar, but that sidebar is read-only by design when a worktree is pending review. This project isolates the three decisions that make it editable, with its own version line starting at `0.0.0`.

## Docs

- [INTEGRATION.md](INTEGRATION.md) — how to wire the slice into DSH's native sidebar + Univer viewer, and where the boundary is.
- [COMPATIBILITY.md](COMPATIBILITY.md) — verified DSH host versions.

## License

Apache-2.0
