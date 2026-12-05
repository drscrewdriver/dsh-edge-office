// Sidebar-edit MVP end-to-end over the built Viewer served by a real Gateway.
// Validates (C) the standalone topbar edit control stays visible in a narrow sidebar iframe,
// and the review-preserving write-back path (draft worktree -> ready -> merge -> trunk persists).
import type { Browser, Page } from 'puppeteer-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { launchRenderBrowser } from '../support/browser.ts'
import { populateTrunk, startGateway, type GatewayHarness, type PopulatedTrunk } from '../support/gateway.ts'

describe('editable sidebar MVP (change C + write-back)', () => {
  let gateway: GatewayHarness
  let trunk: PopulatedTrunk
  let browser: Browser

  beforeAll(async () => {
    gateway = await startGateway()
    trunk = await populateTrunk(gateway)
    browser = await launchRenderBrowser()
  }, 180_000)

  afterAll(async () => {
    await browser?.close()
    await gateway?.dispose()
  })

  async function openStandaloneTrunk(page: Page, width: number): Promise<void> {
    await page.setViewport({ width, height: 720, deviceScaleFactor: 1 })
    // No mode=embedded: standalone shell keeps the Topbar where the edit control lives.
    await page.goto(
      `${gateway.origin}/?file=${encodeURIComponent(gateway.fileKey)}&unit=${encodeURIComponent(trunk.sheet)}&sidebar=collapsed&lang=en-US`,
      { waitUntil: 'domcontentloaded' }
    )
    await page.waitForFunction(
      () =>
        window.univerAPI !== undefined &&
        window.univerAPI.getCurrentLifecycleStage() ===
          window.univerAPI.Enum.LifecycleStages.Steady,
      { timeout: 30_000 }
    )
  }

  it('keeps the topbar edit control visible in a narrow sidebar viewport (#sidebar-edit)', async () => {
    const page = await browser.newPage()
    try {
      await openStandaloneTrunk(page, 360)
      const control = '[data-slot="topbar-edit"]'
      await page.waitForSelector(control, { visible: true })
      const box = await page.$eval(control, (el) => {
        const r = el.getBoundingClientRect()
        return { x: r.x, right: r.right, width: r.width, height: r.height }
      })
      // shrink-0 keeps it at non-zero size and inside the 360px viewport (no clipping).
      expect(box.width).toBeGreaterThan(0)
      expect(box.height).toBeGreaterThan(0)
      expect(box.right).toBeLessThanOrEqual(362)
      // A merged trunk with no pending worktree reads as editable (Pencil badge).
      const label = await page.$eval(control, (el) => el.textContent ?? '')
      expect(label.toLowerCase()).toContain('edit')
    } finally {
      await page.close()
    }
  })

  it('persists a Sheet edit through the review-preserving worktree merge (#sidebar-edit)', async () => {
    const worktreeId = await gateway.createWorktree('sidebar cell edit')
    const written = await gateway.execute(
      worktreeId,
      trunk.sheet,
      'workbook.getActiveSheet().getRange("B2").setValue("edited-in-sidebar"); return "ok";'
    )
    expect(written).toMatchObject({ committed: true, value: 'ok' })
    await gateway.transition(worktreeId, 'ready', 'ready')
    await gateway.transition(worktreeId, 'merge', 'merged')
    // A fresh worktree inherits the merged current version; read B2 there to confirm
    // the edit persisted to the trunk (the harness has no direct trunk-read path).
    const verifyId = await gateway.createWorktree('verify merge')
    const read = await gateway.execute(
      verifyId,
      trunk.sheet,
      'return workbook.getActiveSheet().getRange("B2").getValue();'
    )
    expect(read.value).toBe('edited-in-sidebar')
  })
})

declare global {
  interface Window {
    univerAPI?: {
      Enum: { LifecycleStages: { Steady: number } }
      getCurrentLifecycleStage(): number
    }
  }
}
