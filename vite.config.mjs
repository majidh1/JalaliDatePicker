import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig(({ mode }) => {
	const minified = mode === "minified";
	const name = minified ? "jalalidatepicker.min" : "jalalidatepicker";
	return {
		build: {
			emptyOutDir: false,
			lib: {
				entry: resolve(import.meta.dirname, "src/index.ts"),
				name: "JalaliDatePicker",
				formats: ["iife"],
				fileName: () => `${name}.js`,
				cssFileName: name
			},
			// Keep the Vite 7 CSS minifier: rounding day widths changes the seven-column layout.
			cssMinify: minified ? "esbuild" : false,
			rolldownOptions: { output: { strict: true } },
			cssTarget: ["chrome80", "firefox80", "safari13"],
			minify: minified
		}
	};
});
