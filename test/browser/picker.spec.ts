import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { JalaliDatePickerOptions } from "../../src/models/types";

const picker = "jdp-container";
const asset = "tmp/packed-jdp/package/dist/jalalidatepicker";
const day = (page: Page, dayNumber: number) => page.locator(".jdp-day:not(.not-in-month)").filter({ hasText: new RegExp(`^${dayNumber}$`) });

type BrowserOptions = Partial<Omit<JalaliDatePickerOptions, "dayRendering" | "targetValueInput" | "container">> & { targetValueInput?: string };

async function setup(page: Page, options: BrowserOptions = {}, suffix = ".min") {
	await page.clock.install({ time: new Date("2024-03-20T05:37:00Z") });
	await page.setContent(`<!doctype html>
		<html lang="fa" dir="rtl"><meta name="viewport" content="width=device-width, initial-scale=1">
		<style>body { margin: 0 } #field { width: 160px } #outside { position:fixed; bottom:10px; left:10px }</style>
		<input id="field" data-jdp><input id="target" type="hidden"><button id="outside">بیرون</button>
		</html>`);
	await page.addStyleTag({ path: `${asset}${suffix}.css` });
	await page.addScriptTag({ path: `${asset}${suffix}.js` });
	await page.evaluate((settings) => window.jalaliDatepicker.startWatch(settings), options);
}

async function open(page: Page, selector = "#field") {
	await page.locator(selector).click();
	await expect(page.locator(picker)).toBeVisible();
	// Complete the opening transition before exercising normal close behavior.
	await page.clock.fastForward(350);
	await page.locator(picker).evaluate(async (node) => {
		await Promise.all(node.getAnimations().map((animation) => animation.finished));
	});
}

test.afterEach(async ({ page }) => {
	expect((await page.pageErrors()).map((error) => error.message)).toEqual([]);
});

test("starts in the head and uses the configured time only when the date has no time", async ({ page }) => {
	await page.clock.install({ time: new Date("2024-03-20T05:37:00Z") });
	await page.setContent(`<!doctype html><head>
		<script>${readFileSync(`${asset}.min.js`, "utf8")}</script>
		<script>jalaliDatepicker.startWatch({ time: true, initTime: { hour: 12, minute: 15, second: 30 } });</script>
		</head><body><input id="field" data-jdp value="1403/01/01"><input id="midnight" data-jdp value="1403/01/01 00:00:00"></body>`);
	await page.addStyleTag({ path: `${asset}.min.css` });
	await open(page);
	await day(page, 2).click();
	await expect(page.locator("#field")).toHaveValue("1403/01/02 12:15:30");
	await open(page, "#midnight");
	await day(page, 3).click();
	await expect(page.locator("#midnight")).toHaveValue("1403/01/03 00:00:00");
});

for (const native of [true, false]) {
	test(`keeps focus and position inside a ${native ? "native dialog" : "transformed modal"}`, async ({ page }) => {
		await setup(page, { time: true });
		await page.evaluate((useDialog) => {
			const modal = document.createElement(useDialog ? "dialog" : "div");
			modal.id = "modal";
			modal.tabIndex = -1;
			modal.style.cssText = "width:480px;height:340px;direction:ltr";
			const field = document.getElementById("field") as HTMLInputElement;
			field.value = "1403/01/01 09:00:00";
			modal.appendChild(field);
			document.body.appendChild(modal);
			if (modal instanceof HTMLDialogElement) {
				modal.showModal();
			} else {
				modal.setAttribute("aria-modal", "true");
				modal.style.cssText += ";position:fixed;top:50%;left:50%;transform:translate(-50%,-50%)";
				document.addEventListener("focusin", (event) => {
					if (!modal.contains(event.target as Node)) modal.focus();
				});
			}
		}, native);
		await open(page);
		await expect(page.locator("#modal jdp-overlay")).toHaveCount(1);
		const gap = () => page.locator(picker).evaluate((panel) => {
			const field = (document.getElementById("field") as HTMLElement).getBoundingClientRect();
			const rect = panel.getBoundingClientRect();
			return [Math.round(rect.left - field.left), Math.round(rect.top - field.bottom)];
		});
		await expect.poll(gap).toEqual([0, 0]);
		await page.setViewportSize({ width: 1200, height: 900 });
		await expect.poll(gap).toEqual([0, 0]);
		const controls = page.locator("#modal jdp-container select");
		await expect(controls).toHaveCount(5);
		for (const control of await controls.all()) {
			await control.focus();
			await expect(control).toBeFocused();
		}
		await page.locator(".jdp-month select").selectOption("2");
		await day(page, 4).click();
		await page.locator(".jdp-time select").last().selectOption("14");
		await expect(page.locator("#field")).toHaveValue("1403/02/04 14:00:00");
	});
}

for (const suffix of [".min", ""]) {
	test(`rounds only the outer corners of each RTL range row (${suffix || "unminified"})`, async ({ page }) => {
		await setup(page, { mode: "range", hideAfterChange: false }, suffix);
		await open(page);
		const corners = (dayNumber: number) => day(page, dayNumber).evaluate((cell) => {
			const style = getComputedStyle(cell);
			return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius];
		});
		const right = ["0px", "4px", "4px", "0px"];
		const left = ["4px", "0px", "0px", "4px"];
		const rounded = ["4px", "4px", "4px", "4px"];

		await day(page, 8).click();
		expect(await corners(8)).toEqual(rounded);
		await day(page, 13).click();
		expect(await corners(8)).toEqual(right);
		expect(await corners(9)).toEqual(["0px", "0px", "0px", "0px"]);
		expect(await corners(10)).toEqual(left); // Friday
		expect(await corners(11)).toEqual(right); // Saturday
		expect(await corners(13)).toEqual(left);
		expect(await corners(14)).toEqual(rounded);

		await day(page, 10).click();
		await day(page, 11).click();
		expect(await corners(10)).toEqual(rounded);
		expect(await corners(11)).toEqual(rounded);

		await day(page, 9).click();
		await day(page, 8).click();
		expect(await corners(8)).toEqual(right);
		expect(await corners(9)).toEqual(left);

		await day(page, 8).click();
		await day(page, 8).click();
		expect(await corners(8)).toEqual(rounded);
	});

	test(`selects a day and synchronizes a hidden Gregorian field (${suffix || "unminified"})`, async ({ page }) => {
		await setup(page, { targetValueInput: "#target", targetValueType: "gregorian" }, suffix);
		await page.evaluate(() => {
			const input = document.querySelector<HTMLInputElement>("#field");
			input?.addEventListener("change", () => {
				input.dataset.seen = document.querySelector<HTMLInputElement>("#target")?.value;
			});
		});
		await open(page);
		await expect(page.locator(picker)).toHaveCSS("direction", "rtl");
		await expect(day(page, 1)).toHaveClass(/\btoday\b/);
		await day(page, 2).click();
		await expect(page.locator("#field")).toHaveValue("1403/01/02");
		await expect(page.locator("#field")).toHaveAttribute("data-seen", "2024-03-21");
		await expect(page.locator(picker)).toBeHidden();
	});
}

test("supports legacy option names and change events after a partial options update", async ({ page }) => {
	await setup(page, { useDropDownYears: false, targetValueInput: "#target", targetValueType: "gregorian" });
	await page.evaluate(() => {
		const field = document.getElementById("field") as HTMLInputElement;
		field.value = "1403/01/01";
		const events: string[] = [];
		for (const type of ["jdp:change", "change", "input"]) {
			field.addEventListener(type, () => {
				events.push(type);
				field.dataset.events = events.join(",");
			});
		}
		jalaliDatepicker.updateOptions({
			dayRendering(cell) {
				cell.isHollyDay = cell.day === 4;
				return cell;
			}
		});
	});
	await open(page);
	await expect(page.locator(".jdp-year input")).toHaveValue("1403");
	await expect(day(page, 4)).toHaveClass(/\bholiday-day\b/);
	await day(page, 4).click();
	await expect(page.locator("#field")).toHaveValue("1403/01/04");
	await expect(page.locator("#target")).toHaveValue("2024-03-23");
	await expect(page.locator("#field")).toHaveAttribute("data-events", "jdp:change,change,input");
});

test("previews either range direction without committing changes on hover", async ({ page }) => {
	await setup(page, {
		mode: "range", hideAfterChange: false, minDate: { year: 1403, month: 1, day: 3 },
		targetValueInput: "#target", targetValueType: "gregorian"
	});
	await open(page);
	const field = page.locator("#field");
	const preview = page.locator("[data-jdp-preview]");
	await day(page, 8).click();
	await field.evaluate((input) => {
		for (const type of ["jdp:change", "change", "input"]) {
			input.addEventListener(type, () => {
				input.dataset.changed = type;
			});
		}
	});
	await day(page, 13).hover();
	await expect(preview).toHaveText(["8", "9", "10", "11", "12", "13"]);
	await expect(day(page, 13)).toHaveCSS("border-top-style", "dashed");
	await expect(day(page, 10)).toHaveCSS("border-top-left-radius", "4px");
	await expect(day(page, 11)).toHaveCSS("border-top-right-radius", "4px");
	await day(page, 2).hover();
	await expect(preview).toHaveCount(0);
	await day(page, 5).hover();
	await expect(preview).toHaveText(["5", "6", "7", "8"]);
	await expect(day(page, 5)).toHaveCSS("border-top-left-radius", "0px");
	await expect(day(page, 8)).toHaveCSS("border-top-right-radius", "0px");
	await page.locator(".jdp-days-header").hover();
	await expect(preview).toHaveCount(0);
	await expect(field).toHaveValue("1403/01/08");
	await expect(page.locator("#target")).toHaveValue("2024-03-27");
	await expect(field).not.toHaveAttribute("data-changed");
	await day(page, 5).click();
	await expect(field).toHaveValue("1403/01/05 - 1403/01/08");
	await day(page, 13).hover();
	await expect(preview).toHaveCount(0);
});

test("navigates through leap Esfand and closes only after the second endpoint", async ({ page }) => {
	await setup(page, { mode: "range", changeMonthRotateYear: true, initDate: { year: 1403, month: 12, day: 1 } });
	await open(page);
	await day(page, 30).click();
	await expect(page.locator(picker)).toBeVisible();
	await page.locator(".jdp-months .jdp-icon-plus").click();
	await expect(page.locator(".jdp-year select")).toHaveValue("1404");
	await day(page, 1).click();
	await expect(page.locator("#field")).toHaveValue("1403/12/30 - 1404/01/01");
	await expect(page.locator(picker)).toBeHidden();
});

test("restarts a range if its first endpoint becomes invalid and keeps the next picker open", async ({ page }) => {
	await setup(page, { mode: "attr", minDate: "attr", targetValueInput: "#target", targetValueType: "gregorian" });
	const field = page.locator("#field");
	await field.evaluate((input) => {
		input.dataset.jdpMode = "range";
		input.insertAdjacentHTML("afterend", "<input id='next' data-jdp value='1403/02/01'>");
	});
	await open(page);
	await day(page, 4).click();
	await field.evaluate((input) => {
		input.dataset.jdpMinDate = "1403/01/06";
	});
	await day(page, 10).click();
	await expect(field).toHaveValue("1403/01/10");
	await expect(page.locator("#target")).toHaveValue("2024-03-29");
	await field.evaluate((input) => {
		input.addEventListener("jdp:change", () => document.getElementById("next")?.focus());
	});
	await day(page, 11).click();
	await expect(field).toHaveValue("1403/01/10 - 1403/01/11");
	await expect(page.locator("#target")).toHaveValue("2024-03-29 - 2024-03-30");
	await expect(page.locator("#next")).toBeFocused();
	await expect(page.locator(picker)).toBeVisible();
	await day(page, 3).click();
	await expect(page.locator("#next")).toHaveValue("1403/02/03");
});

test("refreshes Today when the page stays loaded across local midnight", async ({ page }) => {
	await setup(page, { minDate: "today" });
	await page.clock.setFixedTime(new Date("2024-03-20T20:31:00Z"));
	await open(page);
	await expect(day(page, 1)).toHaveClass(/\bdisabled-day\b/);
	await expect(day(page, 2)).toHaveClass(/\btoday\b/);
	await page.locator(".jdp-btn-today").click();
	await expect(page.locator("#field")).toHaveValue("1403/01/02");
});

test("refreshes linked date limits and per-cell callback data on reopen", async ({ page }) => {
	await setup(page, { minDate: "attr", maxDate: "attr" });
	const result = await page.locator("#field").evaluate((input: HTMLInputElement) => {
		const lower = document.body.appendChild(document.createElement("input"));
		lower.id = "lower";
		lower.value = "1403/01/04";
		input.dataset.jdpMinDate = "#lower";
		input.dataset.jdpMaxDate = "1403/01/10";
		const days: { day: number; month: number }[] = [];
		const api = window.jalaliDatepicker;
		api.updateOptions({
			dayRendering(cell) {
				days.push(cell);
				if (cell.month === 1 && cell.day === 6) return { className: ".custom" };
			}
		});
		api.show(input);
		const first = days.find((cell) => cell.month === 1 && cell.day === 1);
		const disabled = (n: number) => document.querySelectorAll(".jdp-day:not(.not-in-month)")[n - 1].classList.contains("disabled-day");
		const before = [disabled(3), disabled(11)];
		api.hide();
		lower.value = "1403/01/02";
		delete input.dataset.jdpMaxDate;
		api.show(input);
		return { before, after: [disabled(3), disabled(11)], first: first?.day };
	});
	expect(result).toEqual({ before: [true, true], after: [false, false], first: 1 });
	await expect(page.locator(".jdp-day.custom")).toHaveText("6");
});

test("keeps the picker and touch overlay closed after an immediate hide", async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await setup(page);
	await page.locator("#field").evaluate((input: HTMLInputElement) => {
		window.jalaliDatepicker.show(input);
		window.jalaliDatepicker.hide();
	});
	await page.clock.fastForward(500);
	await expect(page.locator(picker)).toBeHidden();
	await expect(page.locator("jdp-overlay")).toBeHidden();
});

test("reopens after Escape and dismisses on outside click", async ({ page }) => {
	await setup(page);
	await open(page);
	await page.keyboard.press("Escape");
	await expect(page.locator(picker)).toBeHidden();
	await expect(page.locator("#field")).not.toBeFocused();
	await open(page);
	await page.locator("#outside").click();
	await expect(page.locator(picker)).toBeHidden();
	await expect(page.locator("#field")).toHaveValue("");
});

test("preserves input-specific settings when updating options in a dynamic form", async ({ page }) => {
	await setup(page, { mode: "attr", minDate: "attr" });
	await page.locator("#field").evaluate((input) => input.setAttribute("data-jdp-min-date", "1403/01/10"));
	await open(page);
	await day(page, 5).click();
	await expect(page.locator("#field")).toHaveValue("");
	await page.evaluate(() => {
		window.jalaliDatepicker.updateOptions({ zIndex: 3000 });
		const input = document.createElement("input");
		input.id = "second";
		input.dataset.jdp = "";
		input.dataset.jdpMode = "multiple";
		document.getElementById("field")?.after(input);
	});
	await open(page, "#second");
	await day(page, 5).click();
	await day(page, 3).click();
	await expect(page.locator("#second")).toHaveValue("1403/01/03, 1403/01/05");
	await expect(page.locator("#field")).toHaveValue("");
	await expect(page.locator(picker)).toHaveCSS("z-index", "3000");
});

test("discards an impossible clock value when picking a new time", async ({ page }) => {
	await setup(page, { date: false, time: true, showSelectTimeBtnAlways: true });
	await page.locator("#field").evaluate((field: HTMLInputElement) => {
		field.value = "99:99:99";
	});
	await open(page);
	await expect(page.locator("#field")).toHaveValue("99:99:99");
	await page.locator(".jdp-btn-today").click();
	await expect(page.locator("#field")).toHaveValue("09:07:00");
});

test("uses a real select control to register time steps and clear both fields", async ({ page }) => {
	await setup(page, { time: true, hasSecond: false, minuteIncrement: 15, targetValueInput: "#target", targetValueType: "gregorian" });
	await open(page);
	const minute = page.locator(".jdp-time select").first();
	await expect(minute).toHaveValue("00");
	await minute.selectOption("15");
	await expect(page.locator("#field")).toHaveValue("1403/01/01 09:15");
	await expect(page.locator("#target")).toHaveValue("2024-03-20 09:15");
	await page.locator(".jdp-btn-empty").click();
	await expect(page.locator("#field")).toHaveValue("");
	await expect(page.locator("#target")).toHaveValue("");
});

test("anchors to a scrolled input, flips above it and stays inside the viewport", async ({ page }) => {
	await setup(page, { position: "right", bottomSpace: 8 });
	await page.evaluate(() => {
		const scroller = document.createElement("div");
		scroller.style.cssText = "position:fixed; top:500px; right:0; height:250px; overflow:auto";
		const field = document.getElementById("field") as HTMLInputElement;
		field.style.margin = "160px 0 400px";
		scroller.appendChild(field);
		document.body.appendChild(scroller);
	});
	await open(page);
	const gap = () => page.evaluate(() => {
		const field = document.querySelector("#field") as HTMLElement;
		const popup = document.querySelector("jdp-container") as HTMLElement;
		return Math.round(field.getBoundingClientRect().top - popup.getBoundingClientRect().bottom);
	});
	await expect.poll(gap).toBe(8);
	const fieldTop = () => page.locator("#field").evaluate((input) => input.getBoundingClientRect().top);
	const before = await fieldTop();
	await page.locator("#field").evaluate((input) => input.parentElement?.scrollBy(0, 60));
	await expect.poll(fieldTop).toBe(before - 60);
	await expect.poll(gap).toBe(8);
	await expect(page.locator(picker)).toBeInViewport({ ratio: 0.99 });
});

test.describe("touch viewport", () => {
	test.use({ viewport: { width: 375, height: 667 }, hasTouch: true });
	test("keeps a six-week calendar and its time and footer controls reachable in landscape", async ({ page }) => {
		await setup(page, { time: true, showCloseBtn: true, autoReadOnlyInput: true });
		await page.locator("#field").evaluate((field: HTMLInputElement) => {
			field.value = "1404/01/01 12:15:30";
		});
		await open(page);
		await page.setViewportSize({ width: 667, height: 375 });
		const panel = page.locator(picker);
		await expect(panel).toBeInViewport({ ratio: 0.99 });
		await expect(page.locator(".jdp-day")).toHaveCount(42);
		await page.locator(".jdp-month select").selectOption("2");
		await page.locator(".jdp-month select").selectOption("1");
		await expect(panel).toBeInViewport({ ratio: 0.99 });
		await day(page, 31).tap();
		await page.locator(".jdp-time select").last().selectOption("14");
		await expect(page.locator("#field")).toHaveValue("1404/01/31 14:15:30");
		await page.locator(".jdp-btn-close").tap({ timeout: 3000 });
		await expect(panel).toBeHidden();
	});

	test("keeps the overlay and bottom panel aligned to the viewport in a translated modal", async ({ page }) => {
		await setup(page);
		await page.evaluate(() => {
			const modal = document.body.appendChild(document.createElement("div"));
			modal.setAttribute("aria-modal", "true");
			modal.style.cssText = "position:fixed;top:50%;left:50%;width:300px;height:400px;transform:translate(-50%,-50%)";
			modal.appendChild(document.getElementById("field") as HTMLInputElement);
		});
		await open(page);
		await expect(page.locator("[aria-modal] jdp-overlay")).toHaveCount(1);
		expect(await page.locator("jdp-overlay").boundingBox()).toEqual({ x: 0, y: 0, width: 375, height: 667 });
		const rect = await page.locator(picker).boundingBox();
		expect(rect).toMatchObject({ x: 0, width: 375 });
		expect(rect && Math.round(rect.y + rect.height)).toBe(667);
		await day(page, 4).tap();
		await expect(page.locator("#field")).toHaveValue("1403/01/04");
	});

	test("opens a full-width bottom panel and selects a date by touch", async ({ page }) => {
		await setup(page, { time: true, hasSecond: false, autoReadOnlyInput: true });
		await page.locator("#field").tap();
		await page.clock.fastForward(350);
		await expect(page.locator("jdp-overlay")).toBeVisible();
		await expect(page.locator(picker)).toHaveCSS("width", "375px");
		await expect(page.locator(picker)).toHaveCSS("bottom", "0px");
		await expect(page.locator(picker)).toBeInViewport({ ratio: 0.99 });
		await day(page, 4).tap();
		await expect(page.locator("#field")).toHaveValue("1403/01/04 09:07");
	});
});
