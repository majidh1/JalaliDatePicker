import { describe, expect, it, vi } from "vitest";
import type { DayOptions } from "./models/types";
import { choose, element, findDay, openPicker } from "./test/picker";

const year = ".jdp-year select";
const month = ".jdp-month select";
const options = (selector: string) => Array.from(element<HTMLSelectElement>(selector).options, (option) => option.value);

describe("calendar navigation", () => {
	it("resolves Today and its limits again after Nowruz, even if the panel stayed open", async () => {
		vi.setSystemTime(new Date(2025, 2, 20, 23, 59, 59));
		const input = await openPicker({ minDate: "today", initDate: "today", maxDate: "attr" }, "", { jdpMaxDate: "today" });
		expect(findDay(30, 12, 1403)?.classList.contains("today")).toBe(true);
		vi.advanceTimersByTime(1000);
		element(".jdp-btn-today").click();
		expect(input.value).toBe("1404/01/01");
		window.jalaliDatepicker.show(input);
		expect(findDay(1, 1, 1404)?.classList.contains("today")).toBe(true);
		expect(findDay(30, 12, 1403)?.classList.contains("disabled-day")).toBe(true);
		expect(findDay(2, 1, 1404)?.classList.contains("disabled-day")).toBe(true);
	});

	it("keeps an explicit today across midnight and partial updates", async () => {
		const input = await openPicker({ today: { year: 1403, month: 8, day: 1 }, minDate: "today" });
		vi.setSystemTime(new Date(2025, 2, 21));
		window.jalaliDatepicker.updateOptions({ zIndex: 1200 });
		window.jalaliDatepicker.show(input);
		element(".jdp-btn-today").click();
		expect(input.value).toBe("1403/08/01");
	});

	it.each([[12, "plus"], [1, "minus"]] as const)("ignores disabled arrows in month %i", async (initialMonth, direction) => {
		await openPicker({
			changeMonthRotateYear: true,
			initDate: { year: 1403, month: initialMonth, day: 1 },
			minDate: { year: 1403, month: 1, day: 1 },
			maxDate: { year: 1403, month: 12, day: 30 }
		});
		const control = element(month);
		element(`.jdp-months .jdp-icon-${direction}.not-in-range`).click();
		element(`.jdp-years .jdp-icon-${direction}.not-in-range`).click();
		expect(element(month)).toBe(control);
		expect(element<HTMLSelectElement>(month).value).toBe(String(initialMonth));
	});

	it("keeps a separate dayRendering object for every cell and uses the callback's edits", async () => {
		const days: DayOptions[] = [];
		const input = await openPicker({
			dayRendering(day) {
				days.push(day);
				if (day.month === 1 && day.day === 2) {
					day.className += ".custom";
					return { ...day, isValid: false };
				}
				return day;
			}
		});
		expect(new Set(days).size).toBe(document.querySelectorAll(".jdp-day").length);
		const first = days.find((day) => day.month === 1 && day.day === 1);
		expect(first).toMatchObject({ year: 1403, weekDay: 4 });
		element(".jdp-day.custom.disabled-day").click();
		expect(input.value).toBe("");
		element(".jdp-months .jdp-icon-plus").click();
		expect(first).toMatchObject({ year: 1403, month: 1, day: 1 });
	});

	it("isolates edits to the callback date from the next iteration", async () => {
		const input = await openPicker({
			dayRendering(day) {
				if (day.year === 1403 && day.month === 1 && day.day === 7) {
					day.day = 20;
					day.className += ".moved";
				}
				return day;
			}
		});
		expect(findDay(8, 1, 1403)).toBeDefined();
		element(".moved").click();
		expect(input.value).toBe("1403/01/20");
	});

	it.each(["single", "range", "multiple"] as const)("reads linked bounds once per %s render and refreshes on navigation and reopen", async (mode) => {
		document.body.innerHTML = "<input id='lower' value='1403/01/04'><input id='upper' value='1403/02/20'>";
		const lower = element<HTMLInputElement>("#lower");
		const upper = element<HTMLInputElement>("#upper");
		const min = vi.spyOn(lower, "value", "get");
		const max = vi.spyOn(upper, "value", "get");
		const value = mode === "single" ? "1403/01/06" : `1403/01/06${mode === "range" ? " - " : ", "}1403/01/12`;
		const input = await openPicker({ mode, minDate: "attr", maxDate: "attr" }, value, { jdpMinDate: "#lower", jdpMaxDate: "#upper" });
		const checkReads = () => {
			expect(min).toHaveBeenCalledTimes(1);
			expect(max).toHaveBeenCalledTimes(1);
			min.mockClear();
			max.mockClear();
		};
		checkReads();
		expect(findDay(3, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
		expect(element(".jdp-btn-today").classList.contains("disabled-btn")).toBe(true);

		upper.value = "1403/02/10";
		choose(month, "2");
		checkReads();
		expect(findDay(11, 2, 1403)?.classList.contains("disabled-day")).toBe(true);

		window.jalaliDatepicker.hide();
		lower.value = "1403/01/01";
		upper.value = "1403/01/08";
		window.jalaliDatepicker.show(input);
		checkReads();
		expect(options(month)).toEqual(["1"]);
		expect(element(".jdp-btn-today").classList.contains("disabled-btn")).toBe(false);
		expect(findDay(12, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
		if (mode !== "single") expect(findDay(12, 1, 1403)?.classList.contains("selected")).toBe(false);
	});

	it("uses one consistent set of attributes throughout a draw and drops it before the next draw", async () => {
		const input = await openPicker({
			minDate: "attr", maxDate: "attr",
			dayRendering(day, source) {
				if (source && day.day === 1 && day.month === 1) {
					source.dataset.jdpMinDate = "1403/01/05";
					delete source.dataset.jdpMaxDate;
				}
				return day;
			}
		}, "", { jdpMinDate: "1403/01/01", jdpMaxDate: "1403/01/10" });
		expect(findDay(3, 1, 1403)?.classList.contains("disabled-day")).toBe(false);
		expect(findDay(11, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
		expect(element(".jdp-btn-today").classList.contains("disabled-btn")).toBe(false);
		window.jalaliDatepicker.show(input);
		expect(findDay(3, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
		expect(findDay(11, 1, 1403)?.classList.contains("disabled-day")).toBe(false);
		expect(element(".jdp-btn-today").classList.contains("disabled-btn")).toBe(true);
	});

	it("keeps labels as text, renders custom arrows and stores numeric dates independently of Persian digits", async () => {
		const input = await openPicker({
			days: ["<b>شنبه</b>", "۱ش", "۲ش", "۳ش", "۴ش", "۵ش", "جمعه"],
			months: Array.from({ length: 12 }, (_, i) => `ماه ${i + 1}`),
			persianDigits: true,
			plusHtml: "<span>بعد</span>",
			minusHtml: "<span>قبل</span>"
		});
		expect(element(".jdp-day-name").textContent).toBe("<b>شنبه</b>");
		expect(element(".jdp-year option:checked").textContent).toBe("۱۴۰۳");
		element(".jdp-months .jdp-icon-plus span").click();
		expect(element(".jdp-month option:checked").textContent).toBe("ماه ۲");
		element(".jdp-months .jdp-icon-minus span").click();
		const cell = findDay(12, 1, 1403);
		expect(cell?.textContent).toBe("۱۲");
		cell?.click();
		expect(input.value).toBe("1403/01/12");
	});

	it.each([true, false])("wraps month selectors in both directions with changeMonthRotateYear=%s", async (rotate) => {
		const input = await openPicker({ changeMonthRotateYear: rotate }, "1403/12/30");
		element(".jdp-months .jdp-icon-plus").click();
		expect(element<HTMLSelectElement>(year).value).toBe(rotate ? "1404" : "1403");
		expect(element<HTMLSelectElement>(month).value).toBe("1");
		element(".jdp-months .jdp-icon-minus").click();
		expect(findDay(30, 12, 1403)?.classList.contains("selected")).toBe(true);
		expect(input.value).toBe("1403/12/30");
	});

	it("recomputes allowed months and disabled days on both sides of Nowruz", async () => {
		const input = await openPicker({ minDate: "attr", maxDate: "attr" }, "", { jdpMinDate: "1403/11/15", jdpMaxDate: "1404/02/10" });
		expect(options(year)).toEqual(["1403", "1404"]);
		expect(options(month)).toEqual(["11", "12"]);
		expect(findDay(14, 11, 1403)?.classList.contains("disabled-day")).toBe(true);
		choose(year, "1404");
		expect(options(month)).toEqual(["1", "2"]);
		expect(findDay(11, 2, 1404)?.classList.contains("disabled-day")).toBe(true);
		choose(month, "1");
		findDay(31, 1, 1404)?.click();
		expect(input.value).toBe("1404/01/31");
	});

	it("limits the month list for a single year and prevents an out-of-range Today selection", async () => {
		const input = await openPicker({ minDate: { year: 1403, month: 4, day: 1 }, maxDate: { year: 1403, month: 5, day: 31 } });
		expect(options(month)).toEqual(["4", "5"]);
		element(".jdp-btn-today").click();
		expect(input.value).toBe("");
	});

	it("supports the legacy year input and ignores incomplete years", async () => {
		const input = await openPicker({ useDropDownYears: false }, "1403/01/02");
		choose(".jdp-year input", "140");
		expect(findDay(2, 1, 1403)).toBeDefined();
		choose(".jdp-year input", "1404");
		element(".jdp-years .jdp-icon-minus").click();
		findDay(5, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/05");
	});

	it("renders adjacent Esfand days with their own year, holiday status and weekday", async () => {
		const seen = vi.fn();
		const input = await openPicker({
			initDate: { year: 1404, month: 1, day: 1 },
			dayRendering(day, source) {
				if (day.inBeforeMonth && day.day === 30) seen({ ...day }, source);
				return { ...day, isHoliday: day.inBeforeMonth };
			}
		});
		expect(seen).toHaveBeenCalledWith(expect.objectContaining({ year: 1403, month: 12, day: 30, weekDay: 5 }), input);
		const previous = findDay(30, 12, 1403);
		expect(previous?.classList.contains("holiday-day")).toBe(true);
		previous?.click();
		expect(input.value).toBe("1403/12/30");
	});
});

describe("selection round trips", () => {
	it("previews only pending ranges, including when the anchor is outside the visible month", async () => {
		const input = await openPicker({ mode: "attr", hideAfterChange: false }, "1403/01/08", { jdpMode: "range" });
		const hover = (day: number, pointerType = "mouse") => {
			findDay(day, 2, 1403)?.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType }));
		};
		const preview = () => document.querySelectorAll("[data-jdp-preview]");
		choose(month, "2");
		hover(5, "touch");
		expect(preview()).toHaveLength(0);
		hover(5);
		expect(findDay(1, 2, 1403)?.dataset.jdpPreview).toBe("middle");
		expect(findDay(5, 2, 1403)?.dataset.jdpPreview).toBe("end");
		expect(findDay(6, 2, 1403)?.dataset.jdpPreview).toBeUndefined();
		element(".jdp-days").dispatchEvent(new PointerEvent("pointerleave"));
		expect(preview()).toHaveLength(0);
		expect(input.value).toBe("1403/01/08");
		findDay(5, 2, 1403)?.click();
		hover(9);
		expect(preview()).toHaveLength(0);
		expect(input.value).toBe("1403/01/08 - 1403/02/05");
	});

	it.each(["range", "multiple"] as const)("revalidates %s before writing both fields when linked limits change", async (mode) => {
		const target = document.createElement("input");
		const lower = document.body.appendChild(document.createElement("input"));
		lower.id = "lower";
		lower.value = "1403/01/01";
		const input = await openPicker({
			mode, minDate: "attr", maxDate: "attr", targetValueInput: target, targetValueType: "gregorian"
		}, "", { jdpMinDate: "#lower" });
		findDay(4, 1, 1403)?.click();
		lower.value = "1403/01/06";
		choose(month, "2");
		choose(month, "1");
		expect(findDay(4, 1, 1403)?.classList.contains("selected")).toBe(false);
		expect(input.value).toBe("1403/01/04");
		const events: string[][] = [];
		for (const type of ["jdp:change", "change", "input"]) {
			input.addEventListener(type, () => events.push([input.value, target.value]));
		}
		findDay(10, 1, 1403)?.click();
		expect(events).toEqual(Array(3).fill(["1403/01/10", "2024-03-29"]));
		expect(element("jdp-container").style.display).toBe("block");
		input.dataset.jdpMaxDate = "1403/01/08";
		findDay(11, 1, 1403)?.click();
		expect(events).toHaveLength(3);
		expect(findDay(11, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
		findDay(7, 1, 1403)?.click();
		expect(events.slice(3)).toEqual(Array(3).fill(["1403/01/07", "2024-03-26"]));
	});

	it("keeps valid multiple dates when limits change without a redraw", async () => {
		const target = document.createElement("input");
		const input = await openPicker({
			mode: "multiple", maxDate: "attr", targetValueInput: target, targetValueType: "gregorian"
		}, "1403/01/03, 1403/01/12");
		input.dataset.jdpMaxDate = "1403/01/10";
		findDay(7, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/03, 1403/01/07");
		expect(target.value).toBe("2024-03-22, 2024-03-26");
	});

	it("falls back to single selection for an unknown mode and leaves the target in Jalali by default", async () => {
		const target = document.createElement("input");
		const input = await openPicker({ mode: "attr", targetValueInput: target, hideAfterChange: false }, "", { jdpMode: "unknown" });
		findDay(3, 1, 1403)?.click();
		findDay(4, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/04");
		expect(target.value).toBe(input.value);
	});

	it("orders a reverse range, starts a new range on the third click and accepts a one-day range", async () => {
		const input = await openPicker({ mode: "range", rangeSeparator: " تا ", hideAfterChange: false });
		findDay(12, 1, 1403)?.click();
		findDay(7, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/07 تا 1403/01/12");
		window.jalaliDatepicker.show(input);
		expect(findDay(9, 1, 1403)?.classList.contains("in-range")).toBe(true);
		findDay(4, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/04");
		findDay(4, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/04 تا 1403/01/04");
	});

	it("reopens multiple dates, toggles the last date off and clears every target", async () => {
		const targets = [document.createElement("input"), document.createElement("input")];
		for (const target of targets) target.className = "copy";
		document.body.append(...targets);
		const input = await openPicker({ mode: "multiple", multipleSeparator: " | ", targetValueInput: ".copy" }, "1403/01/02 | 1403/01/10");
		findDay(2, 1, 1403)?.click();
		expect(targets.map((target) => target.value)).toEqual(["1403/01/10", "1403/01/10"]);
		window.jalaliDatepicker.show(input);
		findDay(10, 1, 1403)?.click();
		expect([input, ...targets].map((target) => target.value)).toEqual(["", "", ""]);
	});

	it("re-reads a linked lower bound when the source changes", async () => {
		const start = document.createElement("input");
		start.id = "start";
		start.value = "1403/01/10";
		document.body.appendChild(start);
		const input = await openPicker({ minDate: "attr", maxDate: "attr" }, "", { jdpMinDate: "#start", jdpMaxDate: "bad" });
		expect(findDay(9, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
		start.value = "1403/01/05";
		window.jalaliDatepicker.show(input);
		findDay(9, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/09");
	});
});
