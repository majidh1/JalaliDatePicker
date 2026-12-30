<div align="center">

# JalaliDatePicker

[![npm version](https://badge.fury.io/js/%40majidh1%2Fjalalidatepicker.svg)](https://www.npmjs.com/package/@majidh1/jalalidatepicker)
<img src="res/filesizegzip.svg" width="102px"/>
<img src="res/filesize.svg" width="87px"/>
[![CI](https://github.com/majidh1/JalaliDatePicker/actions/workflows/ci.yml/badge.svg)](https://github.com/majidh1/JalaliDatePicker/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=plastic)](https://raw.githubusercontent.com/majidh1/JalaliDatePicker/main/LICENSE)

**A lightweight, dependency-free Persian date picker for the web**

[Quick start](#quick-start) · [Examples](GUIDE-en.md#samples) · [Full guide](GUIDE-en.md) · [فارسی](README.md)

<picture>
  <source media="(max-width: 700px)" srcset="res/preview-en-mobile.webp">
  <img src="res/preview-en.webp" width="100%" alt="Jalali date, date range in dark mode, multiple dates, dates up to today, date and time, and time only">
</picture>

</div>

## Quick start

Add these lines to your page and click the date field.

```html
<link rel="stylesheet" href="https://unpkg.com/@majidh1/jalalidatepicker/dist/jalalidatepicker.min.css">
<script src="https://unpkg.com/@majidh1/jalalidatepicker/dist/jalalidatepicker.min.js"></script>

<input data-jdp placeholder="Pick a date">
<script>
  // You can also run this line inside your window.onload handler.
  jalaliDatepicker.startWatch();
</script>
```

For each additional input, just add `data-jdp`. Call `startWatch()` once per page.

## Common options

To pick a date range, pass the `mode` option to `startWatch`:

```js
jalaliDatepicker.startWatch({ mode: "range" });
```

| Pick | Options for `startWatch` |
| :--- | :--- |
| Date and time | `{ time: true }` |
| Time only | `{ date: false, time: true }` |
| Multiple dates | `{ mode: "multiple" }` |
| Today or later | `{ minDate: "today" }` |

## Install with npm

```sh
npm i @majidh1/jalalidatepicker
```

If your project supports CSS and JavaScript imports, keep just `<input data-jdp>` in your HTML and add this to your JavaScript:

```js
import "@majidh1/jalalidatepicker/dist/jalalidatepicker.min.css";
import "@majidh1/jalalidatepicker";

window.jalaliDatepicker.startWatch();
```

---

[All options](GUIDE-en.md#options) · [Events](GUIDE-en.md#events) · [Upgrading to v2](RELEASE-NOTES-en.md) · [Contributing](CONTRIBUTING.md)
