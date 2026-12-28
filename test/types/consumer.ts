import "@majidh1/jalalidatepicker";
import type { DateObject, IJalaliDatePickerExternalOptions, JalaliDatePickerApi, JalaliDatePickerOptions } from "@majidh1/jalalidatepicker";

const today: DateObject = { year: 1403, month: 1, day: 1 };
const options: JalaliDatePickerOptions = {
	today,
	minDate: "attr",
	mode: "attr",
	hasSecond: "attr",
	dayRendering(day, input) {
		return { isValid: day.isValid && day.weekDay !== 6 && !input?.disabled };
	}
};

const picker: JalaliDatePickerApi = window.jalaliDatepicker;
picker.startWatch(options);
jalaliDatepicker.show(document.createElement("input"));
picker.updateOptions({ time: true, minuteIncrement: 15 });
const legacyOptions: IJalaliDatePickerExternalOptions = {
	useDropDownYears: false,
	dayRendering(cell) {
		cell.isHollyDay = cell.weekDay === 6;
		return cell;
	}
};
picker.updateOptions(legacyOptions);
picker.hide();

// @ts-expect-error Only the supported selection modes are valid.
picker.updateOptions({ mode: "invalid" });
// @ts-expect-error show takes an input element, not a selector.
window.jalaliDatepicker.show("#date");
