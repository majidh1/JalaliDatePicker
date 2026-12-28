import { beforeEach, vi } from "vitest";
import type { DateObject, JalaliDatePickerOptions } from "../models/types";

declare global {
	interface Window {
		jalaliDatepicker: {
			startWatch(options?: Partial<JalaliDatePickerOptions>): void;
			show(input: HTMLInputElement): void;
			hide(): void;
			updateOptions(options: Partial<JalaliDatePickerOptions>): void;
		};
	}
}

// Each import creates a singleton. Keep timers and global listeners local to its test.
beforeEach(() => {
	vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
	vi.setSystemTime(new Date(2024, 2, 20, 9, 7));
	const listeners = vi.spyOn(window, "addEventListener");
	return () => {
		if (document.querySelector("jdp-container")) window.jalaliDatepicker.hide();
		for (const [type, listener] of listeners.mock.calls) {
			if (type === "resize") window.removeEventListener(type, listener);
		}
		vi.clearAllTimers();
		vi.useRealTimers();
		document.body.replaceWith(document.createElement("body"));
		delete (window as Partial<Window>).jalaliDatepicker;
	};
});

export const loadDatepicker = async () => {
	vi.resetModules();
	await import("../index");
	return window.jalaliDatepicker;
};

export const openPicker = async (options: Partial<JalaliDatePickerOptions> = {}, value = "", attributes: Record<string, string> = {}) => {
	const jdp = await loadDatepicker();
	const input = document.createElement("input");
	input.value = value;
	Object.assign(input.dataset, attributes);
	document.body.appendChild(input);
	jdp.startWatch(options);
	jdp.show(input);
	return input;
};

export const findDay = (day: number, month: number, year: number) =>
	Array.from(document.querySelectorAll<HTMLElement & DateObject>(".jdp-day")).find(
		(cell) => cell.day === day && cell.month === month && cell.year === year
	);

export function element<T extends HTMLElement = HTMLElement>(selector: string) {
	const result = document.querySelector<T>(selector);
	if (!result) throw new Error(`Missing element: ${selector}`);
	return result;
}

export const choose = (selector: string, value: string) => {
	const control = element<HTMLSelectElement | HTMLInputElement>(selector);
	control.value = value;
	if (control.value !== value) throw new Error(`Unavailable value ${value} for ${selector}`);
	control.dispatchEvent(new Event("change", { bubbles: true }));
};
