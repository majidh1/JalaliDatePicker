import { describe, expect, it } from "vitest";
import { choose, element, findDay, openPicker } from "./test/picker";

const seconds = ".jdp-time:first-child select";
const minutes = ".jdp-time:nth-last-child(2) select";
const hours = ".jdp-time:last-child select";
const displayed = () => Array.from(document.querySelectorAll<HTMLSelectElement>(".jdp-time select"), (select) => select.value).reverse().join(":");

describe("time controls and synchronized outputs", () => {
	it("lets users confirm the displayed time again after clearing without closing", async () => {
		const input = await openPicker({ date: false, time: true, hideAfterChange: false }, "12:17:30");
		expect(document.querySelector(".jdp-btn-today")).toBeNull();
		element(".jdp-btn-empty").click();
		expect(input.value).toBe("");
		expect(element("jdp-container").style.display).toBe("block");
		const time = displayed();
		element(".jdp-btn-today").click();
		expect(input.value).toBe(time);
		expect(element("jdp-container").style.display).toBe("none");
	});

	it("uses initTime for a date without a time and preserves an explicit midnight", async () => {
		const initTime = { hour: 9, minute: 15, second: 30 };
		const input = await openPicker({ time: true, initTime }, "1403/01/01");
		expect(displayed()).toBe("09:15:30");
		expect(input.value).toBe("1403/01/01");
		findDay(2, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/02 09:15:30");

		input.value = "1403/01/01 00:00:00";
		window.jalaliDatepicker.show(input);
		expect(displayed()).toBe("00:00:00");
		findDay(2, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/02 00:00:00");
		expect(initTime).toEqual({ hour: 9, minute: 15, second: 30 });
	});

	it("applies time limits and steps to a formatted initTime with localized date-only input", async () => {
		const input = await openPicker({
			time: true, initTime: "۱۰.۲۳", hasSecond: "attr", minTime: "attr", minuteIncrement: 15,
			separatorChars: { date: "--", time: ".", between: " T ", targetDate: "-", targetTime: ":", targetBetween: "T" }
		}, "۱۴۰۳--۰۱--۰۱", { jdpHasSecond: "false", jdpMinTime: "10.05" });
		expect(displayed()).toBe("10:20");
		findDay(2, 1, 1403)?.click();
		expect(input.value).toBe("1403--01--02 T 10.20");
	});

	it.each(["1403/01/01 99:99:99", "1403/01/01 12:3", "1403/13/33"])("keeps the local clock fallback for invalid input %s", async (value) => {
		const input = await openPicker({ time: true, initTime: { hour: 12, minute: 30, second: 15 } }, value);
		expect(displayed()).toBe("09:07:00");
		expect(input.value).toBe(value);
	});

	it("ignores an impossible formatted initTime for an otherwise valid date", async () => {
		const input = await openPicker({ time: true, initTime: "99:99:99" }, "1403/01/01");
		expect(displayed()).toBe("09:07:00");
		findDay(2, 1, 1403)?.click();
		expect(input.value).toBe("1403/01/02 09:07:00");
	});

	it("ignores an impossible time as a whole, keeping the date and the user's text until selection", async () => {
		const input = await openPicker({ time: true }, "1403/02/03 18:60:30");
		expect(displayed()).toBe("09:07:00");
		expect(input.value).toBe("1403/02/03 18:60:30");
		choose(minutes, "15");
		expect(input.value).toBe("1403/02/03 09:15:00");
	});

	it("ignores numeric out-of-range time bounds with and without a date", async () => {
		await openPicker({ time: true, minTime: "attr", maxTime: "attr" }, "1403/02/03 08:15:05", {
			jdpMinTime: "۱۲:۶۰:۰۰",
			jdpMaxTime: "1403/02/03 24:00:00"
		});
		expect(displayed()).toBe("08:15:05");
		expect(element<HTMLSelectElement>(hours).options).toHaveLength(24);
	});

	it("preserves midnight and zero minutes/seconds across redraws and reopen", async () => {
		const input = await openPicker({ time: true, date: false, showSelectTimeBtnAlways: true }, "23:59:59");
		choose(hours, "00");
		choose(minutes, "00");
		choose(seconds, "00");
		expect(input.value).toBe("00:00:00");
		window.jalaliDatepicker.show(input);
		expect(displayed()).toBe(input.value);
		element(".jdp-btn-today").click();
		expect(input.value).toBe("00:00:00");
	});

	it("restricts seconds in a single-minute window supplied by localized time attributes", async () => {
		const input = await openPicker(
			{ time: true, minTime: "attr", maxTime: "attr" },
			"1403/01/02 12:00:00",
			{ jdpMinTime: "۰۹:۱۵:۱۰", jdpMaxTime: "٠٩:١٥:١٢" }
		);
		expect(displayed()).toBe("09:15:10");
		expect(Array.from(element<HTMLSelectElement>(seconds).options, (option) => option.value)).toEqual(["10", "11", "12"]);
		choose(seconds, "12");
		expect(input.value).toBe("1403/01/02 09:15:12");
	});

	it("recomputes minute options and synchronizes each target when hours change", async () => {
		document.body.innerHTML = "<input class='iso'><input class='iso'>";
		const input = await openPicker({
			time: true, hasSecond: false, minuteIncrement: 15, minTime: "attr", maxTime: "attr",
			targetValueInput: ".iso", targetValueType: "gregorian",
			separatorChars: { date: "/", between: " ", time: ":", targetDate: "-", targetBetween: "T", targetTime: ":" }
		}, "1403/01/01 09:59", { jdpMinTime: "09:05", jdpMaxTime: "10:20" });
		expect(displayed()).toBe("09:50");
		const history: string[][] = [];
		input.addEventListener("change", () => history.push(Array.from(document.querySelectorAll<HTMLInputElement>(".iso"), (target) => target.value)));
		choose(hours, "10");
		expect(displayed()).toBe("10:15");
		expect(input.value).toBe("1403/01/01 10:15");
		element(".jdp-btn-empty").click();
		expect(history).toEqual([["2024-03-20T10:15", "2024-03-20T10:15"], ["", ""]]);
	});

	it("uses the local clock for a date without a time and ignores invalid time bounds", async () => {
		const input = await openPicker({ time: true, minTime: "attr", maxTime: "attr" }, "1403/02/03", { jdpMinTime: "xx:yy", jdpMaxTime: "bad" });
		expect(findDay(3, 2, 1403)?.classList.contains("selected")).toBe(true);
		expect(displayed()).toBe("09:07:00");
		choose(seconds, "25");
		expect(input.value).toBe("1403/02/03 09:07:25");
	});

	it("uses the updated today setting for linked limits and tolerates missing targets", async () => {
		const input = await openPicker({ minDate: "attr", maxDate: "today", targetValueInput: "#missing" }, "", { jdpMinDate: "today" });
		window.jalaliDatepicker.updateOptions({ today: { year: 1404, month: 1, day: 1 } });
		window.jalaliDatepicker.show(input);
		expect(findDay(2, 1, 1404)?.classList.contains("disabled-day")).toBe(true);
		element(".jdp-btn-today").click();
		expect(input.value).toBe("1404/01/01");
	});
});
