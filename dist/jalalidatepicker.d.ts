export interface DateObject {
    year: number;
    month: number;
    day: number;
}
export interface TimeObject {
    hour: number;
    minute: number;
    second: number;
}
export interface SeparatorChars {
    date: string;
    between: string;
    time: string;
    targetDate: string;
    targetBetween: string;
    targetTime: string;
}
export type DateSelectionMode = "single" | "range" | "multiple";
export interface DayOptions extends DateObject {
    inBeforeMonth: boolean;
    inAfterMonth: boolean;
    isValid: boolean;
    isHoliday: boolean;
    /** @deprecated Use isHoliday. */
    isHollyDay?: boolean;
    className: string;
    /** Saturday = 0, Friday = 6. */
    weekDay: number;
}
export interface JalaliDatePickerOptions {
    minDate?: DateObject | "today" | "attr";
    maxDate?: DateObject | "today" | "attr";
    initDate?: DateObject | "today" | "attr";
    minTime?: TimeObject | "attr";
    maxTime?: TimeObject | "attr";
    /** Initial time for an empty input or date without a time, in object or configured string format. */
    initTime?: TimeObject | string;
    /** Overrides automatic placement in the closest open dialog or modal, falling back to body. */
    container?: string | HTMLElement;
    selector?: string;
    zIndex?: number;
    autoShow?: boolean;
    autoHide?: boolean;
    autoReadOnlyInput?: boolean;
    topSpace?: number;
    bottomSpace?: number;
    overflowSpace?: number;
    hideAfterChange?: boolean;
    hideAfterChangeWithTime?: boolean;
    changeMonthRotateYear?: boolean;
    showTodayBtn?: boolean;
    showEmptyBtn?: boolean;
    showCloseBtn?: boolean;
    showSelectTimeBtnAlways?: boolean;
    date?: boolean;
    time?: boolean;
    today?: DateObject;
    hasSecond?: boolean | "attr";
    targetValueInput?: string | HTMLInputElement;
    targetValueType?: "gregorian" | "attr";
    days?: string[];
    months?: string[];
    separatorChars?: SeparatorChars;
    persianDigits?: boolean;
    plusHtml?: string;
    minusHtml?: string;
    useDropdownYears?: boolean;
    /** @deprecated Use useDropdownYears. */
    useDropDownYears?: boolean;
    position?: "left" | "right" | "center";
    minuteIncrement?: number;
    hourIncrement?: number;
    mode?: DateSelectionMode | "attr";
    rangeSeparator?: string;
    multipleSeparator?: string;
    /** Edit this cell's copy or return the fields to override. */
    dayRendering?(day: DayOptions, input: HTMLInputElement | null): Partial<DayOptions> | void;
}
/** @deprecated Use JalaliDatePickerOptions. */
export type IJalaliDatePickerExternalOptions = JalaliDatePickerOptions;
export interface JalaliDatePickerApi {
    /** Can run in the document head. Event listeners wait for the body to exist. */
    startWatch(options?: JalaliDatePickerOptions): void;
    show(input: HTMLInputElement): void;
    hide(): void;
    updateOptions(options: JalaliDatePickerOptions): void;
}
declare global {
    interface Window {
        jalaliDatepicker: JalaliDatePickerApi;
    }
    const jalaliDatepicker: JalaliDatePickerApi;
}
