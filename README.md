<div align="center">

# JalaliDatePicker

[![npm version](https://badge.fury.io/js/%40majidh1%2Fjalalidatepicker.svg?v=new)](https://www.npmjs.com/package/@majidh1/jalalidatepicker)
<img src="res/filesizegzip.svg" width="102px"/>
<img src="res/filesize.svg" width="87px"/>
[![CI](https://github.com/majidh1/JalaliDatePicker/actions/workflows/ci.yml/badge.svg)](https://github.com/majidh1/JalaliDatePicker/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=plastic)](https://raw.githubusercontent.com/majidh1/JalaliDatePicker/main/LICENSE)

</div>

<div dir="rtl">

یک datepicker سبک و بدون وابستگی برای انتخاب تاریخ جلالی، زمان، یا تاریخ و زمان در صفحات وب.

[English documentation](README-en.md) · این راهنما مربوط به کد همین شاخه است. برای آزمودن تغییرات منتشرنشده، از فایل‌های `dist` همین شاخه استفاده کنید. npm و CDN نسخهٔ منتشرشده را ارائه می‌کنند.

**ارتقا به 2.0.0:** اگر از گام زمانی، مودال، ورودی مقصد یا TypeScript استفاده می‌کنید، پیش از ارتقا [یادداشت انتشار و راهنمای مهاجرت](RELEASE-NOTES.md) و [فهرست تغییرات](ChangeLog.md) را بخوانید.

<p align="center">
 <img src="res/sample1.png" width="32%"/>
 <img src="res/sample5.png" width="32%"/>
 <img src="res/sample2.png" width="32%"/>
 <img src="res/jdp-time-min.png" width="32%"/>
 <img src="res/jdp-datetime-min.png" width="32%"/>
 <img src="res/jdp-minmax-min.png" width="32%"/>
</p>

## فهرست

- [نصب](#نصب)
- [شروع سریع](#شروع-سریع)
- [API عمومی](#api-عمومی)
- [مثال‌ها](#مثال‌ها)
- [Options](#options)
- [Attributeهای input](#attributeهای-input)
- [Eventها](#eventها)
- [فرمت مقدارها](#فرمت-مقدارها)
- [توسعه و build](#توسعه-و-build)

## نصب

### نصب با npm

```shell
npm i @majidh1/jalalidatepicker
```

فایل‌های زیر را از `node_modules/@majidh1/jalalidatepicker/dist/` به مسیر عمومی سایت کپی کنید و نشانی آن‌ها را در صفحه بگذارید:

```html
<link rel="stylesheet" href="jalalidatepicker.min.css">
<script src="jalalidatepicker.min.js"></script>
```

### استفاده از CDN

نشانی‌های زیر آخرین نسخهٔ منتشرشده را دریافت می‌کنند. برای ماندن روی نسخهٔ قبلی، در هر دو نشانی به‌جای `jalalidatepicker/dist/` از `jalalidatepicker@1.0.0/dist/` استفاده کنید.

```html
<link rel="stylesheet" href="https://unpkg.com/@majidh1/jalalidatepicker/dist/jalalidatepicker.min.css">
<script src="https://unpkg.com/@majidh1/jalalidatepicker/dist/jalalidatepicker.min.js"></script>
```

### استفاده دستی از dist

می‌توانید فایل‌های آماده را از پوشه `dist` بردارید:

```text
dist/jalalidatepicker.min.css
dist/jalalidatepicker.min.js
```

## شروع سریع

سند HTML را با `<!doctype html>` شروع کنید. در حالت قدیمی مرورگر (Quirks Mode) ممکن است در WebKit ارتفاع تقویم بیش از صفحه شود.

به input مورد نظر attribute زیر را اضافه کنید:

```html
<input data-jdp>
```

بعد از بارگذاری فایل JS، تقویم را فعال کنید. اگر `startWatch` را در `<head>` و پیش از ایجاد `document.body` اجرا کنید، اتصال رویدادها تا `DOMContentLoaded` به تعویق می‌افتد:

```html
<script>
 jalaliDatepicker.startWatch();
</script>
```

از این لحظه هر input که با selector پیش‌فرض `input[data-jdp]` match شود، هنگام focus شدن datepicker را نمایش می‌دهد.

## API عمومی

بعد از اضافه کردن فایل JS، یک object سراسری به نام `jalaliDatepicker` ساخته می‌شود:

```js
jalaliDatepicker.startWatch(options);
jalaliDatepicker.show(input);
jalaliDatepicker.hide();
jalaliDatepicker.updateOptions(options);
```

| متد | توضیح |
| --- | --- |
| `startWatch(options)` | فعال‌سازی datepicker روی inputهای مطابق `selector` |
| `show(input)` | نمایش دستی datepicker برای یک `HTMLInputElement` |
| `hide()` | بستن datepicker فعلی |
| `updateOptions(options)` | فقط گزینه‌های ارسالی را تغییر می‌دهد. گزینه‌هایی که روی `"attr"` تنظیم شده‌اند همچنان از هر input جداگانه خوانده می‌شوند، مگر اینکه صریحاً تغییرشان دهید. |

تقویم بین همهٔ ورودی‌ها مشترک است. `startWatch` را یک بار اجرا کنید؛ ورودی‌های جدید هم هنگام فوکوس شناسایی می‌شوند. برای نمایش دستی، ابتدا `startWatch({ autoShow: false })` و سپس `show(input)` را فراخوانی کنید. `hide()` حتی بلافاصله پس از `show()` تقویم را می‌بندد.

در ابتدای هر بار رسم تقویم، `minDate` و `maxDate` یک بار خوانده می‌شوند. هنگام ثبت انتخاب هم محدودیت‌های فعلی بررسی می‌شوند. اگر شروع بازه دیگر مجاز نباشد، انتخاب معتبر بعدی بازهٔ تازه‌ای را آغاز می‌کند. در حالت `multiple` فقط تاریخ‌های مجاز باقی می‌مانند. برای نمایش فوری تغییرات فیلد مرجع، `show(input)` را دوباره فراخوانی کنید.

تاریخ پیش‌فرض «امروز» و گزینه‌های وابسته به `"today"` هنگام باز کردن تقویم و استفاده از دکمهٔ «امروز» از ساعت محلی دستگاه خوانده می‌شوند. اگر خودتان تاریخ `today` را تعیین کنید، همان تاریخ ثابت می‌ماند.

### استفاده در پنجرهٔ محاوره‌ای

هنگام باز شدن تقویم، نزدیک‌ترین `dialog[open]` یا `[aria-modal="true"]` میزبان تقویم و لایهٔ پس‌زمینه می‌شود تا منوهای تاریخ و زمان داخل پنجره فوکوس بگیرند. برای ورودی عادی، میزبان `body` است. اگر بین چند پنجره جابه‌جا می‌شوید، `container` را تعیین نکنید. برای انتخاب میزبان ثابت، یک عنصر یا selector مثل `container: "#myModal"` بدهید. حتی `container: "body"` هم تشخیص خودکار را غیرفعال می‌کند.

### استفاده در TypeScript

بستهٔ npm شامل `dist/jalalidatepicker.d.ts` است. در کد مرورگر، با بارگذاری بسته، API روی `window` در دسترس است:

```ts
import "@majidh1/jalalidatepicker";
import type { JalaliDatePickerOptions } from "@majidh1/jalalidatepicker";

const options: JalaliDatePickerOptions = { minDate: "attr" };
window.jalaliDatepicker.startWatch(options);
```

## مثال‌ها

### انتخاب تاریخ

```html
<input data-jdp>

<script>
 jalaliDatepicker.startWatch();
</script>
```

### انتخاب تاریخ و زمان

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

### فقط زمان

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

### محدود کردن بازه تاریخ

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

### خواندن محدودیت‌ها از attribute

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

### ذخیره مقدار میلادی در input دیگر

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

اگر کاربر `1403/01/01` را انتخاب کند، مقدار target به صورت `2024-03-20` نوشته می‌شود.

### انتخاب بازه تاریخ

```html
<input data-jdp>

<script>
 jalaliDatepicker.startWatch({
  mode: "range",
  rangeSeparator: " - "
 });
</script>
```

با انتخاب `1403/01/01` و `1403/01/05` مقدار input برابر `1403/01/01 - 1403/01/05` می‌شود.
اولین کلیک ابتدای بازه را می‌نویسد. با حرکت نشانگر روی روزهای قبل یا بعد، پیش‌نمایش بازه را بدون تغییر مقدار ورودی می‌بینید. با کلیک دوم دو تاریخ مرتب می‌شوند؛ انتخاب مجدد همان روز یک بازهٔ یک‌روزه می‌سازد. کلیک سوم بازهٔ تازه‌ای را شروع می‌کند.

### انتخاب چند تاریخ

```html
<input data-jdp>

<script>
 jalaliDatepicker.startWatch({
  mode: "multiple",
  multipleSeparator: ", "
 });
</script>
```

تاریخ‌های انتخاب‌شده مرتب می‌شوند و به صورت لیست جداشده نوشته می‌شوند، مثلا `1403/01/01, 1403/01/05`.
با انتخاب دوبارهٔ یک تاریخ، آن تاریخ حذف می‌شود. در `range` و `multiple` فقط تاریخ ثبت می‌شود.

در هر دو حالت، ارقام فارسی، عربی و انگلیسی پذیرفته می‌شوند. هنگام خواندن مقدار اولیه، تاریخ‌های نامعتبر یا خارج از محدودهٔ `minDate` و `maxDate` نادیده گرفته می‌شوند. متن ورودی تا انتخاب بعدی کاربر تغییر نمی‌کند.

### تعیین حالت انتخاب برای هر input

```html
<input data-jdp data-jdp-mode="range">
<input data-jdp data-jdp-mode="multiple">

<script>
 jalaliDatepicker.startWatch({
  mode: "attr"
 });
</script>
```

وقتی `mode` برابر `"attr"` باشد، هر input حالت انتخاب خودش را از `data-jdp-mode` می‌خواند. مقدارهای معتبر: `single`، `range` و `multiple`.

### سفارشی‌سازی روزها با `dayRendering`

هر خانه یک کپی مستقل از `dayOptions` دریافت می‌کند. می‌توانید همان شیء را تغییر دهید یا فقط فیلدهای تغییرکرده را برگردانید.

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

این تابع برای هر خانه، از جمله روزهای ماه قبل و بعد (`inBeforeMonth` و `inAfterMonth`)، اجرا می‌شود. `input` ورودی فعال است. شنبه `0` و جمعه `6` است. برای حفظ کلاس‌های تقویم، نام کلاس جدید را با نقطه به `className` اضافه کنید. `isHoliday` ظاهر روز و `isValid` امکان انتخاب آن را کنترل می‌کند. دکمهٔ «امروز» فقط `minDate` و `maxDate` را بررسی می‌کند؛ برای اعمال محدودیت سفارشی روی همهٔ راه‌های انتخاب، دکمه را با `showTodayBtn: false` پنهان کنید و مقدار فرم را هم بررسی کنید.

## Options

| کلید | مقدار پیش‌فرض | توضیح |
| --- | --- | --- |
| `date` | `true` | فعال بودن انتخاب تاریخ |
| `time` | `false` | فعال بودن انتخاب زمان |
| `hasSecond` | `true` | نمایش dropdown ثانیه در حالت زمان. با مقدار `"attr"` از `data-jdp-has-second` هر input خوانده می‌شود |
| `initDate` | مقدار input یا امروز | تاریخ شروع نمایش تقویم، در محدودهٔ مجاز. مقدار آن می‌تواند object، `"today"` یا `"attr"` باشد. اگر ویژگی `data-jdp-init-date` موجود نباشد، در حالت `"attr"` از مقدار input یا امروز استفاده می‌شود. |
| `initTime` | زمان محلی با ثانیهٔ صفر | برای ورودی خالی یا تاریخ معتبر بدون ساعت، یک شیء `{ hour, minute, second }` یا رشته‌ای در قالب زمان تنظیم‌شده مثل `"09:15:30"` بدهید. زمان معتبر داخل ورودی، حتی نیمه‌شب، اولویت دارد. |
| `minDate` | `undefined` | حداقل تاریخ مجاز. می‌تواند object، مقدار `"today"` یا `"attr"` باشد |
| `maxDate` | `undefined` | حداکثر تاریخ مجاز. می‌تواند object، مقدار `"today"` یا `"attr"` باشد |
| `minTime` | `undefined` | حداقل زمان مجاز. می‌تواند object یا `"attr"` باشد |
| `maxTime` | `undefined` | حداکثر زمان مجاز. می‌تواند object یا `"attr"` باشد |
| `today` | تاریخ سیستم | تاریخ امروز برای highlight و دکمه امروز |
| `selector` | `"input[data-jdp]"` | selector مربوط به نمایش خودکار |
| `container` | خودکار | نزدیک‌ترین پنجرهٔ محاوره‌ای یا `body`؛ عنصر یا selector صریح اولویت دارد. |
| `zIndex` | `1000` | z-index datepicker |
| `autoShow` | `true` | نمایش خودکار هنگام focus روی inputهای مطابق selector |
| `autoHide` | `true` | بستن خودکار هنگام کلیک بیرون از datepicker و input |
| `autoReadOnlyInput` | وابسته به موبایل بودن مرورگر | با فعال بودن این گزینه، `readonly` پس از بسته شدن تقویم هم روی ورودی می‌ماند. |
| `hideAfterChange` | `true` | بستن پس از انتخاب روز در حالت تکی، تکمیل بازه یا پاک کردن مقدار. در حالت چندتاریخی انتخاب روز تقویم را نمی‌بندد. |
| `hideAfterChangeWithTime` | `false` | در حالت تکی با زمان، برای بسته شدن پس از تغییر، این گزینه و `hideAfterChange` باید هر دو فعال باشند. |
| `changeMonthRotateYear` | `false` | چرخش سال هنگام رفتن از ماه ۱۲ به ۱ یا برعکس |
| `showTodayBtn` | `true` | نمایش دکمه امروز |
| `showEmptyBtn` | `true` | نمایش دکمه خالی/پاک کردن |
| `showCloseBtn` | وابسته به موبایل بودن مرورگر | نمایش دکمه بستن |
| `showSelectTimeBtnAlways` | `false` | نمایش همیشگی دکمه انتخاب در حالت فقط زمان |
| `useDropdownYears` | `true` | استفاده از dropdown برای سال. نام قدیمی `useDropDownYears` هم برای سازگاری پشتیبانی می‌شود |
| `position` | `"left"` | محل قرارگیری نسبت به input. مقدارهای مجاز: `"left"`, `"right"`, `"center"` |
| `topSpace` | `0` | فاصله datepicker از input وقتی زیر input است |
| `bottomSpace` | `0` | فاصله datepicker از input وقتی بالای input است |
| `overflowSpace` | `-10` | فاصله مجاز از لبه پنجره هنگام جلوگیری از خروج از صفحه |
| `minuteIncrement` | `1` | گام دقیقه برای نمایش و ثبت زمان، حتی هنگام تغییر روز |
| `hourIncrement` | `1` | گام ساعت برای نمایش و ثبت زمان، حتی هنگام تغییر روز |
| `mode` | `"single"` | حالت انتخاب تاریخ. مقدارهای مجاز: `"single"`, `"range"`, `"multiple"`, `"attr"`. هنگام انتخاب بازه یا چند تاریخ، حتی با `time: true` فقط تقویم نمایش داده می‌شود. |
| `rangeSeparator` | `" - "` | جداکننده تاریخ شروع و پایان در حالت range |
| `multipleSeparator` | `", "` | جداکننده تاریخ‌ها در حالت multiple |
| `persianDigits` | `false` | نمایش ارقام فارسی در تقویم و منوهای زمان. مقدار input با ارقام انگلیسی نوشته می‌شود. |
| `days` | `["ش", "ی", "د", "س", "چ", "پ", "ج"]` | نام روزهای هفته |
| `months` | نام ماه‌های فارسی | نام ماه‌ها در dropdown ماه |
| `separatorChars` | object | جداکننده‌های تاریخ/زمان و target |
| `targetValueInput` | `undefined` | selector یا `HTMLInputElement` برای نوشتن مقدار تبدیل‌شده. با `"attr"` از `data-jdp-target-value-input` خوانده می‌شود |
| `targetValueType` | `undefined` | اگر `"gregorian"` باشد مقدار target به میلادی تبدیل می‌شود. با `"attr"` از `data-jdp-target-value-type` خوانده می‌شود |
| `plusHtml` | SVG داخلی | HTML دکمه افزایش سال/ماه |
| `minusHtml` | SVG داخلی | HTML دکمه کاهش سال/ماه |
| `dayRendering` | `undefined` | callback برای تغییر وضعیت یا ظاهر روزها |

### گام ساعت و دقیقه

گام‌ها از اولین گزینهٔ مجاز هر منو شروع می‌شوند. اگر زمان اولیه بین دو گزینه باشد، گزینهٔ قبلی نمایش داده و هنگام انتخاب ثبت می‌شود. مثلاً با `minuteIncrement: 15`، زمان `09:07` به `09:00` می‌رسد. اگر حداقل زمان `09:05` باشد، گزینه‌های دقیقه در ساعت ۹ از `05` شروع می‌شوند و `09:07` به `09:05` می‌رسد.

### ساختار object تاریخ و زمان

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

### تنظیم `separatorChars`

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

## Attributeهای input

برای خواندن مقادیر از ویژگی‌های HTML، گزینهٔ متناظر را روی `"attr"` بگذارید. `data-jdp`، `data-jdp-only-date` و `data-jdp-only-time` با حضورشان روی عنصر عمل می‌کنند. دو ویژگی `only` را هم‌زمان نگذارید.

| Attribute | توضیح |
| --- | --- |
| `data-jdp` | فعال کردن datepicker برای input |
| `data-jdp-init-date` | تاریخ اولیه input |
| `data-jdp-min-date` | حداقل تاریخ مجاز |
| `data-jdp-max-date` | حداکثر تاریخ مجاز |
| `data-jdp-min-time` | حداقل زمان مجاز |
| `data-jdp-max-time` | حداکثر زمان مجاز |
| `data-jdp-only-date` | فقط انتخاب تاریخ برای این input |
| `data-jdp-only-time` | فقط انتخاب زمان برای این input |
| `data-jdp-has-second` | نمایش یا عدم نمایش ثانیه برای این input وقتی `hasSecond: "attr"` باشد. برای حذف ثانیه مقدار `"false"` بگذارید |
| `data-jdp-mode` | حالت انتخاب برای این input وقتی `mode: "attr"` باشد. مقدارهای معتبر: `single`، `range`، `multiple` |
| `data-jdp-target-value-input` | selector مربوط به input مقصد |
| `data-jdp-target-value-type` | نوع مقدار مقصد، مثل `gregorian` |

ویژگی‌های تاریخ اولیه و محدودیت تاریخ یا زمان می‌توانند به ورودی دیگری ارجاع دهند. مثلاً برای محدود کردن پایان بازه به تاریخ شروع، هنگام بازشدن فیلد دوم مقدار `#start` خوانده می‌شود:

```html
<input id="start" data-jdp>
<input data-jdp data-jdp-min-date="#start">
<script>
 jalaliDatepicker.startWatch({ minDate: "attr" });
</script>
```

مثال با تنظیمات جداگانهٔ هر ورودی:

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

## Eventها

هنگام انتخاب یا پاک کردن مقدار، ابتدا فیلد اصلی و همهٔ فیلدهای مقصد (`targetValueInput`) به‌روز می‌شوند. سپس رویدادهای زیر به‌ترتیب روی فیلد اصلی اجرا می‌شوند. بنابراین داخل رویداد `change` می‌توانید مقدار جدید میلادی را مستقیماً از فیلد مقصد بخوانید.

- `jdp:change`
- `change`
- `input`

مثال:

```js
document.querySelector("input[data-jdp]").addEventListener("jdp:change", function (event) {
 console.log(event.target.value);
});
```

## فرمت مقدارها

تقویم ارقام انگلیسی، فارسی و عربی را می‌خواند. ماه، روز و اجزای زمان باید دورقمی باشند. در بازهٔ ۱۳۰۰ تا ۱۵۰۰ همهٔ روزها با تقویم فارسی `Intl` تطبیق داده شده‌اند. در سال‌های دورتر، تبدیل تاریخ در بعضی مرزهای سال اختلاف دارد.

فرمت پیش‌فرض تاریخ:

```text
1403/01/09
```

فرمت پیش‌فرض زمان:

```text
13:05:00
```

فرمت پیش‌فرض تاریخ و زمان:

```text
1403/01/09 13:05:00
```

اگر `hasSecond: false` باشد، زمان بدون ثانیه نوشته می‌شود:

```text
13:05
```

ساعت باید بین `00` و `23` و دقیقه و ثانیه بین `00` و `59` باشند. برای نمونه `23:59:59` معتبر است؛ `24:00:00`، `12:60:00` و `99:99:99` نامعتبرند. هنگام باز کردن تقویم، اگر زمان واردشده نامعتبر باشد، بخش تاریخ معتبر حفظ می‌شود و منوها از ساعت محلی با ثانیهٔ صفر و با رعایت حدود و گام‌ها شروع می‌شوند. متن ورودی تا انتخاب یا پاک کردن تغییر نمی‌کند. اگر کاربر مستقیماً تایپ می‌کند، پیش از ارسال فرم هم اعتبار مقدار را بررسی کنید.

محدودیت‌های زمانی نامعتبر در ویژگی‌های HTML نادیده گرفته می‌شوند. نمونهٔ بازهٔ مجاز بدون ثانیه:

```html
<input data-jdp data-jdp-only-time data-jdp-min-time="09:00" data-jdp-max-time="17:30">
<script>
 jalaliDatepicker.startWatch({
  hasSecond: false, minTime: "attr", maxTime: "attr", minuteIncrement: 15
 });
</script>
```

## نمونه‌ها

- [نمونه html-js](https://codesandbox.io/p/sandbox/jalalidatepicker-js-753tph)
- [نمونه Modulejs](https://codesandbox.io/p/sandbox/jalalidatepicker-js-module-r8jxyj)
- [نمونه React](https://codesandbox.io/p/sandbox/jalalidatepicker-react-s9tsrk)
- [نمونه Angular](https://codesandbox.io/p/devbox/jalalidatepicker-angular-2hzzg9)
- [نمونه Vue](https://codesandbox.io/p/devbox/jalalidatepicker-vue-x2gpj7)
- [نمونه Modal](https://codesandbox.io/p/sandbox/2spjyv)
- [CodePen collection](https://codepen.io/collection/wajWMo)

## توسعه و build

برای توسعه با Babel 8 از Node.js 22.18 به بالا در شاخهٔ ۲۲ یا Node.js 24.11 به بالا استفاده کنید. اجرای تقویم در مرورگر به Node.js نیاز ندارد:

```shell
npm ci
```

اجرای محیط توسعه:

```shell
npm run dev
```

تست سریع، حالت توسعه و گزارش پوشش (هر دستور مستقل است):

```shell
npm test
npm run test:watch
npm run test:coverage
```

برای بررسی کامل، مرورگرها را یک بار پس از نصب یا تغییر نسخهٔ Playwright نصب کنید. دستور `verify` شامل lint، بررسی نوع، تست قواعد انتشار، پوشش، ساخت و تست بستهٔ npm در سه مرورگر است:

```shell
npx playwright install --only-shell chromium firefox webkit
npm run verify
```

[راهنمای تست و رفع خطا](TESTING.md) · [گزارش ارزیابی](TEST-REPORT.md)

ساخت خروجی production:

```shell
npm run build
```

خروجی‌های اصلی در پوشه `dist` ساخته می‌شوند:

```text
dist/jalalidatepicker.css
dist/jalalidatepicker.d.ts
dist/jalalidatepicker.js
dist/jalalidatepicker.min.css
dist/jalalidatepicker.min.js
```

## لینک‌ها

- [English documentation](/README-en.md)
- [تاریخچه تغییرات](/ChangeLog.md)
- [نمونه‌ها](/Sample.md)
- [راهنمای مشارکت](/CONTRIBUTING.md)

</div>

