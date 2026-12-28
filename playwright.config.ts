import { defineConfig } from "@playwright/test";

export default defineConfig({
	testDir: "./test/browser",
	forbidOnly: !!process.env.CI,
	workers: 2,
	retries: 0,
	reporter: [["list"], ["html", { open: "never" }]],
	use: {
		viewport: { width: 1100, height: 800 },
		timezoneId: "Asia/Tehran",
		trace: "retain-on-failure",
		screenshot: "only-on-failure"
	},
	projects: [
		{ name: "chromium", use: { browserName: "chromium", channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL } },
		{ name: "firefox", use: { browserName: "firefox" } },
		{ name: "webkit", use: { browserName: "webkit" } }
	]
});
