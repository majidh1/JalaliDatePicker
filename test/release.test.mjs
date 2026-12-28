import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { releaseNotes, releasePlan, shouldPublish } from "../.github/release.mjs";

const registry = {
	name: "@majidh1/jalalidatepicker",
	"dist-tags": { latest: "1.9.9" },
	versions: { "1.0.0": {}, "1.9.9": {} }
};

test("require approval for a new major and compare other versions numerically", () => {
	assert.equal(releasePlan("2.0.0", registry), "major");
	assert.equal(releasePlan("3.1.1", registry), "major");
	assert.equal(releasePlan("1.10.0", registry), "regular");
	assert.equal(releasePlan("1.9.10", registry), "regular");
});

test("skip published versions and reject downgrades, prereleases and incomplete responses", () => {
	assert.equal(releasePlan("1.0.0", registry), "published");
	assert.equal(releasePlan("1.9.9", registry), "published");
	for (const version of ["1.9.8", "2.0.0-beta.1", "v2.0.0", "2.0", "02.0.0"]) {
		assert.throws(() => releasePlan(version, registry));
	}
	assert.throws(() => releasePlan("2.0.0", { ...registry, versions: {} }));
	assert.throws(() => releasePlan("2.0.0", { ...registry, name: "another-package" }));
});

test("reject a different archive, version or release plan after approval", () => {
	const approved = { RELEASE_VERSION: "2.0.0", TESTED_DIGEST: "digest", APPROVED_PLAN: "major" };
	assert.equal(shouldPublish(registry, "2.0.0", "digest", approved), true);
	assert.throws(() => shouldPublish(registry, "2.0.0", "changed", approved));
	assert.throws(() => shouldPublish(registry, "2.0.1", "digest", approved));
	assert.throws(() => shouldPublish(registry, "2.0.0", "digest", { ...approved, APPROVED_PLAN: "regular" }));
});

test("retry only when npm already has the tested archive as latest", () => {
	const approved = { RELEASE_VERSION: "2.0.0", TESTED_DIGEST: "digest", APPROVED_PLAN: "major" };
	const published = {
		...registry,
		"dist-tags": { latest: "2.0.0" },
		versions: { ...registry.versions, "2.0.0": { dist: { integrity: "digest" } } }
	};
	assert.equal(shouldPublish(published, "2.0.0", "digest", approved), false);
	assert.throws(() => shouldPublish({ ...published, "dist-tags": registry["dist-tags"] }, "2.0.0", "digest", approved));
	published.versions["2.0.0"].dist.integrity = "another archive";
	assert.throws(() => shouldPublish(published, "2.0.0", "digest", approved));
});

test("build bilingual release notes with links pinned to the tested commit", () => {
	const { version } = JSON.parse(readFileSync("package.json", "utf8"));
	const notes = releaseNotes(version, "test-commit");
	assert.ok(notes.includes("/blob/test-commit/ChangeLog.md"));
	assert.ok(notes.includes("/blob/test-commit/ChangeLog-en.md"));
	assert.throws(() => releaseNotes("0.0.0", "test-commit"));
});
