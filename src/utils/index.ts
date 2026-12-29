/* eslint-disable @typescript-eslint/no-use-before-define */
import { isNotObjectOrIsEmptyObject, addLeadingZero, extend } from "./object";
import { getDaysInMonth, toGregorian } from "./jalali";
import { DateBounds, DateObject, JalaliDatePicker, TimeObject, ValueObject } from "../models/types";

export const getDateNumber = (date: DateObject) => date.year * 10000 + date.month * 100 + date.day;

export const isMultiDateMode = (jdp: JalaliDatePicker) => jdp.options.date && (jdp.options.mode === "range" || jdp.options.mode === "multiple");

export const normalizeDigits = (value: string) =>
	value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));

const isValidYear = (year: number) => !isNaN(year) && year >= 1000 && year <= 1999;
const isValidMonth = (month: number) => !isNaN(month) && month >= 1 && month <= 12;
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const getDateStringLength = (jdp: JalaliDatePicker) => 8 + jdp.options.separatorChars.date.length * 2;
const hasValidPartLengths = (parts: string[], lengths: number[]) => {
	if (parts.length !== lengths.length) return false;
	for (let i = 0; i < parts.length; i++) {
		if (parts[i].length !== lengths[i] || !/^\d+$/.test(parts[i])) return false;
	}
	return true;
};

const getFallbackTime = (jdp: JalaliDatePicker): TimeObject => {
	if (jdp._initTime) return jdp._initTime;
	if (jdp.options.initTime && typeof jdp.options.initTime === "object") return jdp.options.initTime;
	return {
		hour: 0,
		minute: 0,
		second: 0
	};
};

// Resolve linked fields once for this draw. Never keep their values on the picker.
export const readDateBounds = (jdp: JalaliDatePicker): DateBounds =>
	jdp.options.date ? { minDate: jdp.options.minDate, maxDate: jdp.options.maxDate } : {};

export const normalizeMinMaxDate = (jdp: JalaliDatePicker, dateObj?: DateObject | null, updateObj?: Partial<DateObject> | null, bounds: DateBounds = jdp.options) => {
	const fallbackDate = jdp._initDate || jdp.today;
	const _dateObj = { ...fallbackDate, ...dateObj, ...updateObj };
	const { minDate, maxDate } = bounds;
	const year = isValidYear(_dateObj.year) ? _dateObj.year : fallbackDate.year;
	const month = isValidMonth(_dateObj.month) ? _dateObj.month : fallbackDate.month;
	let day = !isNaN(_dateObj.day) && _dateObj.day >= 1 ? _dateObj.day : fallbackDate.day;
	const daysInMonth = getDaysInMonth(year, month);

	if (day > daysInMonth) {
		day = daysInMonth;
	}

	const normalizedDate = {
		year,
		month,
		day
	};

	if (minDate && getDateNumber(normalizedDate) < getDateNumber(minDate)) return { ...minDate };
	if (maxDate && getDateNumber(normalizedDate) > getDateNumber(maxDate)) return { ...maxDate };
	return normalizedDate;
};

export const getTimePartRange = (jdp: JalaliDatePicker, time: TimeObject, part: keyof TimeObject) => {
	const { minTime, maxTime, hourIncrement, minuteIncrement } = jdp.options;
	const getLimit = (limit?: TimeObject) => {
		if (!limit) return;
		if (part !== "hour" && time.hour !== limit.hour) return;
		if (part === "second" && time.minute !== limit.minute) return;
		return limit[part];
	};
	const increment = part === "hour" ? hourIncrement : part === "minute" ? minuteIncrement : 1;
	return {
		min: getLimit(minTime) ?? 0,
		max: getLimit(maxTime) ?? (part === "hour" ? 23 : 59),
		step: increment > 0 && increment % 1 === 0 ? increment : 1
	};
};

export const normalizeMinMaxTime = (jdp: JalaliDatePicker, timeObj?: TimeObject | null, updateObj?: Partial<TimeObject> | null) => {
	const fallback = getFallbackTime(jdp);
	const time = { ...fallback, ...timeObj, ...updateObj };
	const normalize = (part: keyof TimeObject) => {
		const { min, max, step } = getTimePartRange(jdp, time, part);
		const value = time[part];
		const valid = value >= 0 && value <= (part === "hour" ? 23 : 59) ? value : fallback[part];
		const bounded = Math.max(min, Math.min(max, valid));
		return min + Math.floor((bounded - min) / step) * step;
	};

	// Each normalized part determines the limits for the next dropdown.
	time.hour = normalize("hour");
	time.minute = normalize("minute");
	return { hour: time.hour, minute: time.minute, second: normalize("second") };
};

export const getValidYears = (initYear: number, bounds: DateBounds) => {
	function rnd(val: number) {
		return Math.round(val / 100) * 100;
	}

	const min = bounds.minDate?.year || rnd(initYear - 200);
	const max = bounds.maxDate?.year || rnd(initYear + 200);
	return {
		min,
		max
	};
};

export const getValidMonths = (initYear: number, { minDate, maxDate }: DateBounds) => {
	const months = [];
	let start = 1;
	let finish = 12;

	if (initYear === minDate?.year) {
		start = minDate.month;
		if (initYear === maxDate?.year) {
			finish = maxDate.month;
		}
	} else if (initYear === maxDate?.year) {
		start = 1;
		finish = maxDate.month;
	}

	for (let i = start; i <= finish; i++) {
		months.push(i);
	}

	return months;
};

export const isValidDate = ({ minDate, maxDate }: DateBounds, value: DateObject) => {
	const date = getDateNumber(value);
	let maxDateNumber = date;
	let minDateNumber = date;

	if (!isNotObjectOrIsEmptyObject(minDate)) {
		minDateNumber = getDateNumber(minDate);
	}
	if (!isNotObjectOrIsEmptyObject(maxDate)) {
		maxDateNumber = getDateNumber(maxDate);
	}

	return date <= maxDateNumber && date >= minDateNumber;
};

export const isValidValueString = (jdp: JalaliDatePicker, str: string) => {
	if (!str) {
		return false;
	}
	const sepOpt = jdp.options.separatorChars;
	const dateSeparator = escapeRegex(sepOpt.date);
	const timeSeparator = escapeRegex(sepOpt.time);
	const betweenSeparator = escapeRegex(sepOpt.between);
	const datePattern = jdp.options.date ? `\\d{4}${dateSeparator}\\d{2}${dateSeparator}\\d{2}` : "";
	const timePattern = jdp.options.time ? `\\d{2}${timeSeparator}\\d{2}` + (jdp.options.hasSecond ? `${timeSeparator}\\d{2}` : "") : "";
	const regex = new RegExp(`^${datePattern}${datePattern && timePattern ? betweenSeparator : ""}${timePattern}$`);

	return regex.test(normalizeDigits(str)) && (!jdp.options.date || isValidDateString(jdp, str)) && (!jdp.options.time || isValidTimeString(jdp, str));
};

export const getDatePartsFromString = (jdp: JalaliDatePicker, str: string) => {
	if (!jdp.options.date) return [];
	return normalizeDigits(str.slice(0, getDateStringLength(jdp))).split(jdp.options.separatorChars.date);
};

export const getTimePartsFromString = (jdp: JalaliDatePicker, str: string) => {
	const sepOpt = jdp.options.separatorChars;
	if (jdp.options.date) {
		const timeStart = getDateStringLength(jdp) + sepOpt.between.length;
		return jdp.options.time && str.length > timeStart ? normalizeDigits(str.slice(timeStart)).split(sepOpt.time) : [];
	}
	return normalizeDigits(str).split(sepOpt.time);
};

export const isValidTimeParts = (parts: string[], hasSecond: boolean) =>
	hasValidPartLengths(parts, hasSecond ? [2, 2, 2] : [2, 2]) &&
	Number(parts[0]) < 24 &&
	Number(parts[1]) < 60 &&
	(!hasSecond || Number(parts[2]) < 60);

// Unlike the input, a time option can omit the date even in date-time mode.
export const parseTimeOption = (jdp: JalaliDatePicker, value: string): TimeObject | undefined => {
	if (isValidTimeString(jdp, value)) return getValueObjectFromString(jdp, value);
	const parts = normalizeDigits(value).split(jdp.options.separatorChars.time);
	if (!isValidTimeParts(parts, jdp.options.hasSecond)) return;
	return { hour: Number(parts[0]), minute: Number(parts[1]), second: Number(parts[2]) || 0 };
};

export const getValueObjectFromString = (jdp: JalaliDatePicker, str: string) => {
	const date = getDatePartsFromString(jdp, str);
	const time = getTimePartsFromString(jdp, str);

	return {
		year: parseInt(date[0], 10),
		month: parseInt(date[1], 10),
		day: parseInt(date[2], 10),
		hour: parseInt(time[0], 10) || 0,
		minute: parseInt(time[1], 10) || 0,
		second: parseInt(time[2], 10) || 0
	};
};

export const getDateValueStringFromValueObjectWithSep = (jdp: JalaliDatePicker, obj: Partial<ValueObject>, forTarget?: boolean) => {
	const opt = jdp.options;
	const separatorChars = opt.separatorChars;
	const date = forTarget ? separatorChars.targetDate : separatorChars.date;
	const time = forTarget ? separatorChars.targetTime : separatorChars.time;
	const between = forTarget ? separatorChars.targetBetween : separatorChars.between;

	const dateStr = opt.date ? `${obj.year}${date}${addLeadingZero(obj.month)}${date}${addLeadingZero(obj.day)}` : "";
	const timeStr = opt.time ? `${addLeadingZero(obj.hour)}${time}${addLeadingZero(obj.minute)}` + (opt.hasSecond ? time + addLeadingZero(obj.second) : "") : "";
	const betweenStr = dateStr && timeStr ? between : "";
	return dateStr + betweenStr + timeStr;
};

const getDateOnlyValueStringWithSep = (jdp: JalaliDatePicker, obj: DateObject, forTarget?: boolean) => {
	const dateSeparator = forTarget ? jdp.options.separatorChars.targetDate : jdp.options.separatorChars.date;
	return `${obj.year}${dateSeparator}${addLeadingZero(obj.month)}${dateSeparator}${addLeadingZero(obj.day)}`;
};

export const getDateValueStringFromValueObject = (jdp: JalaliDatePicker, obj: DateObject) => getDateValueStringFromValueObjectWithSep(jdp, obj);

export const getValueStringFromValueObject = (jdp: JalaliDatePicker, obj: ValueObject) => getDateValueStringFromValueObjectWithSep(jdp, obj);

export const areSameDates = (firstDate: DateObject, secondDate: DateObject) => getDateNumber(firstDate) === getDateNumber(secondDate);

export const sortDates = (dates: DateObject[]) =>
	dates.slice().sort((firstDate, secondDate) => {
		const firstDateNumber = getDateNumber(firstDate);
		const secondDateNumber = getDateNumber(secondDate);
		if (firstDateNumber < secondDateNumber) return -1;
		if (firstDateNumber > secondDateNumber) return 1;
		return 0;
	});

export const isDateInRange = (date: DateObject, startDate: DateObject, endDate: DateObject) => {
	const dateNumber = getDateNumber(date);
	const sortedDates = sortDates([startDate, endDate]);
	return dateNumber > getDateNumber(sortedDates[0]) && dateNumber < getDateNumber(sortedDates[1]);
};

export const getDateSelectionValueString = (jdp: JalaliDatePicker, selectedDates: DateObject[], forTarget?: boolean) => {
	if (!selectedDates.length) return "";
	const mode = jdp.options.mode || "single";
	const dates = mode === "range" ? sortDates(selectedDates).slice(0, 2) : selectedDates;
	const separator = mode === "range" ? jdp.options.rangeSeparator : jdp.options.multipleSeparator;
	return dates.map((date) => getDateOnlyValueStringWithSep(jdp, date, forTarget)).join(separator);
};

export const getSelectedDatesFromString = (jdp: JalaliDatePicker, value: string, bounds: DateBounds = readDateBounds(jdp)): DateObject[] => {
	const mode = jdp.options.mode || "single";
	if (!value || mode === "single") return [];
	const separator = mode === "range" ? jdp.options.rangeSeparator : jdp.options.multipleSeparator;
	const dateParts = value.split(separator);
	const selectedDates: DateObject[] = [];

	for (let i = 0; i < dateParts.length; i++) {
		const dateValue = dateParts[i].trim();
		const date = parseDateOnly(jdp, dateValue);
		if (date && isValidDate(bounds, date)) selectedDates.push(date);
	}

	return mode === "range" ? sortDates(selectedDates).slice(0, 2) : selectedDates;
};

const parseDate = (jdp: JalaliDatePicker, str: string): DateObject | undefined => {
	if (!str) return;
	const parts = getDatePartsFromString(jdp, str);
	if (!hasValidPartLengths(parts, [4, 2, 2])) return;
	const [year, month, day] = parts.map(Number);
	if (!isValidYear(year) || !isValidMonth(month) || day < 1 || day > getDaysInMonth(year, month)) return;
	return { year, month, day };
};

export const isValidDateString = (jdp: JalaliDatePicker, str: string) => !!parseDate(jdp, str);

export const parseDateOnly = (jdp: JalaliDatePicker, str: string) => str.length === getDateStringLength(jdp) ? parseDate(jdp, str) : undefined;

export const isValidTimeString = (jdp: JalaliDatePicker, str: string) => {
	if (!str) {
		return false;
	}

	return isValidTimeParts(getTimePartsFromString(jdp, str), jdp.options.hasSecond);
};

export const getConvertedValue = (jdp: JalaliDatePicker, selection?: DateObject[]) => {
	const value = jdp.input?.value;
	if (!value) {
		return "";
	}
	if (jdp.options.targetValueType) {
		if (isMultiDateMode(jdp)) {
			if (jdp.options.targetValueType === "gregorian") {
				const selectedDates = selection ?? getSelectedDatesFromString(jdp, value);
				const gregorianDates = selectedDates.map((date) => toGregorian(date.year, date.month, date.day));
				return getDateSelectionValueString(jdp, gregorianDates, true);
			}
			return value;
		}
		const normalValue = getValueObjectFromString(jdp, value);
		if (jdp.options.targetValueType === "gregorian") {
			const gregorianValue = toGregorian(normalValue.year, normalValue.month, normalValue.day);
			return getDateValueStringFromValueObjectWithSep(jdp, extend(normalValue, gregorianValue), true);
		}
	}

	return value;
};
