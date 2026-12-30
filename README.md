<div align="center">

# JalaliDatePicker

[![npm version](https://badge.fury.io/js/%40majidh1%2Fjalalidatepicker.svg?v=new)](https://www.npmjs.com/package/@majidh1/jalalidatepicker)
<img src="res/filesizegzip.svg" width="102px"/>
<img src="res/filesize.svg" width="87px"/>
[![CI](https://github.com/majidh1/JalaliDatePicker/actions/workflows/ci.yml/badge.svg)](https://github.com/majidh1/JalaliDatePicker/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=plastic)](https://raw.githubusercontent.com/majidh1/JalaliDatePicker/main/LICENSE)

**تقویم شمسی سبک و بدون وابستگی برای وب**

<div dir="rtl">

[شروع سریع](#شروع-سریع) · [نمونه‌ها](Sample.md) · [راهنمای کامل](GUIDE.md) · [English](README-en.md)

</div>

<picture>
  <source media="(max-width: 700px)" srcset="res/preview-fa-mobile.webp">
  <img src="res/preview-fa.webp" width="100%" alt="انتخاب تاریخ شمسی، بازه در حالت تیره، چند تاریخ، محدودیت تا امروز، تاریخ و ساعت و فقط ساعت">
</picture>

</div>

<div dir="rtl">

## شروع سریع

این چند خط را به صفحه اضافه کنید و روی کادر تاریخ کلیک کنید.

<div dir="ltr">

```html
<link rel="stylesheet" href="https://unpkg.com/@majidh1/jalalidatepicker/dist/jalalidatepicker.min.css">
<script src="https://unpkg.com/@majidh1/jalalidatepicker/dist/jalalidatepicker.min.js"></script>

<input data-jdp placeholder="انتخاب تاریخ">
<script>
  // می‌توانید این خط را داخل تابع window.onload هم قرار دهید.
  jalaliDatepicker.startWatch();
</script>
```

</div>

برای هر فیلد تاریخ، `data-jdp` را به `input` اضافه کنید. یک بار اجرای `startWatch` برای کل صفحه کافی است.

## چند تنظیم کاربردی

برای انتخاب بازه، به `startWatch` گزینهٔ `mode` بدهید:

<div dir="ltr">

```js
jalaliDatepicker.startWatch({ mode: "range" });
```

</div>

| انتخاب | تنظیمات `startWatch` |
| ---: | :--- |
| تاریخ و ساعت | <span dir="ltr">`{ time: true }`</span> |
| فقط ساعت | <span dir="ltr">`{ date: false, time: true }`</span> |
| چند تاریخ | <span dir="ltr">`{ mode: "multiple" }`</span> |
| تاریخ از امروز به بعد | <span dir="ltr">`{ minDate: "today" }`</span> |

## نصب با npm

<div dir="ltr">

```sh
npm i @majidh1/jalalidatepicker
```

</div>

اگر پروژه‌تان از `import` برای CSS و JS پشتیبانی می‌کند، در HTML فقط `<input data-jdp>` را بگذارید و در جاوااسکریپت بنویسید:

<div dir="ltr">

```js
import "@majidh1/jalalidatepicker/dist/jalalidatepicker.min.css";
import "@majidh1/jalalidatepicker";

window.jalaliDatepicker.startWatch();
```

</div>

---

[همهٔ تنظیمات](GUIDE.md#options) · [رویدادها](GUIDE.md#رویدادها) · [راهنمای ارتقا به نسخهٔ ۲](RELEASE-NOTES.md) · [مشارکت](CONTRIBUTING.md)

</div>
