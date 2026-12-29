<div align="center">

# JalaliDatePicker

[![npm version](https://badge.fury.io/js/%40majidh1%2Fjalalidatepicker.svg)](https://www.npmjs.com/package/@majidh1/jalalidatepicker)
<img src="res/filesizegzip.svg" width="102px"/>
<img src="res/filesize.svg" width="87px"/>
[![CI](https://github.com/majidh1/JalaliDatePicker/actions/workflows/ci.yml/badge.svg)](https://github.com/majidh1/JalaliDatePicker/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=plastic)](https://raw.githubusercontent.com/majidh1/JalaliDatePicker/main/LICENSE)

</div>

A lightweight dependency-free Jalali/Persian datepicker for selecting dates, times, or date-time values in browser forms.

[مستندات فارسی](README.md) · This guide covers the current branch. Use its `dist` files to try unreleased changes. npm and the CDN serve published releases.

**Upgrading to 2.0.0?** Review the [release notes and migration guide](RELEASE-NOTES-en.md) and [changelog](ChangeLog-en.md), especially if you use time steps, modals, target inputs or TypeScript.

<p align="center">
 <img src="res/sample1.png" width="32%"/>
 <img src="res/sample5.png" width="32%"/>
 <img src="res/sample2.png" width="32%"/>
 <img src="res/jdp-time-min.png" width="32%"/>
 <img src="res/jdp-datetime-min.png" width="32%"/>
 <img src="res/jdp-minmax-min.png" width="32%"/>
</p>

## Table Of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Public API](#public-api)
- [Examples](#examples)
- [Options](#options)
- [Input Attributes](#input-attributes)
- [Events](#events)
- [Value Formats](#value-formats)
- [Development](#development)

## Installation

### npm

```shell
npm i @majidh1/jalalidatepicker
```

Copy these files from `node_modules/@majidh1/jalalidatepicker/dist/` to a public directory on your site and reference their URLs:

```html
<link rel="stylesheet" href="jalalidatepicker.min.css">
<script src="jalalidatepicker.min.js"></script>
```

### CDN

These URLs load the latest published release. To stay on the previous version, replace `jalalidatepicker/dist/` with `jalalidatepicker@1.0.0/dist/` in both URLs.

```html
<link rel="stylesheet" href="https://unpkg.com/@majidh1/jalalidatepicker/dist/jalalidatepicker.min.css">
<script src="https://unpkg.com/@majidh1/jalalidatepicker/dist/jalalidatepicker.min.js"></script>
```

### Manual

You can also copy the ready-to-use files from `dist`:

```text
dist/jalalidatepicker.min.css
dist/jalalidatepicker.min.js
```

## Quick Start

Start the HTML document with `<!doctype html>`. In quirks mode WebKit can render the calendar taller than the viewport.

Add the `data-jdp` attribute to an input:

```html
<input data-jdp>
```

Call `startWatch` after the script loads. If you call it in `<head>` before `document.body` exists, the picker attaches its event listeners on `DOMContentLoaded`:

```html
<script>
 jalaliDatepicker.startWatch();
</script>
```

By default, every input matching `input[data-jdp]` opens the datepicker on focus.

## Public API

The JS bundle exposes a global `jalaliDatepicker` object:

```js
jalaliDatepicker.startWatch(options);
jalaliDatepicker.show(input);
jalaliDatepicker.hide();
jalaliDatepicker.updateOptions(options);
```

| Method | Description |
| --- | --- |
| `startWatch(options)` | Enables automatic datepicker behavior for inputs matching `selector` |
| `show(input)` | Manually shows the datepicker for an `HTMLInputElement` |
| `hide()` | Hides the current datepicker |
| `updateOptions(options)` | Updates only the supplied options. Settings configured as `"attr"` continue to be read from each input unless explicitly changed. |

All inputs share one picker. Call `startWatch` once. Inputs added later are detected on focus. To open it manually, call `startWatch({ autoShow: false })` first, then `show(input)`. `hide()` closes the picker even immediately after `show()`.

The picker reads `minDate` and `maxDate` once at the start of each calendar render and checks the current limits again when saving a selection. If a range start becomes invalid, the next valid date starts a new range. In `multiple` mode, only allowed dates are kept. Call `show(input)` again to display changes to linked fields immediately.

By default, Today and options bound to `"today"` use the device’s local date when you open the picker or press Today. An explicit `today` date stays fixed.

### Using the picker in a modal

When an input opens the picker, the nearest `dialog[open]` or `[aria-modal="true"]` hosts the picker and its overlay so the dropdowns can receive focus inside the modal. Outside a modal, the picker uses `body`. Leave `container` unset to switch between modals automatically. To use a fixed host, pass an element or a selector such as `container: "#myModal"`. An explicit `container: "body"` also disables automatic detection.

### TypeScript

The npm package includes `dist/jalalidatepicker.d.ts`. Import the package in browser code to access the API on `window`:

```ts
import "@majidh1/jalalidatepicker";
import type { JalaliDatePickerOptions } from "@majidh1/jalalidatepicker";

const options: JalaliDatePickerOptions = { minDate: "attr" };
window.jalaliDatepicker.startWatch(options);
```

## Examples

### Date Picker

```html
<input data-jdp>

<script>
 jalaliDatepicker.startWatch();
</script>
```

### Date And Time Picker

```html
<input data-jdp>

<script>
 jalaliDatepicker.startWatch({
  date: true,
  time: true,
  hasSecond: true
 });
</script>
```

### Time Only

```html
<input data-jdp data-jdp-only-time>
<input data-jdp data-jdp-only-time data-jdp-has-second="false">

<script>
 jalaliDatepicker.startWatch({
  time: true,
  hasSecond: "attr"
 });
</script>
```

### Date Boundaries

```html
<input data-jdp>

<script>
 jalaliDatepicker.startWatch({
  minDate: {
   year: 1403,
   month: 1,
   day: 10
  },
  maxDate: {
   year: 1403,
   month: 12,
   day: 29
  }
 });
</script>
```

### Boundaries From Attributes

```html
<input
 data-jdp
 data-jdp-min-date="1403/01/10"
 data-jdp-max-date="1403/12/29"
>

<script>
 jalaliDatepicker.startWatch({
  minDate: "attr",
  maxDate: "attr"
 });
</script>
```

### Write Gregorian Value To Another Input

```html
<input data-jdp>
<input id="gregorian-date">

<script>
 jalaliDatepicker.startWatch({
  targetValueInput: "#gregorian-date",
  targetValueType: "gregorian"
 });
</script>
```

If the user selects `1403/01/01`, the target input receives `2024-03-20`.

### Range Selection

```html
<input data-jdp>

<script>
 jalaliDatepicker.startWatch({
  mode: "range",
  rangeSeparator: " - "
 });
</script>
```

Selecting `1403/01/01` and `1403/01/05` writes `1403/01/01 - 1403/01/05`.
The first click writes the start date. Hover over an earlier or later day to preview the range without changing the input. The second click sorts the endpoints. Select the same day twice for a one-day range. A third click starts a new range.

### Multiple Date Selection

```html
<input data-jdp>

<script>
 jalaliDatepicker.startWatch({
  mode: "multiple",
  multipleSeparator: ", "
 });
</script>
```

Selected dates are sorted and written as a separated list, for example `1403/01/01, 1403/01/05`.
Select a date again to remove it. Range and multiple modes write date-only values.

Both modes accept Persian, Arabic-Indic and ASCII digits. When reading an existing selection, the picker ignores invalid dates and dates outside `minDate` and `maxDate`. The input text stays unchanged until the next selection.

### Per-Input Selection Mode

```html
<input data-jdp data-jdp-mode="range">
<input data-jdp data-jdp-mode="multiple">

<script>
 jalaliDatepicker.startWatch({
  mode: "attr"
 });
</script>
```

When `mode` is `"attr"`, each input reads its mode from `data-jdp-mode`. Valid values are `single`, `range`, and `multiple`.

### Customize Day Rendering

Each cell gets its own copy of `dayOptions`. You can edit that object directly or return just the fields to override.

```js
jalaliDatepicker.startWatch({
 dayRendering(dayOptions, input) {
  const nowruz = dayOptions.month === 1 && dayOptions.day <= 4;
  return {
   ...dayOptions,
   isHoliday: nowruz,
   className: dayOptions.className + (nowruz ? ".nowruz" : ""),
   isValid: dayOptions.isValid && dayOptions.weekDay !== 6
  };
 }
});
```

The callback runs for each cell, including adjacent months (`inBeforeMonth` and `inAfterMonth`). `input` is the active input. Saturday is `0` and Friday is `6`. Append a dot-prefixed class to `className` to preserve built-in classes. `isHoliday` changes the appearance; `isValid` controls selection. The Today button only checks `minDate` and `maxDate`. For custom restrictions, hide it with `showTodayBtn: false` and validate the form value as well.

## Options

| Key | Default | Description |
| --- | --- | --- |
| `date` | `true` | Enables date selection |
| `time` | `false` | Enables time selection |
| `hasSecond` | `true` | Shows the seconds dropdown when time selection is enabled. Use `"attr"` to read it from each input's `data-jdp-has-second` attribute |
| `initDate` | Input value or today | Initial date shown within the allowed bounds. Accepts a date object, `"today"` or `"attr"`. If `data-jdp-init-date` is missing in `"attr"` mode, the picker uses the input value or today. |
| `initTime` | Local time with zero seconds | For an empty input or a valid date without a time, supply an `{ hour, minute, second }` object or a string in the configured time format, e.g. `"09:15:30"`. An explicit valid time, including midnight, takes precedence. |
| `minDate` | `undefined` | Minimum allowed date. Can be an object, `"today"`, or `"attr"` |
| `maxDate` | `undefined` | Maximum allowed date. Can be an object, `"today"`, or `"attr"` |
| `minTime` | `undefined` | Minimum allowed time. Can be an object or `"attr"` |
| `maxTime` | `undefined` | Maximum allowed time. Can be an object or `"attr"` |
| `today` | System date | Date used for the today highlight and today button |
| `selector` | `"input[data-jdp]"` | Selector used by automatic showing |
| `container` | Automatic | Nearest open dialog or modal, falling back to `body`. An explicit element or selector takes precedence. |
| `zIndex` | `1000` | Datepicker z-index |
| `autoShow` | `true` | Automatically shows on focus |
| `autoHide` | `true` | Automatically hides when clicking outside the datepicker and input |
| `autoReadOnlyInput` | Mobile-dependent | When enabled, the input stays `readonly` after the picker closes. |
| `hideAfterChange` | `true` | Closes on single date selection, range completion or clearing. Selecting a day in multiple mode keeps the picker open. |
| `hideAfterChangeWithTime` | `false` | In single mode with time enabled, both this and `hideAfterChange` must be enabled to close on a change. |
| `changeMonthRotateYear` | `false` | Changes year when navigating from month 12 to 1 or 1 to 12 |
| `showTodayBtn` | `true` | Shows the today button |
| `showEmptyBtn` | `true` | Shows the clear button |
| `showCloseBtn` | Mobile-dependent | Shows the close button |
| `showSelectTimeBtnAlways` | `false` | Always shows the select button in time-only mode |
| `useDropdownYears` | `true` | Uses a dropdown for year selection. The legacy `useDropDownYears` option is still supported for compatibility |
| `position` | `"left"` | Horizontal placement relative to input: `"left"`, `"right"`, or `"center"` |
| `topSpace` | `0` | Space between the input and datepicker when shown below |
| `bottomSpace` | `0` | Space between the input and datepicker when shown above |
| `overflowSpace` | `-10` | Edge spacing used when preventing viewport overflow |
| `minuteIncrement` | `1` | Minute step for displayed and saved times, even when changing the day |
| `hourIncrement` | `1` | Hour step for displayed and saved times, even when changing the day |
| `mode` | `"single"` | Date selection mode: `"single"`, `"range"`, `"multiple"`, or `"attr"`. Range and multiple date selection hide the time controls even when `time: true`. |
| `rangeSeparator` | `" - "` | Separator used between start and end dates in range mode |
| `multipleSeparator` | `", "` | Separator used between dates in multiple mode |
| `persianDigits` | `false` | Displays Persian digits in the calendar and time dropdowns. The picker writes ASCII digits to the input. |
| `days` | `["ش", "ی", "د", "س", "چ", "پ", "ج"]` | Weekday labels |
| `months` | Persian month names | Month dropdown labels |
| `separatorChars` | object | Date/time and target separators |
| `targetValueInput` | `undefined` | Selector or `HTMLInputElement` that receives the converted value. Use `"attr"` to read it from `data-jdp-target-value-input` |
| `targetValueType` | `undefined` | Use `"gregorian"` to write Gregorian values to the target, or `"attr"` to read the type from `data-jdp-target-value-type` |
| `plusHtml` | Built-in SVG | HTML used for the year/month increment button |
| `minusHtml` | Built-in SVG | HTML used for the year/month decrement button |
| `dayRendering` | `undefined` | Callback for changing day state or classes |

### Hour And Minute Steps

Steps start at the first allowed value in each dropdown. If the initial time falls between two options, the picker displays and commits the earlier option. For example, with `minuteIncrement: 15`, `09:07` becomes `09:00`. With a minimum time of `09:05`, the minute options for hour 9 start at `05`, so `09:07` becomes `09:05`.

### Date And Time Objects

```js
const date = {
 year: 1403,
 month: 1,
 day: 1
};

const time = {
 hour: 13,
 minute: 45,
 second: 0
};
```

### `separatorChars`

```js
jalaliDatepicker.startWatch({
 separatorChars: {
  date: "/",
  between: " ",
  time: ":",
  targetDate: "-",
  targetBetween: " ",
  targetTime: ":"
 }
});
```

## Input Attributes

Set the corresponding option to `"attr"` to read a value from HTML. `data-jdp`, `data-jdp-only-date` and `data-jdp-only-time` work by presence. Use only one of the two `only` attributes per input.

| Attribute | Description |
| --- | --- |
| `data-jdp` | Enables the datepicker for the input |
| `data-jdp-init-date` | Initial date |
| `data-jdp-min-date` | Minimum allowed date |
| `data-jdp-max-date` | Maximum allowed date |
| `data-jdp-min-time` | Minimum allowed time |
| `data-jdp-max-time` | Maximum allowed time |
| `data-jdp-only-date` | Enables date-only mode for this input |
| `data-jdp-only-time` | Enables time-only mode for this input |
| `data-jdp-has-second` | Shows or hides seconds for this input when `hasSecond: "attr"` is used. Set it to `"false"` to hide seconds |
| `data-jdp-mode` | Selection mode for this input when `mode: "attr"` is used. Valid values: `single`, `range`, `multiple` |
| `data-jdp-target-value-input` | Selector for the target input |
| `data-jdp-target-value-type` | Target value type, such as `gregorian` |

Initial date and date/time limit attributes can reference another input. For example, the end date reads its lower bound from `#start` when opened:

```html
<input id="start" data-jdp>
<input data-jdp data-jdp-min-date="#start">
<script>
 jalaliDatepicker.startWatch({ minDate: "attr" });
</script>
```

Example with per-input attributes:

```html
<input
 data-jdp
 data-jdp-init-date="1403/01/10"
 data-jdp-min-date="1403/01/10"
 data-jdp-max-date="1403/12/29"
 data-jdp-target-value-input="#gregorian-date"
 data-jdp-target-value-type="gregorian"
>
<input id="gregorian-date">

<script>
 jalaliDatepicker.startWatch({
  initDate: "attr",
  minDate: "attr",
  maxDate: "attr",
  targetValueInput: "attr",
  targetValueType: "attr"
 });
</script>
```

## Events

When a value is selected or cleared, the picker updates the source input and all `targetValueInput` fields before dispatching these events on the source input in order. A `change` handler can read the updated Gregorian value directly from the target.

- `jdp:change`
- `change`
- `input`

Example:

```js
document.querySelector("input[data-jdp]").addEventListener("jdp:change", function (event) {
 console.log(event.target.value);
});
```

## Value Formats

The picker accepts ASCII, Persian and Arabic-Indic digits. Use two digits for the month, day and each time component. Every day in Jalali years 1300–1500 has been checked against the Persian calendar in `Intl`. Some year boundaries outside that interval have known conversion discrepancies.

Default date format:

```text
1403/01/09
```

Default time format:

```text
13:05:00
```

Default date-time format:

```text
1403/01/09 13:05:00
```

When `hasSecond: false`, the time value has no seconds:

```text
13:05
```

Hours range from `00` to `23`, minutes and seconds from `00` to `59`. For example, `23:59:59` is valid; `24:00:00`, `12:60:00` and `99:99:99` are invalid. When the picker opens with an invalid time, it keeps any valid date and initializes the controls from local time with zero seconds, applying limits and steps. The input text stays unchanged until selection or clearing. Validate manually typed text before submitting the form.

Invalid time limits in HTML attributes are ignored. Example of a time window without seconds:

```html
<input data-jdp data-jdp-only-time data-jdp-min-time="09:00" data-jdp-max-time="17:30">
<script>
 jalaliDatepicker.startWatch({
  hasSecond: false, minTime: "attr", maxTime: "attr", minuteIncrement: 15
 });
</script>
```

## Samples

- [HTML/JS sample](https://codesandbox.io/p/sandbox/jalalidatepicker-js-753tph)
- [ModuleJS sample](https://codesandbox.io/p/sandbox/jalalidatepicker-js-module-r8jxyj)
- [React sample](https://codesandbox.io/p/sandbox/jalalidatepicker-react-s9tsrk)
- [Angular sample](https://codesandbox.io/p/devbox/jalalidatepicker-angular-2hzzg9)
- [Vue sample](https://codesandbox.io/p/devbox/jalalidatepicker-vue-x2gpj7)
- [Modal sample](https://codesandbox.io/p/sandbox/2spjyv)
- [CodePen collection](https://codepen.io/collection/wajWMo)

## Development

For development with Babel 8, use Node.js 22.18+ on the 22.x line or Node.js 24.11+. The browser library does not require Node.js:

```shell
npm ci
```

Start the development server:

```shell
npm run dev
```

Run the fast suite, watch mode or coverage separately:

```shell
npm test
npm run test:watch
npm run test:coverage
```

Install the browsers once per Playwright version. The full check runs lint, type checking, release policy tests, coverage, a production build and browser tests against the npm archive:

```shell
npx playwright install --only-shell chromium firefox webkit
npm run verify
```

On Linux add `--with-deps` to the browser installation command. Open `coverage/index.html` for the coverage report or run `npx playwright show-report` for browser results. See the [testing guide](TESTING.md) and [assessment](TEST-REPORT.md) (Persian).

Build production files:

```shell
npm run build
```

Generated files:

```text
dist/jalalidatepicker.css
dist/jalalidatepicker.d.ts
dist/jalalidatepicker.js
dist/jalalidatepicker.min.css
dist/jalalidatepicker.min.js
```

## Links

- [مستندات فارسی](/README.md)
- [Changelog](/ChangeLog-en.md)
- [Samples](/Sample.md)
- [Contributing](/CONTRIBUTING.md)

