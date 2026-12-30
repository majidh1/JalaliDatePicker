import { describe, expect, it } from "vitest";
import { containsDom, getEventTarget } from "./dom";

describe("delegated clicks", () => {
	it("recognizes the original element of a composed event across a shadow boundary", () => {
		const host = document.createElement("div");
		const root = host.attachShadow({ mode: "open" });
		const child = root.appendChild(document.createElement("button"));
		let origin: EventTarget | null = null;
		let inside = false;
		host.addEventListener("click", (event) => {
			origin = getEventTarget(event);
			inside = containsDom(host, event);
		});
		child.click();
		expect(origin).toBe(child);
		expect(inside).toBe(true);
	});

	it("uses the target for events without a usable composedPath", () => {
		const parent = document.createElement("div");
		const child = parent.appendChild(document.createElement("button"));
		const event = new Event("click");
		child.dispatchEvent(event);
		Object.defineProperty(event, "composedPath", { value: undefined, configurable: true });
		expect(getEventTarget(event)).toBe(child);
		expect(containsDom(parent, event)).toBe(true);
		expect(containsDom(document.createElement("section"), event)).toBe(false);
		Object.defineProperty(event, "composedPath", { value: () => {
			throw new Error("unavailable");
		} });
		expect(getEventTarget(event)).toBe(child);
	});
});
