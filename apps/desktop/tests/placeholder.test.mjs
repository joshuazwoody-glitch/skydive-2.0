import test from "node:test";
import assert from "node:assert/strict";

test("desktop package metadata identifies the standalone product", async () => {
  const packageJson = await import("../package.json", { with: { type: "json" } });
  assert.equal(packageJson.default.name, "skydive-desktop");
  assert.equal(packageJson.default.private, true);
});
