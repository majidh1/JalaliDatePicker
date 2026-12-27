import { FOOTER_TIME_ELEMENT_QUERY, TIME_DROPDOWN_PARENT_ELEMENT_QUERY, EVENT_CHANGE_TIME_DROPDOWN_STR } from "./constants";

import { getTimePartRange } from "./utils";
import { addLeadingZero } from "./utils/object";

import { createElement, toPersianDigitsIfNeeded } from "./utils/dom";

import { JalaliDatePicker, TimeObject } from "./models/types";

const getSelectedTimePart = (event: Event) => Number((event.target as HTMLSelectElement).value);

const timeDropdownRender = (jdp: JalaliDatePicker, timePickerContainer: HTMLElement, type: keyof TimeObject) => {
	const container = createElement(TIME_DROPDOWN_PARENT_ELEMENT_QUERY, timePickerContainer);

	const dropdownContainer = createElement("select", container, EVENT_CHANGE_TIME_DROPDOWN_STR, (event) => {
		jdp.setValue({ [type]: getSelectedTimePart(event) });
	});
	dropdownContainer.tabIndex = -1;

	const { min, max, step } = getTimePartRange(jdp, jdp.initTime, type);
	for (let i = min; i <= max; i += step) {
		const currentItem = addLeadingZero(i) as string;
		const optionElement = createElement("option", dropdownContainer) as HTMLOptionElement;
		optionElement.value = currentItem;
		optionElement.text = toPersianDigitsIfNeeded(currentItem, jdp.options.persianDigits).toString();
		optionElement.selected = i === jdp.initTime[type];
	}
};

export const renderTimePicker = (jdp: JalaliDatePicker) => {
	const elementQuery = FOOTER_TIME_ELEMENT_QUERY + (jdp.options.time && !jdp.options.date ? ".jdp-only-time" : "");
	const timePickerContainer = createElement(elementQuery, jdp.dpContainer);
	if (jdp.options.hasSecond) {
		timeDropdownRender(jdp, timePickerContainer, "second");
	}
	timeDropdownRender(jdp, timePickerContainer, "minute");
	timeDropdownRender(jdp, timePickerContainer, "hour");
};
