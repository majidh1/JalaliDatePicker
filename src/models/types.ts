/* eslint-disable @typescript-eslint/member-ordering */
import { JalaliDatePickerInternalOptions } from "./internalOption.model";
import type { DateObject, JalaliDatePickerOptions, TimeObject } from "../jalalidatepicker";

export type * from "../jalalidatepicker";

export interface ValueObject extends Partial<DateObject>, Partial<TimeObject> {}

export type DateBounds = Pick<JalaliDatePickerInternalOptions, "minDate" | "maxDate">;

export interface JalaliDatePicker {
	init(options: Partial<JalaliDatePickerOptions>): void;
	updateOptions(options: Partial<JalaliDatePickerOptions>): void;
	options: JalaliDatePickerInternalOptions;
	input: HTMLInputElement | null;
	isTransitioning: boolean;
	dpContainer: HTMLElement;
	_dpContainer: HTMLElement | undefined;
	overlayElement: HTMLElement | undefined;
	_scrollParent: Window | HTMLElement | undefined;
	_scrollHandler: EventListener | undefined;
	today: DateObject;
	inputValue: ValueObject;
	initDate: DateObject;
	_initDate: DateObject | null;
	initTime: TimeObject;
	_initTime: TimeObject | null;
	selectedDates: DateObject[];
	_draw(bounds?: DateBounds): void;
	show(input: HTMLInputElement): void;
	hide(): void;
	setPosition(): void;
	setValue(objValue: ValueObject, confirmTime?: boolean): void;
	cleanValue(): void;
	setTargetValue(): void;
	increaseMonth(): void;
	decreaseMonth(): void;
	monthChange(month: number): void;
	increaseYear(): void;
	decreaseYear(): void;
	yearChange(year: number): void;
	isShow: boolean;
}
