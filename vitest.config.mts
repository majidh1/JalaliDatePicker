import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: ["src/**/*.test.ts"],
		environment: "jsdom",
		restoreMocks: true,
		allowOnly: !process.env.CI,
		coverage: {
			provider: "v8",
			include: ["src/**/*.ts"],
			exclude: ["src/**/*.test.ts", "src/test/**", "src/models/types.ts", "src/styles-entry.ts"],
			reporter: ["text", "html", "lcov", "json-summary"],
			thresholds: { statements: 96, branches: 90, functions: 98, lines: 97 }
		}
	}
});
