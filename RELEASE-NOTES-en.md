# JalaliDatePicker 2.0.0 — Release notes and migration guide

[فارسی](RELEASE-NOTES.md) · [Changelog](ChangeLog-en.md) · [Usage guide](README-en.md)

The `startWatch`, `show`, `hide` and `updateOptions` methods and the JS and CSS paths are unchanged. **When editing an existing record, choosing a different day can change the stored time if it falls outside the form’s limits or between time steps.** Opening the picker alone leaves the input text untouched.

The “Before” examples use [`main` at `c4e23f2`](https://github.com/majidh1/JalaliDatePicker/commit/c4e23f236404a71375df0c841add3aac951c4116). Users upgrading from npm `1.0.0` also receive the fixes from [#171](https://github.com/majidh1/JalaliDatePicker/pull/171) and [#173](https://github.com/majidh1/JalaliDatePicker/pull/173), both already in `main`.

## Changes that may affect your forms

### 1. Saved times follow the dropdown options

With `time: true`, suppose the user changes only the day from `1403/01/01` to `1403/01/02`. The last two columns show the time written to the input:

| Original time | Option | Before | 2.0.0 |
|---|---|---|---|
| `12:17:36` | `minuteIncrement: 15` | `12:17:36` | `12:15:36` |
| `13:15:00` | `hourIncrement: 2` | `13:15:00` | `12:15:00` |
| Date only | `initTime: "09:15:30"` | `00:00:00` | `09:15:30` |
| Date only | No `initTime` | `00:00:00` | Local time with zero seconds |
| `00:00:00` | `initTime: "09:15:30"` | `00:00:00` | `00:00:00` |

Each dropdown starts at its first allowed value. A value between steps falls back to the earlier option. For example, with a minimum of `09:05` and a 15-minute step, `09:23` becomes `09:20`. `minTime` and `maxTime` also apply when saving. Conversely, editing the time can bring an out-of-range date back within `minDate` and `maxDate`.

**Migration:** To preserve every valid hour and minute, set both increments to `1` and check existing records against your limits. To start date-only values at midnight, set `initTime: "00:00:00"` or use `"00:00"` with `hasSecond: false`. A valid explicit time takes precedence over `initTime`, then limits and steps apply.

### 2. Invalid dates and times

- Times such as `24:00:00` and `12:60:00` no longer carry over to the next selection. A valid date is retained and the controls start at local time with zero seconds. **An invalid time differs from a missing time:** an invalid time bypasses `initTime`. Invalid time limits in HTML attributes are ignored.
- `range` and `multiple` accept dates only and hide time controls even with `time: true`. For a timed range, use two single inputs with `time: true`. When restoring selections, the picker skips impossible, incomplete or out-of-bounds dates. The next selection writes only valid dates. Validate manually entered values before submitting the form.

### 3. Picker placement inside modals

The default host was `body`. The nearest `dialog[open]` or `[aria-modal="true"]` now hosts the picker and overlay so dropdowns can receive focus. Outside modals, the host remains `body`.

If your CSS or JavaScript uses `body > jdp-container` or `body > jdp-overlay`, remove the direct-child requirement. Set `container` explicitly for a fixed host. `container: "body"` restores the previous placement, but a modal may block focus again. For modals using `translate`, check positioning and mobile overlay size with matching JS and CSS versions.

### 4. Events, options and day rendering

- Selecting or clearing a value updates all `targetValueInput` fields **before** `jdp:change`, `change` and `input` fire on the source input, in that order. If you need the previous target value, capture it before the change.
- Moving focus in a change handler keeps the next picker open. Clearing a time-only field with `hideAfterChange: false` restores the Select button.
- `updateOptions` preserves per-input `"attr"` settings. The picker reads `minDate` and `maxDate` once per render and checks them again when saving. If a range start falls outside the new limits, the next valid date starts a new range. In `multiple` mode, out-of-bounds dates are dropped. The source and Gregorian target use the same selection.
- Opening the picker or pressing Today after midnight uses the new local date. Set `today` explicitly to keep a fixed date.
- Disabled month and year arrows ignore clicks. On short screens, scroll inside the panel to reach the time controls and footer buttons.
- `dayRendering` receives an independent object for each cell. Edit it directly or return the fields to override. The Today button still checks only the date bounds. For custom restrictions, consider `showTodayBtn: false` and validate the form value.

### 5. TypeScript

The package now ships `dist/jalalidatepicker.d.ts`. If your project declares `Window.jalaliDatepicker` or the global `jalaliDatepicker` variable, remove duplicate declarations to resolve `TS2717` or `TS2451`. If you load the script from HTML, you can import just the type:

```ts
import type { JalaliDatePickerOptions } from "@majidh1/jalalidatepicker";

const options: JalaliDatePickerOptions = { time: true, minuteIncrement: 1 };
window.jalaliDatepicker.startWatch(options);
```

`import type` does not load the script. The runtime API remains on `window`. The legacy names `useDropDownYears`, `isHollyDay` and `IJalaliDatePickerExternalOptions` still work.

## Install and verify the upgrade

Before npm publication, use both `dist/jalalidatepicker.min.js` and `dist/jalalidatepicker.min.css` from `version2`. After publication:

```sh
npm install --save-exact @majidh1/jalalidatepicker@2.0.0
```

For CDN use, pin both files to `@majidh1/jalalidatepicker@2.0.0/dist/`. Unversioned URLs follow the latest release. To roll back to `1.0.0`, revert both assets together. Rolling back the library leaves previously saved form data unchanged.

Before deployment, test changing the day on an existing record, clearing a linked target, opening the picker inside and outside a modal, and compiling your TypeScript project.
