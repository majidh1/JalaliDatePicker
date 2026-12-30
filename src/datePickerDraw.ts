import {
	YEARS_ELEMENT_QUERY,
	YEAR_ELEMENT_QUERY,
	MONTHS_ELEMENT_QUERY,
	MONTH_ELEMENT_QUERY,
	DAYS_ELEMENT_QUERY,
	DAYS_HEADER_ELEMENT_QUERY,
	DAY_ELEMENT_QUERY,
	DAY_NOT_IN_MONTH_ELEMENT_QUERY,
	DAY_DISABLED_ELEMENT_QUERY,
	DAY_DISABLED_NOT_IN_MONTH_ELEMENT_QUERY,
	DAY_NAME_ELEMENT_QUERY,
	PLUS_ICON_ELEMENT_QUERY,
	MINUS_ICON_ELEMENT_QUERY,
	EVENT_CHANGE_MONTH_DROPDOWN_STR,
	EVENT_CLICK_STR,
	EVENT_CHANGE_YEAR_INPUT_STR,
	TODAY_CLASS_NAME,
	SELECTED_CLASS_NAME,
	LAST_WEEK_CLASS_NAME,
	HOLIDAY_CLASS_NAME,
	DISABLE_CLASS_NAME,
	RANGE_START_CLASS_NAME,
	RANGE_END_CLASS_NAME,
	IN_RANGE_CLASS_NAME
} from "./constants";

import { areSameDates, getDateNumber, getValidYears, getValidMonths, isDateInRange, isValidDate } from "./utils";

import { extend, isFunction } from "./utils/object";

import { getDaysInMonth, getWeekDay } from "./utils/jalali";

import { createElement, toPersianDigitsIfNeeded } from "./utils/dom";
import { DateBounds, DateObject, DayOptions, JalaliDatePicker } from "./models/types";

const getLastWeekClassIfNecessary = (dayOfWeek: number) => (dayOfWeek === 6 ? `.${LAST_WEEK_CLASS_NAME}.${HOLIDAY_CLASS_NAME}` : "");

const getDateFromDayOptions = (dayOptions: DayOptions) => ({
	year: dayOptions.year,
	month: dayOptions.month,
	day: dayOptions.day
});

const getSelectionClassName = (jdp: JalaliDatePicker, dayOptions: DayOptions) => {
	const dayDate = getDateFromDayOptions(dayOptions);
	const mode = jdp.options.mode || "single";
	if (mode === "single") {
		return jdp.inputValue.day === dayOptions.day && jdp.inputValue.year === dayOptions.year && jdp.inputValue.month === dayOptions.month
			? `.${SELECTED_CLASS_NAME}`
			: "";
	}
	if (mode === "multiple") {
		for (let i = 0; i < jdp.selectedDates.length; i++) {
			if (areSameDates(dayDate, jdp.selectedDates[i])) return `.${SELECTED_CLASS_NAME}`;
		}
		return "";
	}
	if (!jdp.selectedDates.length) return "";
	if (areSameDates(dayDate, jdp.selectedDates[0])) {
		const single = jdp.selectedDates.length === 1 || areSameDates(dayDate, jdp.selectedDates[1]);
		return `.${SELECTED_CLASS_NAME}.${RANGE_START_CLASS_NAME}${single ? ".range-single" : ""}`;
	}
	if (jdp.selectedDates.length === 2 && areSameDates(dayDate, jdp.selectedDates[1])) return `.${SELECTED_CLASS_NAME}.${RANGE_END_CLASS_NAME}`;
	if (jdp.selectedDates.length === 2 && isDateInRange(dayDate, jdp.selectedDates[0], jdp.selectedDates[1])) return `.${IN_RANGE_CLASS_NAME}`;
	return "";
};

type DayElement = HTMLElement & DateObject;

const enableRangePreview = (grid: HTMLElement, start: DateObject) => {
	const anchor = getDateNumber(start);
	// Only decorate the visible cells. The selected date may be in another month.
	const preview = (end: number) => {
		const first = Math.min(anchor, end);
		const last = Math.max(anchor, end);
		for (let i = 0; i < grid.children.length; i++) {
			const cell = grid.children[i] as DayElement;
			const date = getDateNumber(cell);
			if (first === last || date < first || date > last) {
				cell.removeAttribute("data-jdp-preview");
			} else {
				cell.setAttribute("data-jdp-preview", date === first ? "start" : date === last ? "end" : "middle");
			}
		}
	};
	grid.addEventListener("pointerover", (event) => {
		const cell = event.target as DayElement;
		if (event.pointerType === "touch" || cell.parentElement !== grid) return;
		preview(cell.classList.contains("disabled-day") ? anchor : getDateNumber(cell));
	});
	grid.addEventListener("pointerleave", () => preview(anchor));
};

const createElementPlusMinus = (jdp: JalaliDatePicker, container: HTMLElement, isYear: boolean, mode: "PLUS" | "MINUS", bounds: DateBounds) => {
	const isPlus = mode === "PLUS";
	const elementQuery = isPlus ? PLUS_ICON_ELEMENT_QUERY : MINUS_ICON_ELEMENT_QUERY;
	const limit = isPlus ? bounds.maxDate : bounds.minDate;
	const html = isPlus ? jdp.options.plusHtml : jdp.options.minusHtml;
	const event = () => {
		if (isYear) {
			if (isPlus) jdp.increaseYear();
			else jdp.decreaseYear();
		} else {
			if (isPlus) jdp.increaseMonth();
			else jdp.decreaseMonth();
		}
	};

	const disabled = limit?.year === jdp.initDate.year && (isYear || limit.month === jdp.initDate.month);
	createElement(elementQuery + (disabled ? "." + DISABLE_CLASS_NAME : ""), container, EVENT_CLICK_STR, disabled ? undefined : event, html, "html");
};

const getInputValue = (event: Event) => (event.target as HTMLInputElement | HTMLSelectElement).value;

const renderYear = (jdp: JalaliDatePicker, bounds: DateBounds) => {
	const yearsContainer = createElement(YEARS_ELEMENT_QUERY, jdp.dpContainer);
	createElementPlusMinus(jdp, yearsContainer, true, "PLUS", bounds);
	const yearContainer = createElement(YEAR_ELEMENT_QUERY, yearsContainer);
	createElementPlusMinus(jdp, yearsContainer, true, "MINUS", bounds);

	const useDropdownYears = jdp.options.useDropdownYears ?? jdp.options.useDropDownYears;
	const yearInputTagName = useDropdownYears ? "select" : "input";
	const yearInput = createElement(yearInputTagName, yearContainer, EVENT_CHANGE_YEAR_INPUT_STR, (event) => {
		const year = Number(getInputValue(event));
		if (year < 1000 || year > 2000) return;
		jdp.yearChange(year);
	}) as HTMLInputElement;
	if (useDropdownYears) {
		yearInput.setAttribute("tabindex", "-1");
		const validYears = getValidYears(jdp.initDate.year, bounds);
		for (let i = validYears.min; i <= validYears.max; i++) {
			const optionElement = createElement("option", yearInput) as HTMLOptionElement;
			optionElement.value = i.toString();
			optionElement.text = toPersianDigitsIfNeeded(i, jdp.options.persianDigits).toString();
			optionElement.selected = i === jdp.initDate.year;
		}
	} else {
		yearInput.tabIndex = -1;
		yearInput.value = jdp.initDate.year.toString();
		yearInput.type = "number";
	}
};

const renderMonths = (jdp: JalaliDatePicker, bounds: DateBounds) => {
	const monthsContainer = createElement(MONTHS_ELEMENT_QUERY, jdp.dpContainer);
	createElementPlusMinus(jdp, monthsContainer, false, "PLUS", bounds);
	const monthContainer = createElement(MONTH_ELEMENT_QUERY, monthsContainer);
	createElementPlusMinus(jdp, monthsContainer, false, "MINUS", bounds);

	const monthDropdownContainer = createElement("select", monthContainer, EVENT_CHANGE_MONTH_DROPDOWN_STR, (event) => {
		jdp.monthChange(Number(getInputValue(event)));
	});
	monthDropdownContainer.tabIndex = -1;

	const months = getValidMonths(jdp.initDate.year, bounds);
	const monthsName = jdp.options.months;
	for (let i = 0; i < months.length; i++) {
		const optionElement = createElement("option", monthDropdownContainer) as HTMLOptionElement;
		optionElement.value = months[i].toString();
		optionElement.text = toPersianDigitsIfNeeded(monthsName[months[i] - 1], jdp.options.persianDigits).toString();
		optionElement.selected = months[i] === jdp.initDate.month;
	}
};

const renderDays = (jdp: JalaliDatePicker, bounds: DateBounds) => {
	const daysHeaderContainer = createElement(DAYS_HEADER_ELEMENT_QUERY, jdp.dpContainer);
	const daysContainer = createElement(DAYS_ELEMENT_QUERY, jdp.dpContainer);
	if (jdp.options.mode === "range" && jdp.selectedDates.length === 1) {
		enableRangePreview(daysContainer, jdp.selectedDates[0]);
	}
	for (let i = 0; i < 7; i++) {
		//nameOfDay
		createElement(
			DAY_NAME_ELEMENT_QUERY + getLastWeekClassIfNecessary(i),
			daysHeaderContainer,
			undefined,
			undefined,
			toPersianDigitsIfNeeded(jdp.options.days[i], jdp.options.persianDigits).toString()
		);
	}
	const setDefaultOptions = (opt: Partial<DayOptions>) => {
		if (!opt.day || opt.inBeforeMonth) {
			opt.day = 1;
		} else {
			opt.day += 1;
		}
		opt.inBeforeMonth = false;
		opt.inAfterMonth = false;
		opt.isValid = false;
		opt.isHoliday = false;
		opt.isHollyDay = false;
		opt.className = "";
		opt.year = jdp.initDate.year;
		opt.month = jdp.initDate.month;
		opt.weekDay = getWeekDay(opt.year, opt.month, opt.day);

		return opt as DayOptions;
	};

	const dayOptions = setDefaultOptions({});
	const today = jdp.today;

	const daysInMonth = getDaysInMonth(dayOptions.year, dayOptions.month);
	const startWeekDayInMonth = dayOptions.weekDay;
	const maxDaysInCalendar = 7 * Math.ceil((startWeekDayInMonth + daysInMonth) / 7) - 1;
	const beforeMonthNumber = dayOptions.month === 1 ? 12 : dayOptions.month - 1;
	const afterMonthNumber = dayOptions.month === 12 ? 1 : dayOptions.month + 1;
	const beforeMonthYearNumber = beforeMonthNumber === 12 ? dayOptions.year - 1 : dayOptions.year;
	const afterMonthYearNumber = afterMonthNumber === 1 ? dayOptions.year + 1 : dayOptions.year;
	const beforeMonthDays = dayOptions.month === 1 ? getDaysInMonth(dayOptions.year - 1, beforeMonthNumber) : getDaysInMonth(dayOptions.year, beforeMonthNumber);
	let beforeDayInMonth = beforeMonthDays - startWeekDayInMonth;
	let afterDayInMonth = 0;

	for (let i = 0; i <= maxDaysInCalendar; i++) {
		dayOptions.inBeforeMonth = dayOptions.day <= startWeekDayInMonth && i < startWeekDayInMonth;
		dayOptions.inAfterMonth = i >= daysInMonth + startWeekDayInMonth;
		if (dayOptions.inBeforeMonth || dayOptions.inAfterMonth) {
			if (dayOptions.inBeforeMonth) {
				beforeDayInMonth++;
				dayOptions.day = beforeDayInMonth;
				dayOptions.year = beforeMonthYearNumber;
				dayOptions.month = beforeMonthNumber;
			} else {
				afterDayInMonth++;
				dayOptions.day = afterDayInMonth;
				dayOptions.year = afterMonthYearNumber;
				dayOptions.month = afterMonthNumber;
			}
			dayOptions.weekDay = getWeekDay(dayOptions.year, dayOptions.month, dayOptions.day);
		}

		dayOptions.isValid = isValidDate(bounds, dayOptions);
		dayOptions.className = getLastWeekClassIfNecessary(getWeekDay(dayOptions.year, dayOptions.month, dayOptions.day));

		dayOptions.className += getSelectionClassName(jdp, dayOptions);
		if (areSameDates(today, dayOptions)) {
			dayOptions.className += `.${TODAY_CLASS_NAME}`;
		}

		// Keep the loop's date independent of changes made by the callback.
		const cell = { ...dayOptions };
		if (isFunction(jdp.options.dayRendering)) {
			const changes = jdp.options.dayRendering(cell, jdp.input);
			if (changes && changes !== cell) extend(cell, changes);
		}
		if (cell.isHoliday || cell.isHollyDay) {
			cell.className += `.${HOLIDAY_CLASS_NAME}`;
		}

		let query = cell.isValid ? DAY_ELEMENT_QUERY : DAY_DISABLED_ELEMENT_QUERY;

		if (cell.inBeforeMonth || cell.inAfterMonth) {
			query = DAY_NOT_IN_MONTH_ELEMENT_QUERY;

			if (!cell.isValid) {
				query = DAY_DISABLED_NOT_IN_MONTH_ELEMENT_QUERY;
			}
		}

		const dayContainer = createElement(
			query + cell.className,
			daysContainer,
			undefined,
			undefined,
			toPersianDigitsIfNeeded(cell.day, jdp.options.persianDigits).toString()
		) as DayElement;
		dayContainer.day = cell.day;
		dayContainer.month = cell.month;
		dayContainer.year = cell.year;

		if (cell.isValid) {
			dayContainer.addEventListener(EVENT_CLICK_STR, () => {
				jdp.setValue({
					year: dayContainer.year,
					month: dayContainer.month,
					day: dayContainer.day
				});
			});
		}

		setDefaultOptions(dayOptions);
	}
};

export const renderDatePicker = (jdp: JalaliDatePicker, bounds: DateBounds) => {
	renderYear(jdp, bounds);
	renderMonths(jdp, bounds);
	renderDays(jdp, bounds);
};
