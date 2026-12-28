import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync } from "node:fs";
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
const assets = ["js", "min.js", "css", "min.css", "d.ts"].map((suffix) => `dist/jalalidatepicker.${suffix}`);
assert.deepEqual(files.sort(), ["README.md", "LICENSE", "package.json", ...assets].sort());
execFileSync("tar", ["-xzf", join(dir, pack.filename), "-C", dir, "package/dist", "package/package.json"]);
const manifest = JSON.parse(readFileSync(join(dir, "package/package.json"), "utf8"));
assert.equal(manifest.name, "@majidh1/jalalidatepicker");
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
assert.equal(manifest.version, lock.version);
assert.equal(manifest.version, lock.packages[""].version);
assert.equal(manifest.main, "dist/jalalidatepicker.min.js");
assert.equal(manifest.types, "dist/jalalidatepicker.d.ts");
for (const path of assets) {
	const bytes = readFileSync(join(dir, "package", path));
	assert.ok(bytes.length > 0, `Empty ${path}`);
	assert.ok(bytes.equals(readFileSync(path)), `Packed file and local build differ: ${path}`);
	if (path.endsWith(".min.css")) {
		const css = bytes.toString();
		assert.match(css, /max-width:\s*481px/);
		assert.match(css, /height:\s*100vh\b[^}]*height:\s*100dvh\b/);
		assert.match(css, /top:\s*100vh\b[^}]*top:\s*100dvh\b/);
		assert.match(css, /[;{]backdrop-filter:/);
	}
}
// Resolve the types as an npm consumer, outside the library's tsconfig and test globals.
cpSync(join(dir, "package"), join(dir, "node_modules", manifest.name), { recursive: true });
const consumer = join(dir, "consumer.ts");
copyFileSync("test/types/consumer.ts", consumer);
execFileSync(process.execPath, [
	"node_modules/typescript/bin/tsc", "--strict", "--noEmit", "--target", "es2020",
	"--module", "esnext", "--moduleResolution", "bundler", consumer
], { stdio: "inherit" });
console.log(`Verified ${pack.filename}: ${files.length} files, ${pack.size} bytes, TypeScript consumer passed`);
