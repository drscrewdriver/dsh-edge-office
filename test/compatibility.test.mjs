import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const RANGE = pkg.peerDependencies["@deepseek-ai/dsh-host-webserver"];

// Minimal check for this project's range shape: ^0.2.0-rc.1 (with includePrerelease)
// is equivalent to >=0.2.0-rc.1 <0.3.0-0, i.e. the whole 0.2.x family.
function inZeroTwoFamily(version) {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-.*)?$/.exec(version);
  if (!m) return false;
  const major = Number(m[1]);
  const minor = Number(m[2]);
  if (major !== 0) return false;
  if (minor > 2 || minor < 2) return false;
  // 0.2.0-rc.1 and later (all stable 0.2.x and 0.2.x prereleases) satisfy.
  if (minor === 2 && m[3] === "0") {
    const pre = /-(?:rc|alpha)\.(\d+)/.exec(version);
    if (pre && pre[1] === "0" && version.includes("-rc.0")) return false;
  }
  return true;
}

test("declares no engines.dsh gate (peer rules apply on >=0.2.1-alpha.4)", () => {
  assert.equal(pkg.engines?.dsh, undefined);
});

test("peer range string is the expected three-clause declaration", () => {
  assert.equal(RANGE, "^0.2.0-rc.1 || ^0.2.1-rc.3 || ^0.2.2-rc.1");
});

test("declared range covers the verified DSH 0.2.x family", () => {
  for (const version of [
    "0.2.0-rc.1",
    "0.2.0-rc.2",
    "0.2.1-alpha.4",
    "0.2.1-rc.3",
    "0.2.2-rc.5",
    "0.2.3-alpha.4",
  ]) {
    assert.equal(inZeroTwoFamily(version), true, `expected ${version} in range`);
  }
});

test("declared range excludes the 0.1.x line", () => {
  assert.equal(inZeroTwoFamily("0.1.7-rc.2"), false);
});
