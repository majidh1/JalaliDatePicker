import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const name = "@majidh1/jalalidatepicker";
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function releasePlan(version, registry) {
	const latest = registry["dist-tags"]?.latest;
	assert.equal(registry.name, name);
	assert.ok(stable.test(version) && stable.test(latest), "Only stable x.y.z versions can be released");
	assert.ok(registry.versions?.[latest], "Incomplete npm response");
	if (registry.versions[version]) return "published";
	const next = version.split(".").map(Number);
	const current = latest.split(".").map(Number);
	const part = next.findIndex((value, i) => value !== current[i]);
	assert.ok(next[part] > current[part], `Refusing to replace latest (${latest}) with ${version}`);
	return part === 0 ? "major" : "regular";
}

export function releaseNotes(version, sha) {
	const base = `https://github.com/majidh1/JalaliDatePicker/blob/${sha}`;
	return ["", "-en"].map(suffix => {
		const text = readFileSync(`RELEASE-NOTES${suffix}.md`, "utf8");
		assert.ok(text.includes(`# JalaliDatePicker ${version} `), `Update RELEASE-NOTES${suffix}.md for ${version}`);
		// GitHub Releases resolve relative links against the release page, not the source tree.
		return text.trim().replace(/\]\(([\w-]+\.md)\)/g, `](${base}/$1)`);
	}).join("\n\n---\n\n");
}

export function shouldPublish(registry, version, digest, { RELEASE_VERSION, TESTED_DIGEST, APPROVED_PLAN }) {
	assert.equal(version, RELEASE_VERSION);
	assert.equal(digest, TESTED_DIGEST, "Archive differs from the verified build");
	const plan = releasePlan(version, registry);
	if (plan === "published") {
		// A retry after npm accepted the archive must never release different bytes.
		assert.equal(registry.versions[version].dist.integrity, digest);
		assert.equal(registry["dist-tags"].latest, version);
		return false;
	}
	assert.equal(plan, APPROVED_PLAN, "npm changed; run CI again");
	return true;
}

async function main(mode) {
	const { GITHUB_SHA: sha, GITHUB_OUTPUT: output } = process.env;
	const { version } = JSON.parse(readFileSync("package.json", "utf8"));
	assert.ok(stable.test(version));
	const archive = `tmp/packed-jdp/majidh1-jalalidatepicker-${version}.tgz`;
	const digest = "sha512-" + createHash("sha512").update(readFileSync(archive)).digest("base64");
	const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}`, { signal: AbortSignal.timeout(30000) });
	assert.ok(response.ok, `npm registry returned ${response.status}`);
	const registry = await response.json();
	if (mode === "plan") {
		const plan = releasePlan(version, registry);
		console.log(`${name}@${version}: ${plan} (npm latest: ${registry["dist-tags"].latest})`);
		if (plan !== "published") writeFileSync("tmp/packed-jdp/notes.md", releaseNotes(version, sha));
		appendFileSync(output, `version=${version}\nplan=${plan}\ndigest=${digest}\n`);
		return;
	}

	assert.equal(mode, "publish");
	assert.equal(process.env.GITHUB_REF, "refs/heads/main");
	assert.ok(process.env.ACTIONS_ID_TOKEN_REQUEST_URL, "GitHub OIDC is required");
	if (shouldPublish(registry, version, digest, process.env)) {
		execFileSync("npm", ["publish", archive, "--access", "public", "--ignore-scripts"], { stdio: "inherit" });
	}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	await main(process.argv[2]);
}
