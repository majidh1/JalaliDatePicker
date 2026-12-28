import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

// Test the archive users install. Only remove the previous output of this script.
const dir = "tmp/packed-jdp";
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const result = execFileSync(process.execPath, [
	process.env.npm_execpath, "pack", "--ignore-scripts", "--json", "--pack-destination", dir
], { encoding: "utf8" });
const [pack] = JSON.parse(result);
const files = pack.files.map(({ path }) => path);
const assets = ["js", "min.js", "css", "min.css"].map((suffix) => `dist/jalalidatepicker.${suffix}`);
assert.deepEqual(files.sort(), ["README.md", "LICENSE", "package.json", ...assets].sort());
execFileSync("tar", ["-xzf", join(dir, pack.filename), "-C", dir, "package/dist", "package/package.json"]);
const manifest = JSON.parse(readFileSync(join(dir, "package/package.json"), "utf8"));
assert.equal(manifest.name, "@majidh1/jalalidatepicker");
assert.equal(manifest.main, "dist/jalalidatepicker.min.js");
for (const path of assets) {
	const bytes = readFileSync(join(dir, "package", path));
	assert.ok(bytes.length > 0, `Empty ${path}`);
	assert.ok(bytes.equals(readFileSync(path)), `Packed file and local build differ: ${path}`);
}
console.log(`Verified ${pack.filename}: ${files.length} files, ${pack.size} bytes`);
