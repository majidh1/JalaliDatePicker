import { beforeEach, describe, expect, it, vi } from "vitest";

import { DateObject, DayOptions, JalaliDatePickerOptions } from "./models/types";
import { EVENT_CHANGE_INPUT_STR } from "./constants";

declare global {
	interface Window {
		jalaliDatepicker: {
			startWatch(options?: Record<string, unknown>): void;
			show(input: HTMLInputElement): void;
			hide(): void;
			updateOptions(options: Record<string, unknown>): void;
		};
	}
}

const loadDatepicker = async () => {
	vi.resetModules();
	await import("./index");
	return window.jalaliDatepicker;
};

const findDay = (day: number, month: number, year: number) =>
	Array.from(document.querySelectorAll<HTMLElement>(".jdp-day")).find(
		(element) => (element as unknown as DateObject).day === day && (element as unknown as DateObject).month === month && (element as unknown as DateObject).year === year
	);

beforeEach(() => {
	document.body.replaceWith(document.createElement("body"));
	delete (window as Partial<Window>).jalaliDatepicker;
});

describe("date navigation and selection limits", () => {
	const openPicker = async (options: Partial<JalaliDatePickerOptions>, value = "", attributes: Record<string, string> = {}) => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		input.value = value;
		Object.assign(input.dataset, attributes);
		document.body.appendChild(input);
		jdp.startWatch({ today: { year: 1403, month: 1, day: 1 }, ...options });
		jdp.show(input);
		return input;
	};

	const changeMinute = (minute: string) => {
		const select = document.querySelector<HTMLSelectElement>(".jdp-time select");
		if (!select) throw new Error("Missing minute selector");
		select.value = minute;
		select.dispatchEvent(new Event("change"));
	};

	it.each(["today", "attr", { year: 1403, month: 1, day: 1 }] as const)("allows month and year navigation with initDate %j", async (initDate) => {
		const input = await openPicker({ initDate }, "1402/05/10", { jdpInitDate: "1403/01/01" });
		expect(findDay(10, 1, 1403)).toBeDefined();
		document.querySelector<HTMLElement>(".jdp-months .jdp-icon-plus")?.click();
		document.querySelector<HTMLElement>(".jdp-years .jdp-icon-plus")?.click();
		findDay(10, 2, 1404)?.click();
		expect(input.value).toBe("1404/02/10");
	});

	it("falls back to the input date when the initDate attribute is missing", async () => {
		await openPicker({ initDate: "attr" }, "1402/05/10");
		expect(findDay(10, 5, 1402)?.classList.contains("selected")).toBe(true);
	});

	it("starts within bounds without changing the configured initial date", async () => {
		const initDate = { year: 1403, month: 1, day: 1 };
		await openPicker({ initDate, minDate: { year: 1403, month: 3, day: 10 } });
		expect(findDay(10, 3, 1403)).toBeDefined();
		expect(initDate.month).toBe(1);
	});

	it("keeps the minimum and today unchanged when navigating away from a clamped date", async () => {
		const input = await openPicker({ minDate: "today" }, "1402/12/29");
		document.querySelector<HTMLElement>(".jdp-months .jdp-icon-plus")?.click();
		expect(findDay(10, 2, 1403)).toBeDefined();
		document.querySelector<HTMLElement>(".jdp-btn-today")?.click();
		expect(input.value).toBe("1403/01/01");
	});

	it("can return to the maximum month without modifying the caller's maxDate", async () => {
		const maxDate = { year: 1402, month: 12, day: 29 };
		await openPicker({ maxDate });
		document.querySelector<HTMLElement>(".jdp-months .jdp-icon-minus")?.click();
		expect(findDay(10, 11, 1402)).toBeDefined();
		expect(maxDate.month).toBe(12);
		document.querySelector<HTMLElement>(".jdp-months .jdp-icon-plus")?.click();
		expect(findDay(29, 12, 1402)).toBeDefined();
	});

	it.each(["range", "multiple"] as const)("keeps %s selection date-only when time is enabled", async (mode) => {
		const input = await openPicker({ mode, time: true, hideAfterChange: false });
		findDay(5, 1, 1403)?.click();
		findDay(10, 1, 1403)?.click();
		expect(document.querySelector(".jdp-time")).toBeNull();
		expect(input.value).toBe(mode === "range" ? "1403/01/05 - 1403/01/10" : "1403/01/05, 1403/01/10");
	});

	it("keeps time controls available on other inputs when a range uses the same settings", async () => {
		await openPicker({ mode: "attr", time: true, hasSecond: false }, "", { jdpMode: "range" });
		expect(document.querySelector(".jdp-time")).toBeNull();
		const input = document.createElement("input");
		input.dataset.jdpOnlyTime = "";
		input.value = "08:05";
		document.body.appendChild(input);
		window.jalaliDatepicker.show(input);
		changeMinute("00");
		expect(input.value).toBe("08:00");
	});

	it("uses the allowed initial date when time is changed before picking a day", async () => {
		const input = await openPicker({
			time: true,
			hasSecond: false,
			initTime: { hour: 9, minute: 0, second: 0 },
			minDate: { year: 1403, month: 1, day: 10 }
		});
		changeMinute("15");
		expect(input.value).toBe("1403/01/10 09:15");
	});

	it("clamps an existing date when editing the time and keeps a later day selection", async () => {
		const input = await openPicker({ time: true, hasSecond: false, maxDate: { year: 1403, month: 1, day: 10 } }, "1403/01/20 08:05");
		changeMinute("15");
		expect(input.value).toBe("1403/01/10 08:15");
		findDay(5, 1, 1403)?.click();
		changeMinute("00");
		expect(input.value).toBe("1403/01/05 08:00");
	});

	it("uses the normalized time when selecting a day with an out-of-bounds input time", async () => {
		const input = await openPicker({ time: true, hasSecond: false, minTime: { hour: 10, minute: 30, second: 0 } }, "1403/01/10 08:05");
		findDay(11, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/11 10:30");
	});

	it("keeps per-input mode, limits and targets after an unrelated options update", async () => {
		const target = document.createElement("input");
		target.id = "first-target";
		const second = document.createElement("input");
		second.dataset.jdpMode = "multiple";
		document.body.append(target, second);
		const first = await openPicker(
			{ mode: "attr", minDate: "attr", targetValueInput: "attr", targetValueType: "attr" },
			"",
			{ jdpMode: "range", jdpMinDate: "1403/01/10", jdpTargetValueInput: "#first-target", jdpTargetValueType: "gregorian" }
		);
		const jdp = window.jalaliDatepicker;
		jdp.updateOptions({ zIndex: 2000 });
		jdp.show(second);
		findDay(3, 1, 1403)?.click();
		findDay(5, 1, 1403)?.click();
		expect(second.value).toBe("1403/01/03, 1403/01/05");
		expect(target.value).toBe("");
		jdp.show(first);
		findDay(3, 1, 1403)?.click();
		expect(first.value).toBe("");
		findDay(10, 1, 1403)?.click();
		expect(target.value).toBe("2024-03-29");
	});

	it("keeps global date and time settings independent of only-time and only-date inputs", async () => {
		const first = await openPicker({ time: true, hasSecond: "attr" }, "", { jdpOnlyTime: "", jdpHasSecond: "false" });
		const jdp = window.jalaliDatepicker;
		jdp.updateOptions({ persianDigits: true });
		const second = document.createElement("input");
		document.body.appendChild(second);
		jdp.show(second);
		expect(findDay(1, 1, 1403)).toBeDefined();
		expect(document.querySelectorAll(".jdp-time")).toHaveLength(3);
		delete first.dataset.jdpOnlyTime;
		first.dataset.jdpOnlyDate = "";
		jdp.show(first);
		jdp.updateOptions({ zIndex: 3000 });
		jdp.show(second);
		expect(document.querySelectorAll(".jdp-time")).toHaveLength(3);
	});

	it("can switch a date limit from an attribute to today and back", async () => {
		const input = await openPicker({ minDate: "attr" }, "", { jdpMinDate: "1403/01/10" });
		const jdp = window.jalaliDatepicker;
		jdp.updateOptions({ minDate: "today" });
		jdp.show(input);
		expect(findDay(3, 1, 1403)?.classList.contains("disabled-day")).toBe(false);
		jdp.updateOptions({ minDate: "attr" });
		jdp.show(input);
		expect(findDay(3, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
	});

	it("keeps only valid selected dates and converts Persian and Arabic digits before toggling", async () => {
		const target = document.createElement("input");
		const input = await openPicker(
			{ mode: "multiple", persianDigits: true, minDate: { year: 1403, month: 1, day: 2 }, targetValueInput: target, targetValueType: "gregorian" },
			"abcd/01/01, ۱۴۰۳/۰۱/۱۲, ١٤٠٣/٠١/٠٥, 1404/12/30, 1403/13/01, 1403/01/00, 1403/01/01, 1403/01/07x, 1403/01/1a"
		);
		expect(findDay(12, 1, 1403)?.classList.contains("selected")).toBe(true);
		findDay(10, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/05, 1403/01/10, 1403/01/12");
		expect(target.value).toBe("2024-03-24, 2024-03-29, 2024-03-31");
		findDay(12, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/05, 1403/01/10");
	});

	it("accepts a leap day in Persian digits and skips malformed range endpoints", async () => {
		const input = await openPicker({ mode: "range", rangeSeparator: " تا " }, "۱۴۰۳/۱۲/۳۰ تا 1404/07/31");
		findDay(29, 12, 1403)?.click();
		expect(input.value).toBe("1403/12/29 تا 1403/12/30");
	});

	it("commits the displayed minute when the initial time is between steps", async () => {
		const input = await openPicker({ date: false, time: true, hasSecond: false, minuteIncrement: 15, initTime: { hour: 9, minute: 7, second: 0 } });
		expect(document.querySelector<HTMLSelectElement>(".jdp-time select")?.value).toBe("00");
		document.querySelector<HTMLElement>(".jdp-btn-today")?.click();
		expect(input.value).toBe("09:00");
	});

	it("aligns time steps to the lower bounds and keeps the selected time when the date changes", async () => {
		const input = await openPicker(
			{ time: true, minuteIncrement: 15, hourIncrement: 2, minTime: { hour: 9, minute: 5, second: 10 } },
			"1403/01/10 10:17:03"
		);
		findDay(11, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/11 09:05:10");
	});

	it("uses the last available minute at the upper time limit", async () => {
		const input = await openPicker({ time: true, hasSecond: false, minuteIncrement: 15, maxTime: { hour: 17, minute: 40, second: 0 } }, "1403/01/10 17:55");
		findDay(11, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/11 17:30");
	});

	it.each(["single", "range", "multiple"] as const)("updates the Gregorian target before all %s selection and clear events", async (mode) => {
		const target = document.createElement("input");
		target.value = "2024-03-20";
		const input = await openPicker({ mode, hideAfterChange: false, targetValueInput: target, targetValueType: "gregorian" }, "1403/01/01");
		const events = ["jdp:change", "change", "input"];
		const observed: string[][] = [];
		for (const name of events) {
			input.addEventListener(name, () => observed.push([name, input.value, target.value]));
		}

		findDay(2, 1, 1403)?.click();
		document.querySelector<HTMLElement>(".jdp-btn-empty")?.click();

		const separator = mode === "range" ? " - " : ", ";
		const sourceValue = mode === "single" ? "1403/01/02" : "1403/01/01" + separator + "1403/01/02";
		const targetValue = mode === "single" ? "2024-03-21" : "2024-03-20" + separator + "2024-03-21";
		expect(observed).toEqual([...events.map((name) => [name, sourceValue, targetValue]), ...events.map((name) => [name, "", ""])]);
	});
});

describe("jalaliDatepicker public API", () => {
	it("shows and hides the datepicker for a manual input", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			today: {
				year: 1403,
				month: 1,
				day: 1
			}
		});
		jdp.show(input);

		const container = document.querySelector<HTMLElement>("jdp-container");
		expect(container).not.toBeNull();
		expect(container?.style.display).toBe("block");

		jdp.hide();

		expect(container?.style.display).toBe("none");
	});

	it("updates z-index on existing datepicker elements", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			zIndex: 1000
		});
		jdp.show(input);

		const container = document.querySelector<HTMLElement>("jdp-container");
		const overlay = document.querySelector<HTMLElement>("jdp-overlay");
		expect(container?.style.zIndex).toBe("1000");
		expect(overlay?.style.zIndex).toBe("999");

		jdp.updateOptions({
			zIndex: 2000
		});

		expect(container?.style.zIndex).toBe("2000");
		expect(overlay?.style.zIndex).toBe("1999");
	});

	it("auto-shows on focus and writes the selected date to the input", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		input.setAttribute("data-jdp", "");
		input.value = "1403/01/01";
		document.body.appendChild(input);
		const changeHandler = vi.fn();
		input.addEventListener(EVENT_CHANGE_INPUT_STR, changeHandler);

		jdp.startWatch({
			today: {
				year: 1403,
				month: 1,
				day: 1
			}
		});
		input.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
		findDay(10, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/10");
		expect(changeHandler).toHaveBeenCalledTimes(1);
		expect(document.querySelector<HTMLElement>("jdp-container")?.style.display).toBe("none");
	});

	it("keeps min-date days disabled when boundaries come from attributes", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		input.setAttribute("data-jdp", "");
		input.setAttribute("data-jdp-min-date", "1403/01/10");
		input.value = "1403/01/01";
		document.body.appendChild(input);

		jdp.startWatch({
			minDate: "attr",
			today: {
				year: 1403,
				month: 1,
				day: 1
			}
		});
		input.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
		findDay(5, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/01");
		expect(findDay(5, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
	});

	it("selects valid 31-day Jalali dates without JavaScript Date autocorrection", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			today: {
				year: 1405,
				month: 2,
				day: 1
			}
		});
		jdp.show(input);
		findDay(31, 2, 1405)?.click();

		expect(input.value).toBe("1405/02/31");
	});

	it("uses dayRendering to disable a specific day", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		input.value = "1403/01/01";
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			today: {
				year: 1403,
				month: 1,
				day: 1
			},
			dayRendering(dayOptions: DayOptions) {
				if (dayOptions.year === 1403 && dayOptions.month === 1 && dayOptions.day === 10) {
					return {
						...dayOptions,
						isValid: false
					};
				}
				return dayOptions;
			}
		});
		jdp.show(input);
		findDay(10, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/01");
		expect(findDay(10, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
	});

	it("uses dayRendering weekDay to disable a whole weekday", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		input.value = "1403/01/01";
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			today: {
				year: 1403,
				month: 1,
				day: 1
			},
			dayRendering(dayOptions: DayOptions) {
				if (dayOptions.weekDay === 6) {
					return {
						...dayOptions,
						isValid: false
					};
				}
				return dayOptions;
			}
		});
		jdp.show(input);
		findDay(3, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/01");
		expect(findDay(3, 1, 1403)?.classList.contains("disabled-day")).toBe(true);
	});

	it("uses today as the initial date when initDate is today", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			initDate: "today",
			today: {
				year: 1405,
				month: 6,
				day: 31
			}
		});
		jdp.show(input);
		findDay(30, 6, 1405)?.click();

		expect(input.value).toBe("1405/06/30");
	});

	it("selects time-only values without seconds when hasSecond is false", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			date: false,
			time: true,
			hasSecond: false,
			initTime: {
				hour: 9,
				minute: 5,
				second: 0
			}
		});
		jdp.show(input);
		document.querySelector<HTMLElement>(".jdp-btn-today")?.click();

		expect(input.value).toBe("09:05");
	});

	it("reads hasSecond from each input attribute", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		input.setAttribute("data-jdp-has-second", "false");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			date: false,
			time: true,
			hasSecond: "attr",
			initTime: {
				hour: 9,
				minute: 5,
				second: 30
			}
		});
		jdp.show(input);
		document.querySelector<HTMLElement>(".jdp-btn-today")?.click();

		expect(input.value).toBe("09:05");
		expect(document.querySelectorAll<HTMLSelectElement>(".jdp-time select")).toHaveLength(2);
	});

	it("renders time dropdowns with configured hour and minute increments", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			date: false,
			time: true,
			hasSecond: false,
			hourIncrement: 2,
			minuteIncrement: 15,
			initTime: {
				hour: 8,
				minute: 0,
				second: 0
			}
		});
		jdp.show(input);
		const selects = Array.from(document.querySelectorAll<HTMLSelectElement>(".jdp-time select"));

		expect(Array.from(selects[0].options).map((option) => option.value)).toEqual(["00", "15", "30", "45"]);
		expect(Array.from(selects[1].options).map((option) => option.value).slice(0, 4)).toEqual(["00", "02", "04", "06"]);
	});

	it("uses min time from attributes as a time-only value", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		input.setAttribute("data-jdp-min-time", "09:15:00");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			date: false,
			time: true,
			minTime: "attr",
			initTime: {
				hour: 8,
				minute: 0,
				second: 0
			}
		});
		jdp.show(input);
		document.querySelector<HTMLElement>(".jdp-btn-today")?.click();

		expect(input.value).toBe("09:15:00");
	});

	it("hides after date changes when time is enabled and hideAfterChangeWithTime is true", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		input.value = "1403/01/01 09:00:00";
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			date: true,
			time: true,
			hideAfterChange: true,
			hideAfterChangeWithTime: true,
			today: {
				year: 1403,
				month: 1,
				day: 1
			}
		});
		jdp.show(input);
		findDay(2, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/02 09:00:00");
		expect(document.querySelector<HTMLElement>("jdp-container")?.style.display).toBe("none");
	});

	it("updates a target HTMLElement with a Gregorian value", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		const target = document.createElement("input");
		input.value = "1403/01/01";
		document.body.append(input, target);

		jdp.startWatch({
			autoShow: false,
			targetValueInput: target,
			targetValueType: "gregorian",
			today: {
				year: 1403,
				month: 1,
				day: 1
			}
		});
		jdp.show(input);
		findDay(2, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/02");
		expect(target.value).toBe("2024-03-21");
	});

	it("reads target value input and type from attributes", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		const target = document.createElement("input");
		target.id = "gregorian-date-attr";
		input.value = "1403/01/01";
		input.setAttribute("data-jdp-target-value-input", "#gregorian-date-attr");
		input.setAttribute("data-jdp-target-value-type", "gregorian");
		document.body.append(input, target);

		jdp.startWatch({
			autoShow: false,
			targetValueInput: "attr",
			targetValueType: "attr",
			today: {
				year: 1403,
				month: 1,
				day: 1
			}
		});
		jdp.show(input);
		findDay(2, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/02");
		expect(target.value).toBe("2024-03-21");
	});

	it("selects a date range and highlights the days inside it", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			hideAfterChange: false,
			mode: "range",
			today: {
				year: 1403,
				month: 1,
				day: 1
			}
		});
		jdp.show(input);
		findDay(10, 1, 1403)?.click();
		findDay(12, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/10 - 1403/01/12");
		expect(findDay(10, 1, 1403)?.classList.contains("range-start")).toBe(true);
		expect(findDay(11, 1, 1403)?.classList.contains("in-range")).toBe(true);
		expect(findDay(12, 1, 1403)?.classList.contains("range-end")).toBe(true);
	});

	it("selects and toggles multiple dates", async () => {
		const jdp = await loadDatepicker();
		const input = document.createElement("input");
		document.body.appendChild(input);

		jdp.startWatch({
			autoShow: false,
			mode: "multiple",
			today: {
				year: 1403,
				month: 1,
				day: 1
			}
		});
		jdp.show(input);
		findDay(12, 1, 1403)?.click();
		findDay(10, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/10, 1403/01/12");
		expect(findDay(10, 1, 1403)?.classList.contains("selected")).toBe(true);
		expect(findDay(12, 1, 1403)?.classList.contains("selected")).toBe(true);

		findDay(10, 1, 1403)?.click();

		expect(input.value).toBe("1403/01/12");
		expect(findDay(10, 1, 1403)?.classList.contains("selected")).toBe(false);
		expect(findDay(12, 1, 1403)?.classList.contains("selected")).toBe(true);
	});

	it("reads selection mode from each input attribute", async () => {
		const jdp = await loadDatepicker();
		const rangeInput = document.createElement("input");
		const multipleInput = document.createElement("input");
		rangeInput.setAttribute("data-jdp-mode", "range");
		multipleInput.setAttribute("data-jdp-mode", "multiple");
		document.body.append(rangeInput, multipleInput);

		jdp.startWatch({
			autoShow: false,
			hideAfterChange: false,
			mode: "attr",
			today: {
				year: 1403,
				month: 1,
				day: 1
			}
		});

		jdp.show(rangeInput);
		findDay(3, 1, 1403)?.click();
		findDay(5, 1, 1403)?.click();

		expect(rangeInput.value).toBe("1403/01/03 - 1403/01/05");

		jdp.show(multipleInput);
		findDay(7, 1, 1403)?.click();
		findDay(9, 1, 1403)?.click();

		expect(multipleInput.value).toBe("1403/01/07, 1403/01/09");
	});
});

