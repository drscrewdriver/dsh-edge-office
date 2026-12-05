import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  buildEditableViewerUrl,
  readEditable,
  readMode,
  trunkEditableNow
} from '../../src/editable-viewer-url.ts'

const read = (rel: string): string =>
  readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8')

// The sidebar MVP rests on three decisions that must hold together:
// (A) the trunk viewerUrl stays in the standalone shell and never forces editable=true,
// (B) trunkEditableNow() mirrors app.tsx so the pending-worktree review gate is preserved,
// (C) the topbar edit control cannot be squeezed out of a narrow iframe (CSS).

describe('change A — sidebar viewer URL preserves the review gate', () => {
  it('default build is standalone trunk with no forced editable flag', () => {
    const p = new URL(
      buildEditableViewerUrl({
        viewerBase: 'http://127.0.0.1:9080/univer-viewer/',
        fileKey: 'abc123',
        sessionId: 'sess-1'
      })
    ).searchParams
    expect(p.get('file')).toBe('abc123')
    expect(p.get('mode')).toBeNull()
    expect(p.get('scope')).toBeNull()
    expect(p.get('editable')).toBeNull()
    expect(p.get('sessionId')).toBe('sess-1')
    expect(p.get('worktree')).toBeNull()
  })

  it('embedded+editable opt-in stays available for explicit draft-worktree callers', () => {
    const p = new URL(
      buildEditableViewerUrl({
        viewerBase: 'http://127.0.0.1:9080/univer-viewer',
        fileKey: 'abc123',
        embedded: true,
        editable: true
      })
    ).searchParams
    expect(p.get('mode')).toBe('embedded')
    expect(p.get('scope')).toBe('trunk')
    expect(p.get('editable')).toBe('true')
  })

  it('the shipped gateway service does not append editable=true to the trunk viewerUrl', () => {
    const src = read('../../src/host/provider/gateway-univer-service.ts')
    // Grab the block that builds the top-level (sidebar) viewerUrl.
    const viewerBlock = src.slice(src.indexOf('viewerUrl: includeViewerUrls'))
    const firstUrl = viewerBlock.slice(0, viewerBlock.indexOf('worktrees: entries'))
    expect(firstUrl).toContain('file=${encodeURIComponent(fileKeyOf(file))}')
    expect(firstUrl).not.toContain('editable=true')
    expect(firstUrl).not.toContain('mode=embedded')
  })
})

describe('change B — trunkEditableNow mirrors app.tsx review gate', () => {
  it('decodes only literal true/false for the editable flag', () => {
    expect(readEditable(new URLSearchParams('editable=true'))).toBe(true)
    expect(readEditable(new URLSearchParams('editable=false'))).toBe(false)
    expect(readEditable(new URLSearchParams(''))).toBeNull()
    expect(readMode(new URLSearchParams('mode=embedded'))).toBe('embedded')
    expect(readMode(new URLSearchParams('mode=bogus'))).toBe('standalone')
  })

  it('an embedded editable=true opt-in overrides pending worktrees', () => {
    const embedded = new URLSearchParams('mode=embedded&scope=trunk&editable=true')
    expect(trunkEditableNow(embedded, 3, false)).toBe(true)
  })

  it('standalone stays read-only while worktrees are pending, until opt-in', () => {
    const standalone = new URLSearchParams('')
    expect(trunkEditableNow(standalone, 1, false)).toBe(false)
    expect(trunkEditableNow(standalone, 1, true)).toBe(true)
    expect(trunkEditableNow(standalone, 0, false)).toBe(true)
  })
})

describe('change C — narrow-iframe edit control stays visible', () => {
  it('the topbar edit control group is shrink-0 with a stable test hook', () => {
    const src = read('../../src/viewer-app/ui/app-view.tsx')
    expect(src).toContain('data-slot="topbar-edit"')
    const hook = src.slice(src.indexOf('data-slot="topbar-edit"'))
    const groupClass = hook.slice(0, hook.indexOf('>')).match(/className="([^"]+)"/)
    expect(groupClass?.[1]).toContain('shrink-0')
  })
})
