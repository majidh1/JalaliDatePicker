import { describe, expect, it } from "vitest";

import { JalaliDatePicker, TimeObject } from "../models/types";
import {
	getConvertedValue,
	getDateValueStringFromValueObject,
	getSelectedDatesFromString,
	getValueObjectFromString,
	getValueStringFromValueObject,
	isValidDate,
	isValidTimeString,
	isValidValueString,
	normalizeMinMaxDate,
	normalizeMinMaxTime
} from ".";
import { getDaysInMonth, toJalali, toGregorian } from "./jalali";

const createOptions = (overrides: Partial<JalaliDatePicker["options"]> = {}): JalaliDatePicker["options"] =>
	({
		date: true,
		time: true,
		hasSecond: true,
		separatorChars: {
			date: "/",
			between: " ",
			time: ":",
			targetDate: "-",
			targetBetween: " ",
			targetTime: ":"
		},
		today: {
			year: 1403,
			month: 1,
			day: 1
		},
		update: () => {
			//
		},
		...overrides
	}) as JalaliDatePicker["options"];

const createJdp = (overrides: Partial<JalaliDatePicker> = {}): JalaliDatePicker =>
	({
		options: createOptions(),
		today: {
			year: 1403,
			month: 1,
			day: 1
		},
		_initDate: {
			year: 1403,
			month: 1,
			day: 1
		},
		_initTime: {
			hour: 8,
			minute: 30,
			second: 0
		},
		input: null,
		...overrides
	}) as JalaliDatePicker;

describe("jalali date utilities", () => {
	it("converts between Gregorian and Jalali dates", () => {
		expect(toJalali(2024, 3, 20)).toEqual({
			year: 1403,
			month: 1,
			day: 1
		});
		expect(toGregorian(1403, 1, 1)).toEqual({
			year: 2024,
			month: 3,
			day: 20
		});
	});

	it("calculates leap-month day counts", () => {
		expect(getDaysInMonth(1403, 12)).toBe(30);
		expect(getDaysInMonth(1404, 12)).toBe(29);
	});
});

describe("value parsing and formatting", () => {
	it.each([
		["00:00:00", true, true],
		["23:59:59", true, true],
		["۲۳:۵۹", false, true],
		["99:99:99", true, false],
		["24:00:00", true, false],
		["23:60:00", true, false],
		["۲۳:۵۹:۶۰", true, false],
		["٢٤:٠٠", false, false],
		["12:60", false, false],
		["12:00", true, false],
		["12:00:00", false, false]
	] as const)("checks clock limits for %s with hasSecond=%s", (time, hasSecond, valid) => {
		for (const date of [false, true]) {
			const jdp = createJdp({ options: createOptions({ date, hasSecond }) });
			const value = date ? `1403/01/01 ${time}` : time;
			expect(isValidTimeString(jdp, value), value).toBe(valid);
			expect(isValidValueString(jdp, value), value).toBe(valid);
		}
	});

	it("round trips a date without a time and rejects an empty time", () => {
		const jdp = createJdp({ options: createOptions({ time: false }) });
		const value = getDateValueStringFromValueObject(jdp, { year: 1403, month: 2, day: 9 });
		expect(value).toBe("1403/02/09");
		expect(isValidValueString(jdp, value)).toBe(true);
		expect(isValidTimeString(jdp, "")).toBe(false);
	});

	it("parses and formats date-time values using configured separators", () => {
		const jdp = createJdp();

		expect(isValidValueString(jdp, "1403/01/09 08:05:03")).toBe(true);
		expect(isValidValueString(jdp, "x1403/01/09 08:05:03")).toBe(false);
		expect(isValidValueString(jdp, "1403/1/9 08:05:03")).toBe(false);
		expect(isValidValueString(jdp, "")).toBe(false);
		expect(isValidTimeString(jdp, "1403/01/09 08:05:03")).toBe(true);
		expect(getValueObjectFromString(jdp, "1403/01/09 08:05:03")).toEqual({
			year: 1403,
			month: 1,
			day: 9,
			hour: 8,
			minute: 5,
			second: 3
		});
		expect(
			getValueStringFromValueObject(jdp, {
				year: 1403,
				month: 1,
				day: 9,
				hour: 8,
				minute: 5,
				second: 3
			})
		).toBe("1403/01/09 08:05:03");
	});

	it("validates and parses values with regex-special separator characters", () => {
		const jdp = createJdp({
			options: createOptions({
				separatorChars: {
					date: "+",
					between: "-",
					time: ":",
					targetDate: "-",
					targetBetween: " ",
					targetTime: ":"
				}
			})
		});

		expect(isValidValueString(jdp, "1403+01+09-08:05:03")).toBe(true);
		expect(isValidValueString(jdp, "1403/01/09 08:05:03")).toBe(false);
		expect(getValueObjectFromString(jdp, "1403+01+09-08:05:03")).toEqual({
			year: 1403,
			month: 1,
			day: 9,
			hour: 8,
			minute: 5,
			second: 3
		});
		expect(
			getValueStringFromValueObject(jdp, {
				year: 1403,
				month: 1,
				day: 9,
				hour: 8,
				minute: 5,
				second: 3
			})
		).toBe("1403+01+09-08:05:03");
	});

	it("parses values when date and between separators are the same", () => {
		const jdp = createJdp({
			options: createOptions({
				separatorChars: {
					date: "-",
					between: "-",
					time: ":",
					targetDate: "-",
					targetBetween: " ",
					targetTime: ":"
				}
			})
		});

		expect(isValidValueString(jdp, "1403-01-09-08:05:03")).toBe(true);
		expect(isValidTimeString(jdp, "1403-01-09-08:05:03")).toBe(true);
		expect(getValueObjectFromString(jdp, "1403-01-09-08:05:03")).toEqual({
			year: 1403,
			month: 1,
			day: 9,
			hour: 8,
			minute: 5,
			second: 3
		});
	});

	it("converts target values to Gregorian when requested", () => {
		const input = document.createElement("input");
		input.value = "1403/01/01 08:05:03";
		const jdp = createJdp({
			input,
			options: createOptions({
				targetValueType: "gregorian"
			})
		});

		expect(getConvertedValue(jdp)).toBe("2024-03-20 08:05:03");
	});

	it.each(["1400/12/30", "1403/07/31", "1403/00/10", "1403/13/01", "1403/01/00", "1403/01/32", "1403/01/0x", "1403/01/02x"])(
		"rejects invalid date tokens without losing a valid neighbor: %s", (value) => {
			const jdp = createJdp({ options: createOptions({ time: false, mode: "multiple", multipleSeparator: "، " }) });
			expect(isValidValueString(jdp, value)).toBe(false);
			expect(getSelectedDatesFromString(jdp, `${value}، ۱۴۰۳/۱۲/۳۰`)).toEqual([{ year: 1403, month: 12, day: 30 }]);
		}
	);

	it("round trips mixed digits with multi-character separators and a distinct target format", () => {
		const input = document.createElement("input");
		input.value = "۱۴۰۳..۰۱..۰۱ at ٠٨+۰۵+03";
		const jdp = createJdp({
			input,
			options: createOptions({
				targetValueType: "gregorian",
				separatorChars: { date: "..", between: " at ", time: "+", targetDate: "-", targetBetween: "T", targetTime: ":" }
			})
		});
		expect(isValidValueString(jdp, input.value)).toBe(true);
		expect(getValueStringFromValueObject(jdp, getValueObjectFromString(jdp, input.value))).toBe("1403..01..01 at 08+05+03");
		expect(getConvertedValue(jdp)).toBe("2024-03-20T08:05:03");
		expect(isValidValueString(jdp, "۱۴۰۳..۰۱..۰۱ at ٠٨+۶۰+03")).toBe(false);
	});

	it("converts range and multiple target values to Gregorian when requested", () => {
		const rangeInput = document.createElement("input");
		rangeInput.value = "1403/01/01 - 1403/01/02";
		const rangeJdp = createJdp({
			input: rangeInput,
			options: createOptions({
				mode: "range",
				rangeSeparator: " - ",
				targetValueType: "gregorian"
			})
		});

		const multipleInput = document.createElement("input");
		multipleInput.value = "1403/01/01, 1403/01/02";
		const multipleJdp = createJdp({
			input: multipleInput,
			options: createOptions({
				mode: "multiple",
				multipleSeparator: ", ",
				targetValueType: "gregorian"
			})
		});

		expect(getConvertedValue(rangeJdp)).toBe("2024-03-20 - 2024-03-21");
		expect(getConvertedValue(multipleJdp)).toBe("2024-03-20, 2024-03-21");
	});
});

describe("min/max normalization", () => {
	it("falls back to one-unit steps for invalid increments and replaces out-of-range clock parts", () => {
		const jdp = createJdp({ options: createOptions({ hourIncrement: -1, minuteIncrement: 2.5 }) });
		const valid = { hour: 21, minute: 17, second: 59 };
		expect(normalizeMinMaxTime(jdp, valid)).toEqual(valid);
		expect(normalizeMinMaxTime(jdp, { hour: 24, minute: -1, second: 60 })).toEqual({ hour: 8, minute: 30, second: 0 });
	});

	it("normalizes each minute of the day to a stable allowed option without modifying the source", () => {
		const jdp = createJdp({
			options: createOptions({
				minTime: { hour: 9, minute: 5, second: 10 },
				maxTime: { hour: 17, minute: 40, second: 30 },
				hourIncrement: 2,
				minuteIncrement: 15
			})
		});
		for (let i = 0; i < 1440; i++) {
			const source = Object.freeze({ hour: Math.floor(i / 60), minute: i % 60, second: i % 2 ? 59 : 0 });
			const result = normalizeMinMaxTime(jdp, source);
			const { hour, minute, second } = result;
			expect([9, 11, 13, 15, 17]).toContain(hour);
			expect(hour === 9 ? [5, 20, 35, 50] : hour === 17 ? [0, 15, 30] : [0, 15, 30, 45]).toContain(minute);
			if (hour === 9 && minute === 5) expect(second).toBeGreaterThanOrEqual(10);
			expect(normalizeMinMaxTime(jdp, result)).toEqual(result);
		}
	});

	it("clamps dates by full year-month-day value", () => {
		const jdp = createJdp({
			options: createOptions({
				minDate: {
					year: 1403,
					month: 2,
					day: 10
				},
				maxDate: {
					year: 1403,
					month: 4,
					day: 20
				}
			})
		});

		expect(normalizeMinMaxDate(jdp, { year: 1403, month: 1, day: 29 })).toEqual(jdp.options.minDate);
		expect(normalizeMinMaxDate(jdp, { year: 1403, month: 5, day: 1 })).toEqual(jdp.options.maxDate);
		expect(normalizeMinMaxDate(jdp, { year: 1403, month: 3, day: 15 })).toEqual({
			year: 1403,
			month: 3,
			day: 15
		});
	});

	it("does not mutate minDate when clamping", () => {
		const minDate = { year: 1403, month: 2, day: 10 };
		const jdp = createJdp({ options: createOptions({ minDate }) });
		const result = normalizeMinMaxDate(jdp, { year: 1403, month: 1, day: 5 });
		expect(result).toEqual({ year: 1403, month: 2, day: 10 });
		normalizeMinMaxDate(jdp, result, { month: 3 });
		expect(minDate).toEqual({ year: 1403, month: 2, day: 10 });
	});

	it("clamps invalid days to the selected month length", () => {
		const jdp = createJdp();

		expect(normalizeMinMaxDate(jdp, { year: 1404, month: 12, day: 30 })).toEqual({
			year: 1404,
			month: 12,
			day: 29
		});
	});

	it("validates dates against configured boundaries", () => {
		const jdp = createJdp({
			options: createOptions({
				minDate: {
					year: 1403,
					month: 1,
					day: 10
				},
				maxDate: {
					year: 1403,
					month: 1,
					day: 20
				}
			})
		});

		expect(isValidDate(jdp.options, { year: 1403, month: 1, day: 9 })).toBe(false);
		expect(isValidDate(jdp.options, { year: 1403, month: 1, day: 10 })).toBe(true);
		expect(isValidDate(jdp.options, { year: 1403, month: 1, day: 20 })).toBe(true);
		expect(isValidDate(jdp.options, { year: 1403, month: 1, day: 21 })).toBe(false);
	});

	it("clamps times by min and max time", () => {
		const jdp = createJdp({
			options: createOptions({
				minTime: {
					hour: 9,
					minute: 15,
					second: 10
				},
				maxTime: {
					hour: 17,
					minute: 45,
					second: 50
				}
			})
		});

		expect(normalizeMinMaxTime(jdp, { hour: 8, minute: 30, second: 0 } as TimeObject)).toEqual({
			hour: 9,
			minute: 30,
			second: 0
		});
		expect(normalizeMinMaxTime(jdp, { hour: 18, minute: 50, second: 59 } as TimeObject)).toEqual({
			hour: 17,
			minute: 45,
			second: 50
		});
	});
});

