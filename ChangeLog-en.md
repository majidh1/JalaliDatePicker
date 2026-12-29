## V2.0.0 (Unreleased)

[Release notes and migration from 1.0.0](RELEASE-NOTES-en.md) · [فارسی](ChangeLog.md)

### Compatibility changes

- Saved times follow `hourIncrement`, `minuteIncrement`, `minTime` and `maxTime` even when changing only the day. Steps start at the first allowed value and intermediate values fall back to the earlier option.
- In date-time mode, a date without a time uses the `initTime` string or object, falling back to local time with zero seconds. Explicit midnight remains valid. [#175](https://github.com/majidh1/JalaliDatePicker/pull/175)
- Invalid times such as `99:99:99` no longer carry over to the next selection. The picker retains a valid date, falls back to local time and ignores invalid time limits in HTML.
- `range` and `multiple` hide time controls. Restoring selections accepts only complete, valid dates within the configured bounds.
- The default host for the picker and overlay is the nearest `dialog[open]` or `[aria-modal="true"]`, falling back to `body`. An explicit `container` takes precedence. [#176](https://github.com/majidh1/JalaliDatePicker/pull/176)
- All `targetValueInput` fields are updated or cleared before `jdp:change`, `change` and `input` fire.
- The package exposes global TypeScript declarations through `dist/jalalidatepicker.d.ts` and the `types` field. Duplicate local declarations may cause compiler errors.

### Fixes

- Navigating months and years preserves `initDate`, `today` and date bounds. The initial date stays within bounds. A missing `data-jdp-init-date` falls back to the valid input date or today. [#171](https://github.com/majidh1/JalaliDatePicker/pull/171)
- Editing the time preserves the selected date within bounds. Minute and second limits follow the selected hour and minute. Nonpositive or fractional steps fall back to `1`.
- Fixed parsing of Persian and Arabic digits, leap days in Esfand and dates in range and multiple selections. Input values are still written with ASCII digits.
- Partial `updateOptions` calls preserve `"attr"` and `"today"` bindings. Date-only and time-only settings stay local to each input.
- `dayRendering` receives an independent object per cell. `minDate` and `maxDate` are read once per render for the active input. When saving a `range` or `multiple` selection, both Jalali and Gregorian values use the same dates within the current bounds.
- Opening the picker or pressing Today after midnight uses the new local date. An explicit `today` stays fixed.
- Moving focus in a change handler keeps the next picker open. Clearing a time-only field with `hideAfterChange: false` restores the Select button.
- Disabled month and year arrows ignore clicks. On short screens, the panel adjusts its position as months change and scrolls internally when necessary.
- Calling `startWatch` in `<head>` applies options immediately and defers listener registration until the body exists. [#173](https://github.com/majidh1/JalaliDatePicker/pull/173)
- Closing the picker or switching inputs within 300 ms cancels the previous opening timer.
- Fixed modal dropdown focus, positioning with CSS `translate` and mobile overlay dimensions. The picker is reused without `Node.isConnected` and modal detection works without `Element.closest`.

### Testing and publishing

- Added Vitest coverage checks, npm package tests in Chromium, Firefox and WebKit, a TypeScript consumer check and a [testing guide](TESTING.md).
- Upgraded the build to Vite 8.4.6. Minified CSS preserves the mobile max-width query and `vh` fallbacks for older browsers.
- Upgraded to Babel 8, replaced `loose` with `assumptions` and removed the deprecated `glob@7` and `inflight` dependencies. Development requires Node.js 22.18+ on the 22.x line or Node.js 24.11+.
- CI runs a clean install, dependency audit and publishing rehearsal. Publishing from `main` uses OIDC after `unit` and `verify` pass, with manual approval for major releases. CI rechecks the tested archive’s digest before publishing, then creates the tag and bilingual GitHub Release.

## V1.0.0

Stable 1.0.0 release with a rebuilt project structure.

- Migrated the source from JavaScript to TypeScript and added internal types for options, dates, times, and the public API.
- Replaced the old webpack build with Vite, TypeScript, Babel, and refreshed ES5/minified files in `dist`.
- Added automated tests with Vitest and jsdom for the public API, date conversion, value validation, min/max handling, and custom separators.
- Reworked the Persian and English documentation with installation, quick start, public API, options, attributes, events, value formats, and development guides.
- Added `targetValueInput` support for writing converted values to a target input.
- Added `targetValueType: "gregorian"` for writing Gregorian values to the target input.
- Added `minuteIncrement` and `hourIncrement` to control time dropdown steps.
- Added `data-jdp-has-second` for per-input seconds dropdown control.
- Added `weekDay` to `dayRendering`.
- Added `position: "left" | "right" | "center"` for datepicker placement.
- Added cleaner compatible names: `JalaliDatePicker`, `useDropdownYears`, and `isHoliday`, while keeping legacy aliases.
- Fixed date boundary handling by comparing the full year/month/day value instead of partial date fields.
- Fixed value string validation for regex-special separators such as `+`.
- Fixed `zIndex` updates after calling `updateOptions`.
- Fixed `targetValueInput` support when an `HTMLInputElement` is passed directly.
- Fixed scroll listener cleanup when showing the datepicker on different inputs.
- Fixed several UI, modal/bootstrap, weekday, event, and demo issues.

## V0.9.12

Added the ability to show always Select Button showSelectTimeBtnAlways

## V0.9.11

Added the ability to close the datepicker with ESC, thanks to @mostafa793

## V0.9.7

Bug Fix [issue128](https://github.com/majidh1/JalaliDatePicker/issues/128)

## V0.9.6

Solving the problem of not being able to select option 00 in hours, minutes and seconds

## V0.9.5

add overflowSpace config

# V0.9.4

added new Event Listener

# V0.9.3

added new config => hideAfterChange
fixed https://github.com/majidh1/JalaliDatePicker/issues/52

# V0.9.1

minor reform

# V0.9.0

by default, initTime uses instant time.

Whether the time or date is specified or not, the data-jdp-only-date and data-jdp-only-time properties function as intended. As a result, you can configure the system such that it doesn't always utilise certain properties.

Settings now include minTime and maxTime.

Shout out to [@HirbodBehnam](https://github.com/HirbodBehnam), for making a new setting for PersianDigits.

# V0.8.6
1. improving mobile display by making _UI / UX_ standard

# V0.8.0

1. improved mobile display

2. Including a runtime setting change feature

# V 0.7.0

1. the inclusion of a time selection option

2. the ability to set today's date as a default

3. displaying simply the `date` or the `time`

- Added settings: `today`, `initTime`, `hasSecond`, `time`, `date`, `separatorChars`

# V0.6.0
1. New configs, distance from `top` & `bottom`

- `topSpace`: INT

- `bottomSpace`: INT

> Also this number can be positive or negative

2. Added a new `dayRendering` method to manage days


# V0.5.2

1. Hide container

# V0.5.1
1. the days altered the verification process

# V0.5.0

1. Fix V0.4.9

# V0.4.9

1. Show the days of the `previous` month and the `future` in the current month

2. Show `inactive` days

3. Improve UI / UX

# V0.4.5

1. Fix the `position` calculation bug

# V0.4.4

1. Fix the bug of the multiple use of `startWatch`

# V0.4.3

1. Change the increase and decrease icon's size and placement.

# V0.4.2

- the rendering in dayless mode be modified

- Mobile device automatic read-only mode Improved

# V0.4.0

1. Change year fixed

2. New feature, parametric dropdown year (#8, #10)

<img src="res/DropDownAdded.png" />

# V0.3.1
# V0.2.9
# V0.2.7
# V0.2.5
# V0.2.4
# V0.2.1
# V0.1.9
# V0.1.8
# V0.1.7
# V0.1.6
# V0.1.4
# V0.1.3
# V0.0.5
# V0.0.4
# V0.0.3
# V0.0.1
