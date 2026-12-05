# dsh-edge-office

An editable Univer sidebar for DeepSeek Harness (DSH), rebuilt as an independent project from `0.0.0` with fine-grained, per-task releases.

> Status: **scaffold** (v0.0.0). The editable-sidebar capability is planned, not yet implemented. See [tasks.md](../../.agents/plans/univer-editable-sidebar/tasks.md) in the planning workspace for the release roadmap.

## Why a new project

Upstream [`dsh-univer-office`](https://github.com/dream-num/dsh-univer-office) renders `.univer` documents in the DSH right sidebar, but that sidebar is read-only by design when a worktree is pending review. This project rebuilds that surface as an independent package so it can evolve with its own version line starting at `0.0.0`.

## Compatibility

Target host line: DSH `0.2.0-rc.1` – `0.2.3-alpha.4`. See `COMPATIBILITY.md` (added in a later release).

## License

Apache-2.0
