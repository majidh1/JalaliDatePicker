import { describe, expect, it, vi } from "vitest";
import { element, findDay, loadDatepicker, openPicker } from "./test/picker";

const picker = () => element("jdp-container");
const finishOpening = () => vi.advanceTimersByTime(300);

describe("public API lifecycle", () => {
	it.each(["date", "clear", "time"] as const)("keeps the next input open when a %s change handler moves focus", async (action) => {
		const input = await openPicker({}, "", action === "time" ? { jdpOnlyTime: "" } : {});
		const next = document.body.appendChild(document.createElement("input"));
		next.dataset.jdp = "";
		next.value = "1403/02/01";
		input.addEventListener("jdp:change", () => next.focus());
		finishOpening();
		if (action === "date") findDay(3, 1, 1403)?.click();
		else element(action === "clear" ? ".jdp-btn-empty" : ".jdp-btn-today").click();
		finishOpening();
		expect(document.activeElement).toBe(next);
		expect(picker().style.display).toBe("block");
		findDay(5, 2, 1403)?.click();
		expect(next.value).toBe("1403/02/05");
	});

	it("keeps a single usable panel and overlay when Node.isConnected is unavailable", async () => {
		const descriptor = Object.getOwnPropertyDescriptor(Node.prototype, "isConnected");
		Reflect.deleteProperty(Node.prototype, "isConnected");
		try {
			const input = await openPicker({ useDropDownYears: false });
			const panel = picker();
			expect(document.querySelectorAll("jdp-container")).toHaveLength(1);
			expect(document.querySelectorAll("jdp-overlay")).toHaveLength(1);
			expect(panel.querySelectorAll(".jdp-day")).toHaveLength(35);
			window.jalaliDatepicker.updateOptions({ zIndex: 1800 });
			expect(panel.style.zIndex).toBe("1800");
			expect(element("jdp-overlay").style.zIndex).toBe("1799");
			findDay(4, 1, 1403)?.click();
			expect(input.value).toBe("1403/01/04");
			window.jalaliDatepicker.show(input);
			expect(picker()).toBe(panel);
			panel.remove();
			window.jalaliDatepicker.show(input);
			expect(picker()).not.toBe(panel);
			expect(document.querySelectorAll("jdp-overlay")).toHaveLength(1);
		} finally {
			if (descriptor) Object.defineProperty(Node.prototype, "isConnected", descriptor);
		}
	});

	it("finds the nearest modal without closest and respects explicit containers", async () => {
		document.body.innerHTML = "<div aria-modal='true'><dialog open><label><input></label></dialog></div>";
		const input = element<HTMLInputElement>("input");
		Object.defineProperty(input, "closest", { value: undefined });
		const api = await loadDatepicker();
		api.startWatch();
		api.show(input);
		expect(picker().parentElement).toBe(element("dialog"));
		const outside = document.body.appendChild(document.createElement("input"));
		Object.defineProperty(outside, "closest", { value: undefined });
		api.show(outside);
		expect(picker().parentElement).toBe(document.body);
		api.updateOptions({ container: "body" });
		api.show(input);
		expect(picker().parentElement).toBe(document.body);
	});

	it("starts before body exists and keeps subsequent options when the body becomes ready", async () => {
		const api = await loadDatepicker();
		const body = document.body;
		body.remove();
		try {
			api.startWatch({ selector: ".early", zIndex: 1200, time: true });
			api.startWatch({ selector: ".latest" });
			api.updateOptions({ zIndex: 2000 });
		} finally {
			document.documentElement.appendChild(body);
		}
		document.dispatchEvent(new Event("DOMContentLoaded"));
		const input = body.appendChild(document.createElement("input"));
		input.className = "latest";
		input.focus();
		expect(picker().style.zIndex).toBe("2000");
		expect(document.querySelectorAll(".jdp-time")).toHaveLength(3);
	});

	it("reuses the picker and overlay across nested modals, ordinary inputs and explicit containers", async () => {
		document.body.innerHTML = "<div aria-modal='true'><dialog open><input id='nested'></dialog><input id='outer'></div>";
		const outside = await openPicker({ minDate: "attr" });
		const api = window.jalaliDatepicker;
		const panel = picker();
		const overlay = element("jdp-overlay");
		const nested = element<HTMLInputElement>("#nested");
		const outer = element<HTMLInputElement>("#outer");
		const checkParent = (input: HTMLInputElement, parent: Element | null) => {
			api.show(input);
			expect(panel.parentElement).toBe(parent);
			expect(overlay.parentElement).toBe(parent);
			expect(document.querySelectorAll("jdp-container")).toHaveLength(1);
		};
		nested.dataset.jdpMinDate = "1403/01/10";
		checkParent(nested, nested.parentElement);
		expect(findDay(3, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
		api.updateOptions({ zIndex: 2100 });
		checkParent(outer, outer.parentElement);
		expect(findDay(3, 1, 1403)?.classList.contains("disabled-day")).toBe(false);
		checkParent(outside, document.body);
		api.updateOptions({ container: "body" });
		checkParent(nested, document.body);
		api.updateOptions({ container: element("dialog") });
		checkParent(outside, nested.parentElement);
	});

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

	it("does not recreate a removed modal's controls on hide or resize", async () => {
		const modal = document.body.appendChild(document.createElement("section"));
		modal.id = "temporary";
		const input = await openPicker({ container: "#temporary" });
		modal.remove();
		window.dispatchEvent(new Event("resize"));
		window.jalaliDatepicker.hide();
		finishOpening();
		expect(document.querySelector("jdp-container, jdp-overlay")).toBeNull();
		window.jalaliDatepicker.updateOptions({ container: "body" });
		window.jalaliDatepicker.show(input);
		expect(picker().parentElement).toBe(document.body);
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
