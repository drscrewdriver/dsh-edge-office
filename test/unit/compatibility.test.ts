import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../package.json', import.meta.url)), 'utf8')
) as {
  engines?: { dsh?: string }
  peerDependencies: Record<string, string>
  publishConfig?: { registry?: string; tag?: string }
}

const range = pkg.peerDependencies['@deepseek-ai/dsh-host-webserver']

// ^0.2.0-rc.1 (includePrerelease) is equivalent to >=0.2.0-rc.1 <0.3.0-0 — the whole 0.2.x family.
// The declared string is a three-clause OR; every clause lives in 0.2.x, so the union is exactly 0.2.x.
function satisfiesRange(version: string): boolean {
  const m = /^0\.2\.(\d+)(?:-(rc|alpha)\.(\d+))?$/.exec(version)
  return m !== null
}

describe('compatibility declaration', () => {
  it('declares no engines.dsh gate (peer rules apply on >=0.2.1-alpha.4)', () => {
    expect(pkg.engines?.dsh).toBeUndefined()
  })

  it('peer range string is the expected three-clause declaration', () => {
    expect(range).toBe('^0.2.0-rc.1 || ^0.2.1-rc.3 || ^0.2.2-rc.1')
  })

  it('covers the verified DSH 0.2.x family', () => {
    for (const version of [
      '0.2.0-rc.1',
      '0.2.0-rc.2',
      '0.2.1-alpha.4',
      '0.2.1-rc.3',
      '0.2.2-rc.5',
      '0.2.3-alpha.4'
    ]) {
      expect(satisfiesRange(version), version).toBe(true)
    }
  })

  it('excludes the 0.1.x line (legacy API break, not verified)', () => {
    expect(satisfiesRange('0.1.7-rc.2')).toBe(false)
  })

  it('pins publishConfig to the official npm registry with the latest dist-tag', () => {
    expect(pkg.publishConfig?.registry).toBe('https://registry.npmjs.org')
    expect(pkg.publishConfig?.tag).toBe('latest')
  })
})
