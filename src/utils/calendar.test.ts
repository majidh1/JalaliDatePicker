import { describe, expect, it, vi } from "vitest";
import { getDaysInMonth, getWeekDay, jalaliToday, toGregorian, toJalali } from "./jalali";

describe("Jalali calendar", () => {
	it.each([
		[1399, 12, 30, 2021, 3, 20, 0],
		[1400, 1, 1, 2021, 3, 21, 1],
		[1402, 12, 10, 2024, 2, 29, 5],
		[1403, 1, 1, 2024, 3, 20, 4],
		[1403, 12, 30, 2025, 3, 20, 5],
		[1404, 1, 1, 2025, 3, 21, 6]
	])("converts %i/%i/%i in both directions and uses Saturday as day zero", (year, month, day, gy, gm, gd, weekDay) => {
		expect(toGregorian(year, month, day)).toEqual({ year: gy, month: gm, day: gd });
		expect(toJalali(gy, gm, gd)).toEqual({ year, month, day });
		expect(getWeekDay(year, month, day)).toBe(weekDay);
	});

	it("changes the local calendar day at midnight on Nowruz", () => {
		vi.useFakeTimers();
		try {
			vi.setSystemTime(new Date(2025, 2, 20, 23, 59, 59, 999));
			expect(jalaliToday()).toEqual({ year: 1403, month: 12, day: 30 });
			vi.advanceTimersByTime(1);
			expect(jalaliToday()).toEqual({ year: 1404, month: 1, day: 1 });
		} finally {
			vi.useRealTimers();
		}
	});

	it("matches Intl for every day of 1300–1500, including month lengths and weekdays", () => {
		const calendar = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
			timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric"
		});
		expect(calendar.resolvedOptions().calendar).toBe("persian");
		let checked = 0;
		// Traverse Gregorian days so a missing Jalali leap day cannot skip its own test.
		for (let ms = Date.UTC(1921, 2, 21); ms < Date.UTC(2122, 2, 21); ms += 86400000) {
			const date = new Date(ms);
			const parts = Object.fromEntries(calendar.formatToParts(date).map(({ type, value }) => [type, Number(value)]));
			const { year, month, day } = parts;
			const jalali = toJalali(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
			const gregorian = toGregorian(year, month, day);
			const weekDay = getWeekDay(year, month, day);
			if (jalali.year !== year || jalali.month !== month || jalali.day !== day ||
				gregorian.year !== date.getUTCFullYear() || gregorian.month !== date.getUTCMonth() + 1 || gregorian.day !== date.getUTCDate() ||
				weekDay !== (date.getUTCDay() + 1) % 7) {
				throw new Error(`${date.toISOString()} / ${year}/${month}/${day}: ${JSON.stringify({ jalali, gregorian, weekDay })}`);
			}
			if (day >= 29) {
				const next = calendar.formatToParts(ms + 86400000).find((part) => part.type === "day");
				if (next?.value === "1") expect(getDaysInMonth(year, month), `${year}/${month}`).toBe(day);
			}
			checked++;
		}
		expect(checked).toBe(73414);
	}, 60000);
});
