# Compatibility

Fine-grained compatibility status for `dsh-edge-office`. Verified with `semver.satisfies(v, range, { includePrerelease: true })` against the declared peer range.

## Declared peer range

```
^0.2.0-rc.1 || ^0.2.1-rc.3 || ^0.2.2-rc.1
```

No `engines.dsh` key. For hosts `>=0.2.1-alpha.4` the peer range is the compatibility gate (the `engines.dsh` gate is absent, so peer rules apply).

## Verified host versions

| DSH host line | Covered | Representative version |
| --- | --- | --- |
| 0.1.x | no | 0.1.7-rc.2 — API divergence, not supported |
| 0.2.0 | yes | 0.2.0-rc.1, 0.2.0-rc.2 |
| 0.2.1 | yes | 0.2.1-alpha.4, 0.2.1-rc.3, 0.2.1-rc.5 |
| 0.2.2 | yes | 0.2.2-rc.1, 0.2.2-rc.5 |
| 0.2.3 | yes | 0.2.3-alpha.1, 0.2.3-alpha.2, 0.2.3-alpha.4 |

`^0.2.0-rc.1` is equivalent to `>=0.2.0-rc.1 <0.3.0-0`, so the whole 0.2.x family is covered by the first clause; the later clauses are redundant but harmless.

## Node / pnpm

- Node.js `>=22.19.0` for development/build.
- DSH 0.2.3 host raises its own Node floor to `^24.22.3 || >=26.13.1`; that is a host-side requirement and does not change this plugin's declared surface.

## Status

Compatibility claims here are declaration-level. Per-version runtime verification against an independently installed DSH host is tracked in later releases (`UNIVER_DSH_RUNTIME_ROOT` + farm cell).
