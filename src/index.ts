/* eslint-disable @typescript-eslint/no-use-before-define */
import { DateBounds, DateObject, JalaliDatePicker, JalaliDatePickerOptions, TimeObject } from "./models/types";
import {
	isValidValueString,
	getValueObjectFromString,
	getValueStringFromValueObject,
	readDateBounds,
	isValidDate,
	normalizeMinMaxDate,
	normalizeMinMaxTime,
	isValidDateString,
	parseDateOnly,
	isValidTimeString,
	parseTimeOption,
	getConvertedValue,
	getDateSelectionValueString,
	getSelectedDatesFromString,
	isMultiDateMode,
	sortDates,
	areSameDates
} from "./utils";
import { isString } from "./utils/object";
import { getScrollParent, getEventTarget, containsDom, triggerEvent, createElement, resolveParent, getModalOrBody, isConnected } from "./utils/dom";
import { jalaliToday } from "./utils/jalali";
import {
	CONTAINER_ELEMENT_QUERY,
	OVERLAY_ELEMENT_QUERY,
	EVENT_FOCUS_STR,
	EVENT_KEYDOWN_STR,
	EVENT_CHANGE_INPUT_STR,
	STYLE_VISIBILITY_VISIBLE,
	STYLE_VISIBILITY_HIDDEN,
	STYLE_DISPLAY_BLOCK,
	STYLE_DISPLAY_HIDDEN,
	STYLE_POSITION_FIXED
} from "./constants";
import { render } from "./draw";
import "./styles/index.scss";
import { JalaliDatePickerInternalOptions } from "./models/internalOption.model";

let openingTimer: ReturnType<typeof setTimeout> | undefined;

const jalaliDatepicker: JalaliDatePicker = {
	init(options: Partial<JalaliDatePickerOptions>) {
		this.updateOptions(options);
		if (document.body) watch();
		else document.addEventListener("DOMContentLoaded", watch);
	},
	updateOptions(options: Partial<JalaliDatePickerOptions>) {
		if (!(this.options instanceof JalaliDatePickerInternalOptions)) {
			this.options = new JalaliDatePickerInternalOptions(options, this);
		} else {
			this.options.update(options, this);
		}
		applyZIndex();
	},
	options: {} as JalaliDatePickerInternalOptions,
	input: null,
	isTransitioning: false,
	get dpContainer() {
		if (!isConnected(this._dpContainer)) {
			this._dpContainer = createElement(CONTAINER_ELEMENT_QUERY, this.options.container || document.body);
			this._dpContainer.setAttribute("tabindex", "-1");
		}
		if (!isConnected(this.overlayElement)) {
			this.overlayElement = createElement(OVERLAY_ELEMENT_QUERY, this.options.container || document.body);
		}
		applyZIndex();

		return this._dpContainer;
	},
	get today() {
		return this.options.today || jalaliToday();
	},
	get inputValue() {
		const inputValue = this.input?.value || "";

		if (isValidValueString(this, inputValue)) {
			return getValueObjectFromString(this, inputValue);
		}
		if (isValidDateString(this, inputValue)) {
			return getValueObjectFromString(this, inputValue);
		}

		return {};
	},
	get initDate() {
		return this._initDate || this.today;
	},
	get initTime() {
		if (this._initTime) {
			return this._initTime;
		}
		this._initTime = normalizeMinMaxTime(this, getInitialTime(this));
		return this._initTime;
	},
	_draw(this: JalaliDatePicker, bounds = readDateBounds(this)) {
		if (isMultiDateMode(this)) pruneSelection(this, bounds);
		if (this.options.date && !this._initDate) {
			this._initDate = normalizeMinMaxDate(this, getInitialDate(this), undefined, bounds);
		}
		render(this, bounds);
		if (this.isShow || this.isTransitioning) this.setPosition();
	},
	show(input: HTMLInputElement) {
		const host = this.options.container ? resolveParent(this.options.container) : getModalOrBody(input);
		clearTimeout(openingTimer);
		resetCurrentInputState(this);
		this.input = input;
		const picker = this.dpContainer;
		if (picker.parentElement !== host) host.appendChild(picker);
		if (this.overlayElement && this.overlayElement.parentElement !== host) host.appendChild(this.overlayElement);
		const bounds = readDateBounds(this);
		setSelectedDatesFromInput(this, bounds);
		this._draw(bounds);
		setReadOnly(input, this.options);
		this.isTransitioning = true;
		setPickerVisibility(this, true);
		openingTimer = setTimeout(() => {
			openingTimer = undefined;
			this.isShow = true;
			this.isTransitioning = false;
		}, 300);
		this.setPosition();
		setScrollOnParent(input);
		document.addEventListener(EVENT_KEYDOWN_STR, handleEscKey);
	},
	hide() {
		clearTimeout(openingTimer);
		openingTimer = undefined;
		this.isTransitioning = false;
		setPickerVisibility(this, false);
		this.isShow = false;
		removeScrollOnParent();
		document.removeEventListener(EVENT_KEYDOWN_STR, handleEscKey);
	},
	setPosition() {
		const panel = this._dpContainer;
		if (!this.input || !isConnected(panel) || panel.style.visibility !== STYLE_VISIBILITY_VISIBLE) {
			return;
		}
		const inputBounds = this.input.getBoundingClientRect();
		const inputHeight = inputBounds.height;
		let left = inputBounds.left;
		let top = inputBounds.top + inputHeight;
		if (this.options.topSpace) top += this.options.topSpace;
		const windowWidth = window.document.body.offsetWidth;
		const dpContainerWidth = panel.offsetWidth;
		const dpContainerHeight = panel.offsetHeight;
		const position = this.options.position;

		if (position === "right") {
			left = left + inputBounds.width - dpContainerWidth;
		} else if (position === "center") {
			left = left + inputBounds.width / 2 - dpContainerWidth / 2;
		}

		if (left + dpContainerWidth >= windowWidth) {
			left -= left + dpContainerWidth - (windowWidth + (this.options.overflowSpace || 0));
		}
		if (left < 0) {
			left = 0;
		}

		if (top - inputHeight >= dpContainerHeight && top + dpContainerHeight >= window.innerHeight) {
			top -= dpContainerHeight + inputHeight + (this.options.bottomSpace || 0) + (this.options.topSpace || 0);
		}
		top = Math.max(0, Math.min(top, window.innerHeight - dpContainerHeight));
		const overlay = this.overlayElement;
		if (overlay) {
			// A transformed ancestor shifts the fixed origin. Measure the unanimated overlay.
			overlay.style.marginLeft = overlay.style.marginTop = "";
			if (panel.parentElement !== document.body) {
				const origin = overlay.getBoundingClientRect();
				overlay.style.marginLeft = -origin.left + "px";
				overlay.style.marginTop = -origin.top + "px";
			}
			panel.style.marginLeft = overlay.style.marginLeft;
			panel.style.marginTop = overlay.style.marginTop;
		}
		panel.style.position = STYLE_POSITION_FIXED;
		panel.style.left = left + "px";
		panel.style.top = top + "px";
	},
	setValue(objValue, confirmTime = false) {
		if (isMultiDateMode(this)) {
			if (isDateValue(objValue)) setDateSelectionValue(this, objValue);
			return;
		}
		const selectedDate = isDateValue(objValue) ? objValue : this.inputValue;
		const date = this.options.date ? normalizeMinMaxDate(this, this.initDate, selectedDate) : {};
		const time = this.options.time ? normalizeMinMaxTime(this, this.initTime, objValue) : {};
		this._initTime = null;
		const close = confirmTime || (this.options.hideAfterChange && (!this.options.time || this.options.hideAfterChangeWithTime));
		writeInputValue(this, getValueStringFromValueObject(this, { ...date, ...time }), close);
	},
	cleanValue() {
		this.selectedDates = [];
		writeInputValue(this, "", this.options.hideAfterChange);
	},
	setTargetValue() {
		if (!this.options.targetValueInput) return;
		const targetInputList =
			this.options.targetValueInput instanceof HTMLElement ? [this.options.targetValueInput] : document.querySelectorAll(this.options.targetValueInput as string);
		if (!targetInputList || !targetInputList.length) return;
		const value = getConvertedValue(this, this.selectedDates);
		for (let i = 0; i < targetInputList.length; i++) {
			const targetInput = targetInputList[i];
			(targetInput as HTMLInputElement).value = value;
		}
	},
	increaseMonth() {
		if (!this._initDate) return;
		const isLastMonth = this._initDate.month === 12;
		if (this.options.changeMonthRotateYear && isLastMonth) {
			this.increaseYear();
		}
		this.monthChange(isLastMonth ? 1 : this._initDate.month + 1);
	},
	decreaseMonth() {
		if (!this._initDate) return;
		const isFirstMonth = this._initDate.month === 1;
		if (this.options.changeMonthRotateYear && isFirstMonth) {
			this.decreaseYear();
		}
		this.monthChange(isFirstMonth ? 12 : this._initDate.month - 1);
	},
	monthChange(month: number) {
		if (!this._initDate) return;
		const bounds = readDateBounds(this);
		this._initDate = normalizeMinMaxDate(this, this._initDate, { month }, bounds);
		this._draw(bounds);
	},
	increaseYear() {
		if (!this._initDate) return;
		this.yearChange(this._initDate.year + 1);
	},
	decreaseYear() {
		if (!this._initDate) return;
		this.yearChange(this._initDate.year - 1);
	},
	yearChange(year: number) {
		if (!this._initDate) return;
		const bounds = readDateBounds(this);
		this._initDate = normalizeMinMaxDate(this, this._initDate, { year }, bounds);
		this._draw(bounds);
	},
	_dpContainer: undefined,
	overlayElement: undefined,
	_scrollParent: undefined,
	_scrollHandler: undefined,
	_initDate: null,
	_initTime: null,
	selectedDates: [],
	isShow: false
};

function getCurrentTime(): TimeObject {
	const date = new Date();
	return {
		hour: date.getHours(),
		minute: date.getMinutes(),
		second: 0
	};
}

function getInitialDate(jdp: JalaliDatePicker): DateObject {
	const initDate = jdp.options.initDate;
	if (initDate && isDateValue(initDate)) return initDate;
	if (isMultiDateMode(jdp)) return jdp.selectedDates[0] || jdp.today;
	const value = jdp.inputValue;
	return isDateValue(value) ? value : jdp.today;
}

function getInitialTime(jdp: JalaliDatePicker): TimeObject {
	const value = jdp.input?.value || "";
	if (isValidTimeString(jdp, value)) return getValueObjectFromString(jdp, value);
	const initial = jdp.options.initTime;
	if (!initial || (value && !parseDateOnly(jdp, value))) return getCurrentTime();
	return isString(initial) ? parseTimeOption(jdp, initial) || getCurrentTime() : initial;
}

function resetCurrentInputState(jdp: JalaliDatePicker) {
	jdp._initDate = null;
	jdp._initTime = null;
	jdp.selectedDates = [];
}

function isDateValue(value: Partial<DateObject>): value is DateObject {
	return typeof value.year === "number" && typeof value.month === "number" && typeof value.day === "number";
}

function setSelectedDatesFromInput(jdp: JalaliDatePicker, bounds: DateBounds) {
	if (!isMultiDateMode(jdp)) return;
	jdp.selectedDates = getSelectedDatesFromString(jdp, jdp.input?.value || "", bounds);
}

function pruneSelection(jdp: JalaliDatePicker, bounds: DateBounds) {
	jdp.selectedDates = jdp.selectedDates.filter((date) => isValidDate(bounds, date));
}

function setDateSelectionValue(jdp: JalaliDatePicker, date: DateObject) {
	// A linked field can change between drawing the cell and clicking it.
	const bounds = readDateBounds(jdp);
	if (!isValidDate(bounds, date)) {
		jdp._draw(bounds);
		return;
	}
	pruneSelection(jdp, bounds);
	const range = jdp.options.mode === "range";
	if (range) {
		setRangeDateSelection(jdp, date);
	} else {
		setMultipleDateSelection(jdp, date);
	}
	const close = range && jdp.selectedDates.length === 2 && jdp.options.hideAfterChange;
	writeInputValue(jdp, getDateSelectionValueString(jdp, jdp.selectedDates), close);
}

function setRangeDateSelection(jdp: JalaliDatePicker, date: DateObject) {
	if (!jdp.selectedDates.length || jdp.selectedDates.length === 2) {
		jdp.selectedDates = [date];
		return;
	}
	jdp.selectedDates = sortDates([jdp.selectedDates[0], date]);
}

function setMultipleDateSelection(jdp: JalaliDatePicker, date: DateObject) {
	const selectedDates: DateObject[] = [];
	let shouldAddDate = true;

	for (let i = 0; i < jdp.selectedDates.length; i++) {
		if (areSameDates(jdp.selectedDates[i], date)) {
			shouldAddDate = false;
		} else {
			selectedDates.push(jdp.selectedDates[i]);
		}
	}

	if (shouldAddDate) {
		selectedDates.push(date);
	}
	jdp.selectedDates = sortDates(selectedDates);
}

function writeInputValue(jdp: JalaliDatePicker, value: string, close: boolean) {
	const input = jdp.input;
	if (!input) return;
	input.value = value;
	jdp.setTargetValue();
	triggerEvent(input, EVENT_CHANGE_INPUT_STR);

	// A synchronous change listener may already have opened the next picker.
	if (jdp.input !== input) return;
	if (close) jdp.hide();
	else jdp._draw();
}

function setPickerVisibility(jdp: JalaliDatePicker, isVisible: boolean) {
	const panel = jdp._dpContainer;
	if (!panel) return;
	panel.style.visibility = isVisible ? STYLE_VISIBILITY_VISIBLE : STYLE_VISIBILITY_HIDDEN;
	panel.style.display = isVisible ? STYLE_DISPLAY_BLOCK : STYLE_DISPLAY_HIDDEN;
	if (jdp.overlayElement) {
		jdp.overlayElement.style.display = isVisible ? STYLE_DISPLAY_BLOCK : STYLE_DISPLAY_HIDDEN;
	}
}

function applyZIndex() {
	const zIndex = jalaliDatepicker.options.zIndex;
	if (typeof zIndex !== "number") return;
	if (isConnected(jalaliDatepicker._dpContainer)) {
		jalaliDatepicker._dpContainer.style.zIndex = String(zIndex);
	}
	if (isConnected(jalaliDatepicker.overlayElement)) {
		jalaliDatepicker.overlayElement.style.zIndex = String(zIndex - 1);
	}
}

function onScrollHandler() {
	jalaliDatepicker.setPosition();
}

function setScrollOnParent(input: HTMLInputElement) {
	removeScrollOnParent();
	jalaliDatepicker._scrollParent = getScrollParent(input);
	jalaliDatepicker._scrollHandler = onScrollHandler;
	jalaliDatepicker._scrollParent.addEventListener("scroll", jalaliDatepicker._scrollHandler, false);
}

function removeScrollOnParent() {
	if (!jalaliDatepicker._scrollParent || !jalaliDatepicker._scrollHandler) return;
	jalaliDatepicker._scrollParent.removeEventListener("scroll", jalaliDatepicker._scrollHandler);
	jalaliDatepicker._scrollParent = undefined;
	jalaliDatepicker._scrollHandler = undefined;
}

function setReadOnly(input: HTMLInputElement, options: JalaliDatePickerInternalOptions) {
	if (options.autoReadOnlyInput && !input.readOnly) {
		input.setAttribute("readonly", "readonly");
		input.readOnly = true;
	}
}

function watch() {
	document.removeEventListener("DOMContentLoaded", watch);
	addEventListenerOnResize();
	addEventListenerOnBody();
	addEventListenerOnInputs(jalaliDatepicker.options.selector);
}

function onResizeHandler() {
	jalaliDatepicker.setPosition();
}

function addEventListenerOnResize() {
	Element.prototype.matches =
		Element.prototype.matches ||
		(Element.prototype as any).matchesSelector ||
		(Element.prototype as any).mozMatchesSelector ||
		(Element.prototype as any).msMatchesSelector ||
		(Element.prototype as any).oMatchesSelector ||
		(Element.prototype as any).webkitMatchesSelector;
	window.removeEventListener("resize", onResizeHandler);
	window.addEventListener("resize", onResizeHandler);
}

const onInputFocusCallback = (e: FocusEvent) => {
	if (!jalaliDatepicker.options.autoShow) {
		return;
	}
	if (e.target && (e.target as Element).matches(jalaliDatepicker.options.selector)) {
		jalaliDatepicker.show(e.target as HTMLInputElement);
	}
};

function addEventListenerOnInputs(querySelector?: string) {
	document.body.removeEventListener(EVENT_FOCUS_STR, onInputFocusCallback);
	if (!querySelector) return;
	document.body.addEventListener(EVENT_FOCUS_STR, onInputFocusCallback);
}

const onBodyClickCallback = (e: PointerEvent) => {
	const panel = jalaliDatepicker._dpContainer;
	if (!jalaliDatepicker.options.autoHide || !jalaliDatepicker.isShow || !panel) return;
	if (containsDom(panel, e) || getEventTarget(e) === jalaliDatepicker.input) return;
	jalaliDatepicker.hide();
};

function addEventListenerOnBody() {
	document.body.removeEventListener("click", onBodyClickCallback);
	document.body.addEventListener("click", onBodyClickCallback);
}

function handleEscKey(event: KeyboardEvent) {
	if (event.key === "Escape") {
		if (!jalaliDatepicker.isTransitioning) {
			jalaliDatepicker.input?.blur?.();
			jalaliDatepicker.hide();
		}
	}
}

window.jalaliDatepicker = {
	startWatch(options: Partial<JalaliDatePickerOptions> = {}) {
		jalaliDatepicker.init(options);
	},
	show(input: HTMLInputElement) {
		jalaliDatepicker.show(input);
	},
	hide() {
		jalaliDatepicker.hide();
	},
	updateOptions(options: Partial<JalaliDatePickerOptions>) {
		jalaliDatepicker.updateOptions(options);
	}
};
