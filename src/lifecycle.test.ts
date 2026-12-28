import { describe, expect, it, vi } from "vitest";
import { element, findDay, loadDatepicker, openPicker } from "./test/picker";

const picker = () => element("jdp-container");
const finishOpening = () => vi.advanceTimersByTime(300);

describe("public API lifecycle", () => {
	it("stays closed when hide runs just before the opening transition ends", async () => {
		const input = await openPicker();
		vi.advanceTimersByTime(299);
		window.jalaliDatepicker.hide();
		finishOpening();
		expect(picker().style.display).toBe("none");
		expect(element("jdp-overlay").style.display).toBe("none");

		window.jalaliDatepicker.show(input);
		findDay(5, 1, 1403)?.click();
		finishOpening();
		expect(input.value).toBe("1403/01/05");
		expect(picker().style.visibility).toBe("hidden");
	});

	it("does not let a previous opening finish the next input's transition", async () => {
		await openPicker();
		vi.advanceTimersByTime(200);
		const second = document.body.appendChild(document.createElement("input"));
		window.jalaliDatepicker.show(second);
		vi.advanceTimersByTime(100);
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
		expect(picker().style.display).toBe("block");
		vi.advanceTimersByTime(200);
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
		expect(picker().style.display).toBe("none");
	});

	it("listens once to dynamically inserted matching inputs after repeated startWatch calls", async () => {
		const jdp = await loadDatepicker();
		const render = vi.fn((day) => day);
		jdp.startWatch({ selector: ".watched", dayRendering: render });
		jdp.startWatch({ zIndex: 1234 });
		const input = document.createElement("input");
		document.body.appendChild(input);
		input.focus();
		expect(document.querySelector("jdp-container")).toBeNull();
		input.blur();
		input.className = "watched";
		input.focus();
		expect(render).toHaveBeenCalledTimes(document.querySelectorAll(".jdp-day").length);
		expect(picker().style.zIndex).toBe("1234");
		expect(document.querySelectorAll("jdp-container")).toHaveLength(1);
	});

	it("keeps manual controls working with autoShow and autoHide off", async () => {
		const jdp = await loadDatepicker();
		jdp.startWatch({ autoShow: false, autoHide: false, showCloseBtn: true, showEmptyBtn: false, showTodayBtn: false });
		const input = document.createElement("input");
		input.dataset.jdp = "";
		document.body.appendChild(input);
		input.focus();
		expect(document.querySelector("jdp-container")).toBeNull();
		jdp.show(input);
		finishOpening();
		document.body.click();
		expect(picker().style.display).toBe("block");
		expect(picker().querySelectorAll(".jdp-btn-empty,.jdp-btn-today")).toHaveLength(0);
		element(".jdp-btn-close").click();
		expect(picker().style.display).toBe("none");
	});

	it("ignores internal clicks, closes on outside click and blurs on Escape", async () => {
		const input = await openPicker({ autoReadOnlyInput: true });
		finishOpening();
		expect(input.readOnly).toBe(true);
		input.click();
		element(".jdp-days-header").click();
		expect(picker().style.visibility).toBe("visible");
		document.body.click();
		expect(picker().style.visibility).toBe("hidden");
		input.focus();
		window.jalaliDatepicker.show(input);
		finishOpening();
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
		expect(picker().style.visibility).toBe("visible");
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
		expect(picker().style.visibility).toBe("hidden");
		expect(document.activeElement).not.toBe(input);
	});

	it("moves scroll tracking between parents and stops repositioning after hide", async () => {
		const jdp = await loadDatepicker();
		jdp.startWatch();
		const parents = [document.createElement("div"), document.createElement("div")];
		const inputs = parents.map((parent) => {
			parent.style.overflowY = "auto";
			document.body.appendChild(parent);
			return parent.appendChild(document.createElement("input"));
		});
		jdp.show(inputs[0]);
		jdp.show(inputs[1]);
		const bounds = vi.spyOn(inputs[1], "getBoundingClientRect");
		parents[0].dispatchEvent(new Event("scroll"));
		expect(bounds).not.toHaveBeenCalled();
		parents[1].dispatchEvent(new Event("scroll"));
		window.dispatchEvent(new Event("resize"));
		expect(bounds).toHaveBeenCalledTimes(2);
		jdp.hide();
		parents[1].dispatchEvent(new Event("scroll"));
		window.dispatchEvent(new Event("resize"));
		expect(bounds).toHaveBeenCalledTimes(2);
	});

	it("reattaches the picker and its overlay when a modal is recreated", async () => {
		const modal = document.createElement("section");
		modal.id = "modal";
		document.body.appendChild(modal);
		const input = await openPicker({ container: "#modal" });
		const first = picker();
		modal.replaceWith(modal.cloneNode(false));
		window.jalaliDatepicker.show(input);
		expect(picker()).not.toBe(first);
		expect(document.querySelectorAll("#modal jdp-container, #modal jdp-overlay")).toHaveLength(2);
	});

	it("reports a missing custom container", async () => {
		await expect(openPicker({ container: "#missing" })).rejects.toThrow("Parent element not found: #missing");
	});

	it.each([
		["left", 320, 320],
		["right", 320, 180],
		["center", 320, 250],
		["center", 870, 690],
		["right", 950, 690],
		["right", 10, 0]
	] as const)("positions %s at x=%i and flips above the input next to the bottom edge", async (position, x, expected) => {
		const input = await openPicker({ position, topSpace: 7, bottomSpace: 12 });
		vi.spyOn(document.body, "offsetWidth", "get").mockReturnValue(1000);
		vi.spyOn(picker(), "offsetWidth", "get").mockReturnValue(300);
		vi.spyOn(picker(), "offsetHeight", "get").mockReturnValue(350);
		vi.spyOn(input, "getBoundingClientRect").mockReturnValue(new DOMRect(x, window.innerHeight - 80, 160, 30));
		window.dispatchEvent(new Event("resize"));
		expect(picker().style.left).toBe(`${expected}px`);
		expect(picker().style.top).toBe(`${window.innerHeight - 80 - 350 - 12}px`);
	});
});
