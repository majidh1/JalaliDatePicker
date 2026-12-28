function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
(function (_window$navigator) {
  "use strict";

  var isUndefined = function isUndefined(value) {
    return typeof value === "undefined";
  };
  var isFunction = function isFunction(value) {
    return typeof value === "function";
  };
  var isString = function isString(value) {
    return typeof value === "string";
  };
  var isObject = function isObject(value) {
    return value !== null && typeof value === "object";
  };
  var clone = function clone(value) {
    return JSON.parse(JSON.stringify(value));
  };
  var isNotObjectOrIsEmptyObject = function isNotObjectOrIsEmptyObject(obj) {
    if (!isObject(obj)) {
      return true;
    }
    try {
      return JSON.stringify(obj) === "{}";
    } catch (e) {
      return false;
    }
  };
  var _extend = function extend(target, source) {
    for (var key in source) {
      if (source.hasOwnProperty(key)) {
        var sourceValue = source[key];
        var targetValue = target[key];
        if (sourceValue && typeof sourceValue === "object" && !Array.isArray(sourceValue)) {
          target[key] = _extend(targetValue && typeof targetValue === "object" ? targetValue : {}, sourceValue);
        } else {
          target[key] = sourceValue;
        }
      }
    }
    return target;
  };
  var mod = function mod(a, b) {
    return window.Math.abs(a - b * window.Math.floor(a / b));
  };
  var addLeadingZero = function addLeadingZero(value, length) {
    if (length === void 0) {
      length = 2;
    }
    if (isUndefined(value)) {
      return value;
    }
    var str = String(Math.abs(value));
    var i = str.length;
    var result = "";
    if (value < 0) {
      result += "-";
    }
    while (i < length) {
      i += 1;
      result += "0";
    }
    return result + str;
  };
  var isLeapYear = function isLeapYear(jy) {
    function div(a, b) {
      return ~~(a / b);
    }
    var breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
    var bl = breaks.length;
    var jump = 0;
    var jp = breaks[0];
    var leap;
    for (var i = 1; i < bl; i += 1) {
      var jm = breaks[i];
      jump = jm - jp;
      if (jy < jm) break;
      jp = jm;
    }
    var n = jy - jp;
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return leap === 0;
  };
  var toJalali = function toJalali(gy, gm, gd) {
    var jy;
    var days;
    var gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    if (gy > 1600) {
      jy = 979;
      gy -= 1600;
    } else {
      jy = 0;
      gy -= 621;
    }
    var gy2 = gm > 2 ? gy + 1 : gy;
    days = 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) - 80 + gd + gdm[gm - 1];
    jy += 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    var jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
    var jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
    return {
      year: jy,
      month: jm,
      day: jd
    };
  };
  var jalaliToday = function jalaliToday() {
    var date = /* @__PURE__ */new Date();
    var gy = date.getFullYear();
    var gm = date.getMonth() + 1;
    var gd = date.getDate();
    return toJalali(gy, gm, gd);
  };
  var getWeekDay = function getWeekDay(year, month, day) {
    var getDays = function getDays(_month, _day) {
      if (_month < 8) return (_month - 1) * 31 + _day;
      return 6 * 31 + (_month - 7) * 30 + _day;
    };
    var getDiffDays = function getDiffDays(year1, month1, day1, year2, month2, day2) {
      var diffDays = getDays(month2, day2) - getDays(month1, day1);
      var y1 = year1 < year2 ? year1 : year2;
      var y2 = year1 < year2 ? year2 : year1;
      for (var y = y1; y < y2; y++) {
        if (isLeapYear(y)) diffDays += year1 < year2 ? 366 : -366;else diffDays += year1 < year2 ? 365 : -365;
      }
      return diffDays;
    };
    return mod(getDiffDays(1392, 3, 25, year, month, day), 7);
  };
  var getDaysInMonth = function getDaysInMonth(year, month) {
    return [0, 31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, isLeapYear(year) ? 30 : 29][month];
  };
  var toGregorian = function toGregorian(jy, jm, jd) {
    var gy = jy <= 979 ? 621 : 1600;
    jy -= jy <= 979 ? 0 : 979;
    var days = 365 * jy + Math.floor(jy / 33) * 8 + Math.floor((jy % 33 + 3) / 4) + 78 + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
    gy += 400 * Math.floor(days / 146097);
    days %= 146097;
    if (days > 36524) {
      gy += 100 * Math.floor(--days / 36524);
      days %= 36524;
      if (days >= 365) days++;
    }
    gy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      gy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    var gd = days + 1;
    var sal_a = [0, 31, gy % 4 === 0 && gy % 100 !== 0 || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    var gm;
    for (gm = 0; gm < 13; gm++) {
      var v = sal_a[gm];
      if (gd <= v) break;
      gd -= v;
    }
    return {
      year: gy,
      month: gm,
      day: gd
    };
  };
  var getDateNumber = function getDateNumber(date) {
    return date.year * 1e4 + date.month * 100 + date.day;
  };
  var isMultiDateMode = function isMultiDateMode(jdp) {
    return jdp.options.date && (jdp.options.mode === "range" || jdp.options.mode === "multiple");
  };
  var normalizeDigits = function normalizeDigits(value) {
    return value.replace(/[۰-۹]/g, function (digit) {
      return String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit));
    }).replace(/[٠-٩]/g, function (digit) {
      return String("٠١٢٣٤٥٦٧٨٩".indexOf(digit));
    });
  };
  var isValidYear = function isValidYear(year) {
    return !isNaN(year) && year >= 1e3 && year <= 1999;
  };
  var isValidMonth = function isValidMonth(month) {
    return !isNaN(month) && month >= 1 && month <= 12;
  };
  var escapeRegex = function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  };
  var getDateStringLength = function getDateStringLength(jdp) {
    return 8 + jdp.options.separatorChars.date.length * 2;
  };
  var hasValidPartLengths = function hasValidPartLengths(parts, lengths) {
    if (parts.length !== lengths.length) return false;
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].length !== lengths[i] || !/^\d+$/.test(parts[i])) return false;
    }
    return true;
  };
  var getFallbackTime = function getFallbackTime(jdp) {
    if (jdp._initTime) return jdp._initTime;
    if (jdp.options.initTime && typeof jdp.options.initTime === "object") return jdp.options.initTime;
    return {
      hour: 0,
      minute: 0,
      second: 0
    };
  };
  var readDateBounds = function readDateBounds(jdp) {
    return jdp.options.date ? {
      minDate: jdp.options.minDate,
      maxDate: jdp.options.maxDate
    } : {};
  };
  var normalizeMinMaxDate = function normalizeMinMaxDate(jdp, dateObj, updateObj, bounds) {
    if (bounds === void 0) {
      bounds = jdp.options;
    }
    var fallbackDate = jdp._initDate || jdp.today;
    var _dateObj = _extends({}, fallbackDate, dateObj, updateObj);
    var _bounds = bounds,
      minDate = _bounds.minDate,
      maxDate = _bounds.maxDate;
    var year = isValidYear(_dateObj.year) ? _dateObj.year : fallbackDate.year;
    var month = isValidMonth(_dateObj.month) ? _dateObj.month : fallbackDate.month;
    var day = !isNaN(_dateObj.day) && _dateObj.day >= 1 ? _dateObj.day : fallbackDate.day;
    var daysInMonth = getDaysInMonth(year, month);
    if (day > daysInMonth) {
      day = daysInMonth;
    }
    var normalizedDate = {
      year: year,
      month: month,
      day: day
    };
    if (minDate && getDateNumber(normalizedDate) < getDateNumber(minDate)) return _extends({}, minDate);
    if (maxDate && getDateNumber(normalizedDate) > getDateNumber(maxDate)) return _extends({}, maxDate);
    return normalizedDate;
  };
  var getTimePartRange = function getTimePartRange(jdp, time, part) {
    var _getLimit, _getLimit2;
    var _jdp$options = jdp.options,
      minTime = _jdp$options.minTime,
      maxTime = _jdp$options.maxTime,
      hourIncrement = _jdp$options.hourIncrement,
      minuteIncrement = _jdp$options.minuteIncrement;
    var getLimit = function getLimit(limit) {
      if (!limit) return;
      if (part !== "hour" && time.hour !== limit.hour) return;
      if (part === "second" && time.minute !== limit.minute) return;
      return limit[part];
    };
    var increment = part === "hour" ? hourIncrement : part === "minute" ? minuteIncrement : 1;
    return {
      min: (_getLimit = getLimit(minTime)) != null ? _getLimit : 0,
      max: (_getLimit2 = getLimit(maxTime)) != null ? _getLimit2 : part === "hour" ? 23 : 59,
      step: increment > 0 && increment % 1 === 0 ? increment : 1
    };
  };
  var normalizeMinMaxTime = function normalizeMinMaxTime(jdp, timeObj, updateObj) {
    var fallback = getFallbackTime(jdp);
    var time = _extends({}, fallback, timeObj, updateObj);
    var normalize = function normalize(part) {
      var _getTimePartRange = getTimePartRange(jdp, time, part),
        min = _getTimePartRange.min,
        max = _getTimePartRange.max,
        step = _getTimePartRange.step;
      var value = time[part];
      var valid = value >= 0 && value <= (part === "hour" ? 23 : 59) ? value : fallback[part];
      var bounded = Math.max(min, Math.min(max, valid));
      return min + Math.floor((bounded - min) / step) * step;
    };
    time.hour = normalize("hour");
    time.minute = normalize("minute");
    return {
      hour: time.hour,
      minute: time.minute,
      second: normalize("second")
    };
  };
  var getValidYears = function getValidYears(initYear, bounds) {
    var _bounds$minDate, _bounds$maxDate;
    function rnd(val) {
      return Math.round(val / 100) * 100;
    }
    var min = ((_bounds$minDate = bounds.minDate) == null ? void 0 : _bounds$minDate.year) || rnd(initYear - 200);
    var max = ((_bounds$maxDate = bounds.maxDate) == null ? void 0 : _bounds$maxDate.year) || rnd(initYear + 200);
    return {
      min: min,
      max: max
    };
  };
  var getValidMonths = function getValidMonths(initYear, _ref) {
    var minDate = _ref.minDate,
      maxDate = _ref.maxDate;
    var months = [];
    var start = 1;
    var finish = 12;
    if (initYear === (minDate == null ? void 0 : minDate.year)) {
      start = minDate.month;
      if (initYear === (maxDate == null ? void 0 : maxDate.year)) {
        finish = maxDate.month;
      }
    } else if (initYear === (maxDate == null ? void 0 : maxDate.year)) {
      start = 1;
      finish = maxDate.month;
    }
    for (var i = start; i <= finish; i++) {
      months.push(i);
    }
    return months;
  };
  var isValidDate = function isValidDate(_ref2, value) {
    var minDate = _ref2.minDate,
      maxDate = _ref2.maxDate;
    var date = getDateNumber(value);
    var maxDateNumber = date;
    var minDateNumber = date;
    if (!isNotObjectOrIsEmptyObject(minDate)) {
      minDateNumber = getDateNumber(minDate);
    }
    if (!isNotObjectOrIsEmptyObject(maxDate)) {
      maxDateNumber = getDateNumber(maxDate);
    }
    return date <= maxDateNumber && date >= minDateNumber;
  };
  var isValidValueString = function isValidValueString(jdp, str) {
    if (!str) {
      return false;
    }
    var sepOpt = jdp.options.separatorChars;
    var dateSeparator = escapeRegex(sepOpt.date);
    var timeSeparator = escapeRegex(sepOpt.time);
    var betweenSeparator = escapeRegex(sepOpt.between);
    var datePattern = jdp.options.date ? "\\d{4}" + dateSeparator + "\\d{2}" + dateSeparator + "\\d{2}" : "";
    var timePattern = jdp.options.time ? "\\d{2}" + timeSeparator + "\\d{2}" + (jdp.options.hasSecond ? timeSeparator + "\\d{2}" : "") : "";
    var regex = new RegExp("^" + datePattern + (datePattern && timePattern ? betweenSeparator : "") + timePattern + "$");
    return regex.test(normalizeDigits(str)) && (!jdp.options.date || isValidDateString(jdp, str)) && (!jdp.options.time || isValidTimeString(jdp, str));
  };
  var getDatePartsFromString = function getDatePartsFromString(jdp, str) {
    if (!jdp.options.date) return [];
    return normalizeDigits(str.slice(0, getDateStringLength(jdp))).split(jdp.options.separatorChars.date);
  };
  var getTimePartsFromString = function getTimePartsFromString(jdp, str) {
    var sepOpt = jdp.options.separatorChars;
    if (jdp.options.date) {
      var timeStart = getDateStringLength(jdp) + sepOpt.between.length;
      return jdp.options.time && str.length > timeStart ? normalizeDigits(str.slice(timeStart)).split(sepOpt.time) : [];
    }
    return normalizeDigits(str).split(sepOpt.time);
  };
  var isValidTimeParts = function isValidTimeParts(parts, hasSecond) {
    return hasValidPartLengths(parts, hasSecond ? [2, 2, 2] : [2, 2]) && Number(parts[0]) < 24 && Number(parts[1]) < 60 && (!hasSecond || Number(parts[2]) < 60);
  };
  var parseTimeOption = function parseTimeOption(jdp, value) {
    if (isValidTimeString(jdp, value)) return getValueObjectFromString(jdp, value);
    var parts = normalizeDigits(value).split(jdp.options.separatorChars.time);
    if (!isValidTimeParts(parts, jdp.options.hasSecond)) return;
    return {
      hour: Number(parts[0]),
      minute: Number(parts[1]),
      second: Number(parts[2]) || 0
    };
  };
  var getValueObjectFromString = function getValueObjectFromString(jdp, str) {
    var date = getDatePartsFromString(jdp, str);
    var time = getTimePartsFromString(jdp, str);
    return {
      year: parseInt(date[0], 10),
      month: parseInt(date[1], 10),
      day: parseInt(date[2], 10),
      hour: parseInt(time[0], 10) || 0,
      minute: parseInt(time[1], 10) || 0,
      second: parseInt(time[2], 10) || 0
    };
  };
  var getDateValueStringFromValueObjectWithSep = function getDateValueStringFromValueObjectWithSep(jdp, obj, forTarget) {
    var opt = jdp.options;
    var separatorChars = opt.separatorChars;
    var date = forTarget ? separatorChars.targetDate : separatorChars.date;
    var time = forTarget ? separatorChars.targetTime : separatorChars.time;
    var between = forTarget ? separatorChars.targetBetween : separatorChars.between;
    var dateStr = opt.date ? "" + obj.year + date + addLeadingZero(obj.month) + date + addLeadingZero(obj.day) : "";
    var timeStr = opt.time ? "" + addLeadingZero(obj.hour) + time + addLeadingZero(obj.minute) + (opt.hasSecond ? time + addLeadingZero(obj.second) : "") : "";
    var betweenStr = dateStr && timeStr ? between : "";
    return dateStr + betweenStr + timeStr;
  };
  var getDateOnlyValueStringWithSep = function getDateOnlyValueStringWithSep(jdp, obj, forTarget) {
    var dateSeparator = forTarget ? jdp.options.separatorChars.targetDate : jdp.options.separatorChars.date;
    return "" + obj.year + dateSeparator + addLeadingZero(obj.month) + dateSeparator + addLeadingZero(obj.day);
  };
  var getValueStringFromValueObject = function getValueStringFromValueObject(jdp, obj) {
    return getDateValueStringFromValueObjectWithSep(jdp, obj);
  };
  var areSameDates = function areSameDates(firstDate, secondDate) {
    return getDateNumber(firstDate) === getDateNumber(secondDate);
  };
  var sortDates = function sortDates(dates) {
    return dates.slice().sort(function (firstDate, secondDate) {
      var firstDateNumber = getDateNumber(firstDate);
      var secondDateNumber = getDateNumber(secondDate);
      if (firstDateNumber < secondDateNumber) return -1;
      if (firstDateNumber > secondDateNumber) return 1;
      return 0;
    });
  };
  var isDateInRange = function isDateInRange(date, startDate, endDate) {
    var dateNumber = getDateNumber(date);
    var sortedDates = sortDates([startDate, endDate]);
    return dateNumber > getDateNumber(sortedDates[0]) && dateNumber < getDateNumber(sortedDates[1]);
  };
  var getDateSelectionValueString = function getDateSelectionValueString(jdp, selectedDates, forTarget) {
    if (!selectedDates.length) return "";
    var mode = jdp.options.mode || "single";
    var dates = mode === "range" ? sortDates(selectedDates).slice(0, 2) : selectedDates;
    var separator = mode === "range" ? jdp.options.rangeSeparator : jdp.options.multipleSeparator;
    return dates.map(function (date) {
      return getDateOnlyValueStringWithSep(jdp, date, forTarget);
    }).join(separator);
  };
  var getSelectedDatesFromString = function getSelectedDatesFromString(jdp, value, bounds) {
    if (bounds === void 0) {
      bounds = readDateBounds(jdp);
    }
    var mode = jdp.options.mode || "single";
    if (!value || mode === "single") return [];
    var separator = mode === "range" ? jdp.options.rangeSeparator : jdp.options.multipleSeparator;
    var dateParts = value.split(separator);
    var selectedDates = [];
    for (var i = 0; i < dateParts.length; i++) {
      var dateValue = dateParts[i].trim();
      var date = parseDateOnly(jdp, dateValue);
      if (date && isValidDate(bounds, date)) selectedDates.push(date);
    }
    return mode === "range" ? sortDates(selectedDates).slice(0, 2) : selectedDates;
  };
  var parseDate = function parseDate(jdp, str) {
    if (!str) return;
    var parts = getDatePartsFromString(jdp, str);
    if (!hasValidPartLengths(parts, [4, 2, 2])) return;
    var _parts$map = parts.map(Number),
      year = _parts$map[0],
      month = _parts$map[1],
      day = _parts$map[2];
    if (!isValidYear(year) || !isValidMonth(month) || day < 1 || day > getDaysInMonth(year, month)) return;
    return {
      year: year,
      month: month,
      day: day
    };
  };
  var isValidDateString = function isValidDateString(jdp, str) {
    return !!parseDate(jdp, str);
  };
  var parseDateOnly = function parseDateOnly(jdp, str) {
    return str.length === getDateStringLength(jdp) ? parseDate(jdp, str) : void 0;
  };
  var isValidTimeString = function isValidTimeString(jdp, str) {
    if (!str) {
      return false;
    }
    return isValidTimeParts(getTimePartsFromString(jdp, str), jdp.options.hasSecond);
  };
  var getConvertedValue = function getConvertedValue(jdp) {
    var _jdp$input;
    var value = (_jdp$input = jdp.input) == null ? void 0 : _jdp$input.value;
    if (!value) {
      return "";
    }
    if (jdp.options.targetValueType) {
      if (isMultiDateMode(jdp)) {
        var selectedDates = getSelectedDatesFromString(jdp, value);
        if (jdp.options.targetValueType === "gregorian") {
          var gregorianDates = selectedDates.map(function (date) {
            return _extend(date, toGregorian(date.year, date.month, date.day));
          });
          return getDateSelectionValueString(jdp, gregorianDates, true);
        }
        return value;
      }
      var normalValue = getValueObjectFromString(jdp, value);
      if (jdp.options.targetValueType === "gregorian") {
        var gregorianValue = toGregorian(normalValue.year, normalValue.month, normalValue.day);
        return getDateValueStringFromValueObjectWithSep(jdp, _extend(normalValue, gregorianValue), true);
      }
    }
    return value;
  };
  var NAMESPACE = "jdp";
  var DIV_NAMESPACE = "div." + NAMESPACE;
  var CONTAINER_ELEMENT_QUERY = NAMESPACE + "-container";
  var OVERLAY_ELEMENT_QUERY = NAMESPACE + "-overlay";
  var YEARS_ELEMENT_QUERY = DIV_NAMESPACE + "-years";
  var YEAR_ELEMENT_QUERY = DIV_NAMESPACE + "-year";
  var MONTHS_ELEMENT_QUERY = DIV_NAMESPACE + "-months";
  var MONTH_ELEMENT_QUERY = DIV_NAMESPACE + "-month";
  var DAYS_ELEMENT_QUERY = DIV_NAMESPACE + "-days";
  var DAYS_HEADER_ELEMENT_QUERY = DIV_NAMESPACE + "-days-header";
  var DAY_ELEMENT_QUERY = DIV_NAMESPACE + "-day";
  var DAY_NOT_IN_MONTH_ELEMENT_QUERY = DIV_NAMESPACE + "-day.not-in-month";
  var DAY_DISABLED_ELEMENT_QUERY = DIV_NAMESPACE + "-day.disabled-day";
  var DAY_DISABLED_NOT_IN_MONTH_ELEMENT_QUERY = DAY_NOT_IN_MONTH_ELEMENT_QUERY + ".disabled-day";
  var DAY_NAME_ELEMENT_QUERY = DIV_NAMESPACE + "-day-name";
  var PLUS_ICON_ELEMENT_QUERY = DIV_NAMESPACE + "-icon-plus";
  var MINUS_ICON_ELEMENT_QUERY = DIV_NAMESPACE + "-icon-minus";
  var FOOTER_ELEMENT_QUERY = DIV_NAMESPACE + "-footer";
  var TODAY_BUTTON_ELEMENT_QUERY = DIV_NAMESPACE + "-btn-today";
  var EMPTY_BUTTON_ELEMENT_QUERY = DIV_NAMESPACE + "-btn-empty";
  var CLOSE_BUTTON_ELEMENT_QUERY = DIV_NAMESPACE + "-btn-close";
  var FOOTER_TIME_ELEMENT_QUERY = DIV_NAMESPACE + "-time-container";
  var TIME_DROPDOWN_PARENT_ELEMENT_QUERY = DIV_NAMESPACE + "-time";
  var SELECTED_CLASS_NAME = "selected";
  var TODAY_CLASS_NAME = "today";
  var LAST_WEEK_CLASS_NAME = "last-week";
  var DISABLE_CLASS_NAME = "not-in-range";
  var HOLIDAY_CLASS_NAME = "holiday-day";
  var RANGE_START_CLASS_NAME = "range-start";
  var RANGE_END_CLASS_NAME = "range-end";
  var IN_RANGE_CLASS_NAME = "in-range";
  var EVENT_CHANGE_INPUT_STR = NAMESPACE + ":change";
  var EVENT_CHANGE_MONTH_DROPDOWN_STR = "change";
  var EVENT_CHANGE_TIME_DROPDOWN_STR = EVENT_CHANGE_MONTH_DROPDOWN_STR;
  var EVENT_CHANGE_YEAR_INPUT_STR = "keyup change";
  var EVENT_CLICK_STR = "click";
  var EVENT_FOCUS_STR = "focusin";
  var EVENT_KEYDOWN_STR = "keydown";
  var MIN_MAX_TODAY_SETTING = "today";
  var OPTION_ATTR_SETTING = "attr";
  var DATA_JDP = "data-jdp-";
  var INIT_DATE_ATTR_NAME = DATA_JDP + "init-date";
  var MAX_DATE_ATTR_NAME = DATA_JDP + "max-date";
  var MIN_DATE_ATTR_NAME = DATA_JDP + "min-date";
  var MAX_TIME_ATTR_NAME = DATA_JDP + "max-time";
  var MIN_TIME_ATTR_NAME = DATA_JDP + "min-time";
  var TARGET_VALUE_INPUT_ATTR_NAME = DATA_JDP + "target-value-input";
  var TARGET_VALUE_TYPE_ATTR_NAME = DATA_JDP + "target-value-type";
  var MODE_ATTR_NAME = DATA_JDP + "mode";
  var HAS_SECOND_ATTR_NAME = DATA_JDP + "has-second";
  var ONLY_DATE_ATTR_SETTING_MAX_ATTR_NAME = DATA_JDP + "only-date";
  var ONLY_TIME_ATTR_SETTING_MAX_ATTR_NAME = DATA_JDP + "only-time";
  var DEFAULT_DAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
  var DEFAULT_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
  var DEFAULT_SEPARATOR_CHARS = {
    date: "/",
    between: " ",
    time: ":",
    targetDate: "-",
    targetBetween: " ",
    targetTime: ":"
  };
  var TODAY_DATE_OPTION_NAMES = ["initDate", "minDate", "maxDate"];
  var ATTR_OPTION_NAMES = {
    initDate: INIT_DATE_ATTR_NAME,
    minDate: MIN_DATE_ATTR_NAME,
    maxDate: MAX_DATE_ATTR_NAME,
    minTime: MIN_TIME_ATTR_NAME,
    maxTime: MAX_TIME_ATTR_NAME,
    targetValueInput: TARGET_VALUE_INPUT_ATTR_NAME,
    targetValueType: TARGET_VALUE_TYPE_ATTR_NAME,
    mode: MODE_ATTR_NAME,
    hasSecond: HAS_SECOND_ATTR_NAME
  };
  var TIME_ATTR_OPTION_NAMES = ["minTime", "maxTime"];
  var SELECTION_MODE_NAMES = ["single", "range", "multiple"];
  var DEFAULT_RANGE_SEPARATOR = " - ";
  var DEFAULT_MULTIPLE_SEPARATOR = ", ";
  var DEFAULT_PLUS_HTML = '<svg viewBox="0 0 1024 1024"><g><path d="M810 554h-256v256h-84v-256h-256v-84h256v-256h84v256h256v84z"></path></g></svg>';
  var DEFAULT_MINUS_HTML = '<svg viewBox="0 0 1024 1024"><g><path d="M810 554h-596v-84h596v84z"></path></g></svg>';
  var STYLE_VISIBILITY_VISIBLE = "visible";
  var STYLE_VISIBILITY_HIDDEN = "hidden";
  var STYLE_DISPLAY_BLOCK = "block";
  var STYLE_DISPLAY_HIDDEN = "none";
  var STYLE_POSITION_FIXED = "fixed";
  var isConnected = function isConnected(element) {
    var _element$isConnected;
    return !!element && ((_element$isConnected = element.isConnected) != null ? _element$isConnected : document.documentElement.contains(element));
  };
  var getModalOrBody = function getModalOrBody(input) {
    var selector = 'dialog[open], [aria-modal="true"]';
    if (input.closest) return input.closest(selector) || document.body;
    for (var parent = input.parentElement; parent; parent = parent.parentElement) {
      if (parent.matches(selector)) return parent;
    }
    return document.body;
  };
  var _getScrollParent = function getScrollParent(node) {
    if (["html", "body", "#document"].indexOf((node.nodeName || "").toLowerCase()) >= 0) {
      return window;
    }
    if (node instanceof HTMLElement) {
      var _window$getComputedSt = window.getComputedStyle(node),
        overflow = _window$getComputedSt.overflow,
        overflowX = _window$getComputedSt.overflowX,
        overflowY = _window$getComputedSt.overflowY;
      if (/auto|scroll|overlay/.test(overflow + overflowY + overflowX)) {
        return node;
      }
    }
    return _getScrollParent(node.parentNode);
  };
  var getEventTarget = function getEventTarget(event) {
    try {
      if (isFunction(event.composedPath)) {
        return event.composedPath()[0];
      }
      return event.target;
    } catch (error) {
      return event.target;
    }
  };
  var containsDom = function containsDom(parent, event) {
    var path = event.path || event.composedPath && event.composedPath() || false;
    if (!path) {
      return parent.outerHTML.indexOf(event.target.outerHTML) > -1;
    }
    return path.indexOf(parent) !== -1;
  };
  var createEvent = function createEvent(name) {
    var e = document.createEvent("Event");
    e.initEvent(name, true, true);
    return e;
  };
  var triggerEvent = function triggerEvent(elm, event) {
    if (!elm) return;
    elm.dispatchEvent(createEvent(event));
    {
      elm.dispatchEvent(createEvent("change"));
      elm.dispatchEvent(createEvent("input"));
    }
  };
  var addListenerMulti = function addListenerMulti(element, eventNames, listener) {
    var events = eventNames.split(" ");
    for (var i = 0, iLen = events.length; i < iLen; i++) {
      element.addEventListener(events[i], listener, false);
    }
  };
  var setInnerHTML = function setInnerHTML(element, html) {
    element.innerHTML = html;
  };
  var resolveParent = function resolveParent(parent) {
    if (!isString(parent)) return parent;
    var element = document.querySelector(parent);
    if (!element) throw new Error("Parent element not found: " + parent);
    return element;
  };
  var createElement = function createElement(tag, parent, eventNames, event, content, contentMode) {
    if (contentMode === void 0) {
      contentMode = "text";
    }
    var splits = tag.split(".");
    tag = splits.shift() || "div";
    var className = splits;
    var element = window.document.createElement(tag);
    resolveParent(parent).appendChild(element);
    if (className.length) {
      element.className = className.join(" ");
    }
    if (eventNames && event) {
      addListenerMulti(element, eventNames, event);
    }
    if (!isUndefined(content)) {
      if (contentMode === "html") {
        setInnerHTML(element, content);
      } else {
        element.textContent = content;
      }
    }
    return element;
  };
  var toPersianDigitsIfNeeded = function toPersianDigitsIfNeeded(data, convert) {
    if (convert) return data.toString().replace(/\d/g, function (d) {
      return "۰۱۲۳۴۵۶۷۸۹"[parseInt(d, 10)];
    });
    return data;
  };
  var getSelectedTimePart = function getSelectedTimePart(event) {
    return Number(event.target.value);
  };
  var timeDropdownRender = function timeDropdownRender(jdp, timePickerContainer, type) {
    var container = createElement(TIME_DROPDOWN_PARENT_ELEMENT_QUERY, timePickerContainer);
    var dropdownContainer = createElement("select", container, EVENT_CHANGE_TIME_DROPDOWN_STR, function (event) {
      var _jdp$setValue;
      jdp.setValue((_jdp$setValue = {}, _jdp$setValue[type] = getSelectedTimePart(event), _jdp$setValue));
    });
    dropdownContainer.tabIndex = -1;
    var _getTimePartRange2 = getTimePartRange(jdp, jdp.initTime, type),
      min = _getTimePartRange2.min,
      max = _getTimePartRange2.max,
      step = _getTimePartRange2.step;
    for (var i = min; i <= max; i += step) {
      var currentItem = addLeadingZero(i);
      var optionElement = createElement("option", dropdownContainer);
      optionElement.value = currentItem;
      optionElement.text = toPersianDigitsIfNeeded(currentItem, jdp.options.persianDigits).toString();
      optionElement.selected = i === jdp.initTime[type];
    }
  };
  var renderTimePicker = function renderTimePicker(jdp) {
    var elementQuery = FOOTER_TIME_ELEMENT_QUERY + (jdp.options.time && !jdp.options.date ? ".jdp-only-time" : "");
    var timePickerContainer = createElement(elementQuery, jdp.dpContainer);
    if (jdp.options.hasSecond) {
      timeDropdownRender(jdp, timePickerContainer, "second");
    }
    timeDropdownRender(jdp, timePickerContainer, "minute");
    timeDropdownRender(jdp, timePickerContainer, "hour");
  };
  var getLastWeekClassIfNecessary = function getLastWeekClassIfNecessary(dayOfWeek) {
    return dayOfWeek === 6 ? "." + LAST_WEEK_CLASS_NAME + "." + HOLIDAY_CLASS_NAME : "";
  };
  var getDateFromDayOptions = function getDateFromDayOptions(dayOptions) {
    return {
      year: dayOptions.year,
      month: dayOptions.month,
      day: dayOptions.day
    };
  };
  var getSelectionClassName = function getSelectionClassName(jdp, dayOptions) {
    var dayDate = getDateFromDayOptions(dayOptions);
    var mode = jdp.options.mode || "single";
    if (mode === "single") {
      return jdp.inputValue.day === dayOptions.day && jdp.inputValue.year === dayOptions.year && jdp.inputValue.month === dayOptions.month ? "." + SELECTED_CLASS_NAME : "";
    }
    if (mode === "multiple") {
      for (var i = 0; i < jdp.selectedDates.length; i++) {
        if (areSameDates(dayDate, jdp.selectedDates[i])) return "." + SELECTED_CLASS_NAME;
      }
      return "";
    }
    if (!jdp.selectedDates.length) return "";
    if (areSameDates(dayDate, jdp.selectedDates[0])) return "." + SELECTED_CLASS_NAME + "." + RANGE_START_CLASS_NAME;
    if (jdp.selectedDates.length === 2 && areSameDates(dayDate, jdp.selectedDates[1])) return "." + SELECTED_CLASS_NAME + "." + RANGE_END_CLASS_NAME;
    if (jdp.selectedDates.length === 2 && isDateInRange(dayDate, jdp.selectedDates[0], jdp.selectedDates[1])) return "." + IN_RANGE_CLASS_NAME;
    return "";
  };
  var createElementPlusMinus = function createElementPlusMinus(jdp, container, isYear, mode, bounds) {
    var isPlus = mode === "PLUS";
    var className = "";
    var elementQuery = isPlus ? PLUS_ICON_ELEMENT_QUERY : MINUS_ICON_ELEMENT_QUERY;
    var limit = isPlus ? bounds.maxDate : bounds.minDate;
    var html = isPlus ? jdp.options.plusHtml : jdp.options.minusHtml;
    var event = function event() {
      if (isYear) {
        if (isPlus) jdp.increaseYear();else jdp.decreaseYear();
      } else {
        if (isPlus) jdp.increaseMonth();else jdp.decreaseMonth();
      }
    };
    if ((limit == null ? void 0 : limit.year) === jdp.initDate.year && (isYear || limit.month === jdp.initDate.month)) className = DISABLE_CLASS_NAME;
    createElement(elementQuery + "." + className, container, EVENT_CLICK_STR, event, html, "html");
  };
  var getInputValue = function getInputValue(event) {
    return event.target.value;
  };
  var renderYear = function renderYear(jdp, bounds) {
    var _jdp$options$useDropd;
    var yearsContainer = createElement(YEARS_ELEMENT_QUERY, jdp.dpContainer);
    createElementPlusMinus(jdp, yearsContainer, true, "PLUS", bounds);
    var yearContainer = createElement(YEAR_ELEMENT_QUERY, yearsContainer);
    createElementPlusMinus(jdp, yearsContainer, true, "MINUS", bounds);
    var useDropdownYears = (_jdp$options$useDropd = jdp.options.useDropdownYears) != null ? _jdp$options$useDropd : jdp.options.useDropDownYears;
    var yearInputTagName = useDropdownYears ? "select" : "input";
    var yearInput = createElement(yearInputTagName, yearContainer, EVENT_CHANGE_YEAR_INPUT_STR, function (event) {
      var year = Number(getInputValue(event));
      if (year < 1e3 || year > 2e3) return;
      jdp.yearChange(year);
    });
    if (useDropdownYears) {
      yearInput.setAttribute("tabindex", "-1");
      var validYears = getValidYears(jdp.initDate.year, bounds);
      for (var i = validYears.min; i <= validYears.max; i++) {
        var optionElement = createElement("option", yearInput);
        optionElement.value = i.toString();
        optionElement.text = toPersianDigitsIfNeeded(i, jdp.options.persianDigits).toString();
        optionElement.selected = i === jdp.initDate.year;
      }
    } else {
      yearInput.tabIndex = -1;
      yearInput.value = jdp.initDate.year.toString();
      yearInput.type = "number";
    }
  };
  var renderMonths = function renderMonths(jdp, bounds) {
    var monthsContainer = createElement(MONTHS_ELEMENT_QUERY, jdp.dpContainer);
    createElementPlusMinus(jdp, monthsContainer, false, "PLUS", bounds);
    var monthContainer = createElement(MONTH_ELEMENT_QUERY, monthsContainer);
    createElementPlusMinus(jdp, monthsContainer, false, "MINUS", bounds);
    var monthDropdownContainer = createElement("select", monthContainer, EVENT_CHANGE_MONTH_DROPDOWN_STR, function (event) {
      jdp.monthChange(Number(getInputValue(event)));
    });
    monthDropdownContainer.tabIndex = -1;
    var months = getValidMonths(jdp.initDate.year, bounds);
    var monthsName = jdp.options.months;
    for (var i = 0; i < months.length; i++) {
      var optionElement = createElement("option", monthDropdownContainer);
      optionElement.value = months[i].toString();
      optionElement.text = toPersianDigitsIfNeeded(monthsName[months[i] - 1], jdp.options.persianDigits).toString();
      optionElement.selected = months[i] === jdp.initDate.month;
    }
  };
  var renderDays = function renderDays(jdp, bounds) {
    var daysHeaderContainer = createElement(DAYS_HEADER_ELEMENT_QUERY, jdp.dpContainer);
    var daysContainer = createElement(DAYS_ELEMENT_QUERY, jdp.dpContainer);
    for (var i = 0; i < 7; i++) {
      createElement(DAY_NAME_ELEMENT_QUERY + getLastWeekClassIfNecessary(i), daysHeaderContainer, void 0, void 0, toPersianDigitsIfNeeded(jdp.options.days[i], jdp.options.persianDigits).toString());
    }
    var setDefaultOptions = function setDefaultOptions(opt) {
      if (!opt.day || opt.inBeforeMonth) {
        opt.day = 1;
      } else {
        opt.day += 1;
      }
      opt.inBeforeMonth = false;
      opt.inAfterMonth = false;
      opt.isValid = false;
      opt.isHoliday = false;
      opt.isHollyDay = false;
      opt.className = "";
      opt.year = jdp.initDate.year;
      opt.month = jdp.initDate.month;
      opt.weekDay = getWeekDay(opt.year, opt.month, opt.day);
      return opt;
    };
    var dayOptions = setDefaultOptions({});
    var daysInMonth = getDaysInMonth(dayOptions.year, dayOptions.month);
    var startWeekDayInMonth = dayOptions.weekDay;
    var maxDaysInCalendar = 7 * Math.ceil((startWeekDayInMonth + daysInMonth) / 7) - 1;
    var beforeMonthNumber = dayOptions.month === 1 ? 12 : dayOptions.month - 1;
    var afterMonthNumber = dayOptions.month === 12 ? 1 : dayOptions.month + 1;
    var beforeMonthYearNumber = beforeMonthNumber === 12 ? dayOptions.year - 1 : dayOptions.year;
    var afterMonthYearNumber = afterMonthNumber === 1 ? dayOptions.year + 1 : dayOptions.year;
    var beforeMonthDays = dayOptions.month === 1 ? getDaysInMonth(dayOptions.year - 1, beforeMonthNumber) : getDaysInMonth(dayOptions.year, beforeMonthNumber);
    var beforeDayInMonth = beforeMonthDays - startWeekDayInMonth;
    var afterDayInMonth = 0;
    var _loop = function _loop() {
      dayOptions.inBeforeMonth = dayOptions.day <= startWeekDayInMonth && _i < startWeekDayInMonth;
      dayOptions.inAfterMonth = _i >= daysInMonth + startWeekDayInMonth;
      if (dayOptions.inBeforeMonth || dayOptions.inAfterMonth) {
        if (dayOptions.inBeforeMonth) {
          beforeDayInMonth++;
          dayOptions.day = beforeDayInMonth;
          dayOptions.year = beforeMonthYearNumber;
          dayOptions.month = beforeMonthNumber;
        } else {
          afterDayInMonth++;
          dayOptions.day = afterDayInMonth;
          dayOptions.year = afterMonthYearNumber;
          dayOptions.month = afterMonthNumber;
        }
        dayOptions.weekDay = getWeekDay(dayOptions.year, dayOptions.month, dayOptions.day);
      }
      dayOptions.isValid = isValidDate(bounds, dayOptions);
      dayOptions.className = getLastWeekClassIfNecessary(getWeekDay(dayOptions.year, dayOptions.month, dayOptions.day));
      dayOptions.className += getSelectionClassName(jdp, dayOptions);
      if (jdp.today.day === dayOptions.day && jdp.today.year === dayOptions.year && jdp.today.month === dayOptions.month) {
        dayOptions.className += "." + TODAY_CLASS_NAME;
      }
      var cell = _extends({}, dayOptions);
      if (isFunction(jdp.options.dayRendering)) {
        var changes = jdp.options.dayRendering(cell, jdp.input);
        if (changes && changes !== cell) _extend(cell, changes);
      }
      if (cell.isHoliday || cell.isHollyDay) {
        cell.className += "." + HOLIDAY_CLASS_NAME;
      }
      var query = cell.isValid ? DAY_ELEMENT_QUERY : DAY_DISABLED_ELEMENT_QUERY;
      if (cell.inBeforeMonth || cell.inAfterMonth) {
        query = DAY_NOT_IN_MONTH_ELEMENT_QUERY;
        if (!cell.isValid) {
          query = DAY_DISABLED_NOT_IN_MONTH_ELEMENT_QUERY;
        }
      }
      var dayContainer = createElement(query + cell.className, daysContainer, void 0, void 0, toPersianDigitsIfNeeded(cell.day, jdp.options.persianDigits).toString());
      dayContainer.day = cell.day;
      dayContainer.month = cell.month;
      dayContainer.year = cell.year;
      if (cell.isValid) {
        dayContainer.addEventListener(EVENT_CLICK_STR, function () {
          jdp.setValue({
            year: dayContainer.year,
            month: dayContainer.month,
            day: dayContainer.day
          });
        });
      }
      setDefaultOptions(dayOptions);
    };
    for (var _i = 0; _i <= maxDaysInCalendar; _i++) {
      _loop();
    }
  };
  var renderDatePicker = function renderDatePicker(jdp, bounds) {
    renderYear(jdp, bounds);
    renderMonths(jdp, bounds);
    renderDays(jdp, bounds);
  };
  var renderFooter = function renderFooter(jdp, bounds) {
    var _jdp$input2;
    var footerContainer = createElement(FOOTER_ELEMENT_QUERY, jdp.dpContainer, void 0, void 0, void 0);
    if (jdp.options.showTodayBtn && jdp.options.date) {
      var isActiveToday = isValidDate(bounds, jdp.today);
      createElement(TODAY_BUTTON_ELEMENT_QUERY + (isActiveToday ? "" : ".disabled-btn"), footerContainer, EVENT_CLICK_STR, function () {
        if (isActiveToday) jdp.setValue(jdp.today);
      }, "امروز");
    }
    if (!jdp.options.date && jdp.options.time && (!((_jdp$input2 = jdp.input) != null && _jdp$input2.value) || !!jdp.options.showSelectTimeBtnAlways)) {
      createElement(TODAY_BUTTON_ELEMENT_QUERY, footerContainer, EVENT_CLICK_STR, function () {
        jdp.setValue(jdp.initTime);
        jdp.hide();
      }, "انتخاب");
    }
    if (jdp.options.showEmptyBtn) {
      createElement(EMPTY_BUTTON_ELEMENT_QUERY, footerContainer, EVENT_CLICK_STR, function () {
        jdp.cleanValue();
        if (jdp.options.hideAfterChange) jdp.hide();
      }, "خالی");
    }
    if (jdp.options.showCloseBtn) {
      createElement(CLOSE_BUTTON_ELEMENT_QUERY, footerContainer, EVENT_CLICK_STR, function () {
        jdp.hide();
      }, "بستن");
    }
  };
  var render = function render(jdp, bounds) {
    setInnerHTML(jdp.dpContainer, "");
    if (jdp.options.date) {
      renderDatePicker(jdp, bounds);
    }
    if (jdp.options.time && !isMultiDateMode(jdp)) {
      renderTimePicker(jdp);
    }
    renderFooter(jdp, bounds);
  };
  var isMobile = /iphone|ipod|android|ie|blackberry|fennec/.test((_window$navigator = window.navigator) == null || (_window$navigator = _window$navigator.userAgent) == null ? void 0 : _window$navigator.toLowerCase());
  var normalizeSelectionMode = function normalizeSelectionMode(mode) {
    return mode && SELECTION_MODE_NAMES.indexOf(mode) > -1 ? mode : "single";
  };
  var normalizeBooleanAttr = function normalizeBooleanAttr(value, defaultValue) {
    if (value === null || value === void 0 || value === "") return defaultValue;
    return value !== "false";
  };
  var normalizeOptions = function normalizeOptions(externalOptions, internalOptions, jdp) {
    var setDefaultValue = function setDefaultValue(propertyName, defaultValue) {
      var _ref3, _externalOptions$prop;
      internalOptions[propertyName] = (_ref3 = (_externalOptions$prop = externalOptions[propertyName]) != null ? _externalOptions$prop : internalOptions[propertyName]) != null ? _ref3 : defaultValue;
    };
    var getDateOrTimeDefaultFromAttr = function getDateOrTimeDefaultFromAttr(attrName, isTime) {
      var _jdp$input3;
      var attrVal = (_jdp$input3 = jdp.input) == null ? void 0 : _jdp$input3.getAttribute(attrName);
      if (!isTime && attrVal === MIN_MAX_TODAY_SETTING) return clone(jdp.today);
      if (!isString(attrVal)) return {};
      try {
        attrVal = document.querySelector(attrVal).value;
      } catch (_unused) {}
      if (isTime) return parseTimeOption(jdp, attrVal) || {};
      if (isValidDateString(jdp, attrVal)) return getValueObjectFromString(jdp, attrVal);
      return {};
    };
    var getAttrGetter = function getAttrGetter(propertyName) {
      if (propertyName === "targetValueInput") return function () {
        var _jdp$input4;
        return (_jdp$input4 = jdp.input) == null ? void 0 : _jdp$input4.getAttribute(TARGET_VALUE_INPUT_ATTR_NAME);
      };
      if (propertyName === "targetValueType") return function () {
        var _jdp$input5;
        return (_jdp$input5 = jdp.input) == null ? void 0 : _jdp$input5.getAttribute(TARGET_VALUE_TYPE_ATTR_NAME);
      };
      if (propertyName === "mode") return function () {
        var _jdp$input6;
        return normalizeSelectionMode((_jdp$input6 = jdp.input) == null ? void 0 : _jdp$input6.getAttribute(MODE_ATTR_NAME));
      };
      if (propertyName === "hasSecond") return function () {
        var _jdp$input7;
        return normalizeBooleanAttr((_jdp$input7 = jdp.input) == null ? void 0 : _jdp$input7.getAttribute(ATTR_OPTION_NAMES.hasSecond), true);
      };
      var attrName = ATTR_OPTION_NAMES[propertyName];
      var isTime = TIME_ATTR_OPTION_NAMES.indexOf(propertyName) > -1;
      return function () {
        return getDateOrTimeDefaultFromAttr(attrName, isTime);
      };
    };
    var setInputOption = function setInputOption(name, defaultValue) {
      var _externalOptions$name;
      var previous = Object.getOwnPropertyDescriptor(internalOptions, name);
      if (externalOptions[name] === void 0 && (previous != null && previous.get || (previous == null ? void 0 : previous.value) !== void 0)) return;
      var value = (_externalOptions$name = externalOptions[name]) != null ? _externalOptions$name : defaultValue;
      var get;
      if (name === "date" || name === "time") {
        var only = name === "date" ? ONLY_DATE_ATTR_SETTING_MAX_ATTR_NAME : ONLY_TIME_ATTR_SETTING_MAX_ATTR_NAME;
        var other = name === "date" ? ONLY_TIME_ATTR_SETTING_MAX_ATTR_NAME : ONLY_DATE_ATTR_SETTING_MAX_ATTR_NAME;
        get = function get() {
          var _jdp$input8, _jdp$input9;
          return !((_jdp$input8 = jdp.input) != null && _jdp$input8.hasAttribute(other)) && (value || !!((_jdp$input9 = jdp.input) != null && _jdp$input9.hasAttribute(only)));
        };
      } else if (value === OPTION_ATTR_SETTING) {
        get = getAttrGetter(name);
      } else if (value === MIN_MAX_TODAY_SETTING && TODAY_DATE_OPTION_NAMES.indexOf(name) !== -1) {
        get = function get() {
          return internalOptions.today;
        };
      }
      Object.defineProperty(internalOptions, name, _extends({
        configurable: true,
        enumerable: true
      }, get ? {
        get: get
      } : {
        value: value,
        writable: true
      }));
    };
    setDefaultValue("container", "");
    setDefaultValue("selector", "input[data-jdp]");
    setDefaultValue("zIndex", 1e3);
    setDefaultValue("autoShow", true);
    setDefaultValue("autoHide", true);
    setDefaultValue("autoReadOnlyInput", isMobile);
    setDefaultValue("topSpace", 0);
    setDefaultValue("bottomSpace", 0);
    setDefaultValue("overflowSpace", -10);
    setDefaultValue("hideAfterChange", true);
    setDefaultValue("hideAfterChangeWithTime", false);
    setDefaultValue("changeMonthRotateYear", false);
    setDefaultValue("showTodayBtn", true);
    setDefaultValue("showEmptyBtn", true);
    setDefaultValue("showCloseBtn", isMobile);
    setDefaultValue("showSelectTimeBtnAlways", false);
    setDefaultValue("days", DEFAULT_DAYS);
    setDefaultValue("months", DEFAULT_MONTHS);
    setDefaultValue("separatorChars", DEFAULT_SEPARATOR_CHARS);
    setDefaultValue("persianDigits", false);
    setDefaultValue("plusHtml", DEFAULT_PLUS_HTML);
    setDefaultValue("minusHtml", DEFAULT_MINUS_HTML);
    if (externalOptions.useDropDownYears !== void 0 && externalOptions.useDropdownYears === void 0) {
      internalOptions.useDropdownYears = externalOptions.useDropDownYears;
    }
    setDefaultValue("useDropdownYears", true);
    internalOptions.useDropDownYears = internalOptions.useDropdownYears;
    setDefaultValue("today", jalaliToday());
    setDefaultValue("position", "left");
    setDefaultValue("minuteIncrement", 1);
    setDefaultValue("hourIncrement", 1);
    setDefaultValue("rangeSeparator", DEFAULT_RANGE_SEPARATOR);
    setDefaultValue("multipleSeparator", DEFAULT_MULTIPLE_SEPARATOR);
    if (isFunction(externalOptions.dayRendering)) internalOptions.dayRendering = externalOptions.dayRendering;
    if (externalOptions.initTime && externalOptions.initTime !== MIN_MAX_TODAY_SETTING && externalOptions.initTime !== OPTION_ATTR_SETTING) {
      internalOptions.initTime = externalOptions.initTime;
    }
    setInputOption("time", false);
    setInputOption("date", true);
    setInputOption("initDate");
    setInputOption("minDate");
    setInputOption("maxDate");
    setInputOption("minTime");
    setInputOption("maxTime");
    setInputOption("targetValueInput");
    setInputOption("targetValueType");
    setInputOption("mode", "single");
    setInputOption("hasSecond", true);
  };
  var JalaliDatePickerInternalOptions = /*#__PURE__*/function () {
    function JalaliDatePickerInternalOptions(externalOptions, jdp) {
      this.container = void 0;
      this.selector = void 0;
      this.zIndex = void 0;
      this.autoShow = void 0;
      this.autoHide = void 0;
      this.autoReadOnlyInput = void 0;
      this.topSpace = void 0;
      this.bottomSpace = void 0;
      this.overflowSpace = void 0;
      this.hideAfterChange = void 0;
      this.hideAfterChangeWithTime = void 0;
      this.changeMonthRotateYear = void 0;
      this.showTodayBtn = void 0;
      this.showEmptyBtn = void 0;
      this.showCloseBtn = void 0;
      this.showSelectTimeBtnAlways = void 0;
      this.dayRendering = void 0;
      this.minDate = void 0;
      this.maxDate = void 0;
      this.initDate = void 0;
      this.minTime = void 0;
      this.maxTime = void 0;
      this.initTime = void 0;
      this.date = void 0;
      this.time = void 0;
      this.today = void 0;
      this.hasSecond = void 0;
      this.targetValueInput = void 0;
      this.targetValueType = void 0;
      this.days = void 0;
      this.months = void 0;
      this.separatorChars = void 0;
      this.persianDigits = void 0;
      this.plusHtml = void 0;
      this.minusHtml = void 0;
      this.useDropdownYears = void 0;
      /**
       * @deprecated change to useDropdownYears
       */
      this.useDropDownYears = void 0;
      this.position = void 0;
      this.minuteIncrement = void 0;
      this.hourIncrement = void 0;
      this.mode = void 0;
      this.rangeSeparator = void 0;
      this.multipleSeparator = void 0;
      normalizeOptions(externalOptions || {}, this, jdp);
    }
    var _proto = JalaliDatePickerInternalOptions.prototype;
    _proto.update = function update(externalOptions, jdp) {
      normalizeOptions(externalOptions || {}, this, jdp);
    };
    return JalaliDatePickerInternalOptions;
  }();
  var openingTimer;
  var jalaliDatepicker = {
    init: function init(options) {
      this.updateOptions(options);
      if (document.body) watch();else document.addEventListener("DOMContentLoaded", watch);
    },
    updateOptions: function updateOptions(options) {
      if (!(this.options instanceof JalaliDatePickerInternalOptions)) {
        this.options = new JalaliDatePickerInternalOptions(options, this);
      } else {
        this.options.update(options, this);
      }
      applyZIndex();
    },
    options: {},
    input: null,
    isTransitioning: false,
    get dpContainer() {
      if (!isConnected(this._dpContainer)) {
        this._dpContainer = createElement(CONTAINER_ELEMENT_QUERY, this.options.container || document.body);
        this._dpContainer.setAttribute("tabindex", "-1");
      }
      if (!isConnected(this.overlayElement)) {
        this.overlayElement = createElement(OVERLAY_ELEMENT_QUERY, this.options.container || document.body);
      }
      applyZIndex();
      return this._dpContainer;
    },
    get today() {
      return this.options.today || jalaliToday();
    },
    get inputValue() {
      var _this$input;
      var inputValue = ((_this$input = this.input) == null ? void 0 : _this$input.value) || "";
      if (isValidValueString(this, inputValue)) {
        return getValueObjectFromString(this, inputValue);
      }
      if (isValidDateString(this, inputValue)) {
        return getValueObjectFromString(this, inputValue);
      }
      return {};
    },
    get initDate() {
      return this._initDate || this.today;
    },
    get initTime() {
      if (this._initTime) {
        return this._initTime;
      }
      this._initTime = normalizeMinMaxTime(this, getInitialTime(this));
      return this._initTime;
    },
    _draw: function _draw(bounds) {
      if (bounds === void 0) {
        bounds = readDateBounds(this);
      }
      if (this.options.date && !this._initDate) {
        this._initDate = normalizeMinMaxDate(this, getInitialDate(this), void 0, bounds);
      }
      render(this, bounds);
    },
    show: function show(input) {
      var _this = this;
      var host = this.options.container ? resolveParent(this.options.container) : getModalOrBody(input);
      clearTimeout(openingTimer);
      resetCurrentInputState(this);
      this.input = input;
      var picker = this.dpContainer;
      if (picker.parentElement !== host) host.appendChild(picker);
      if (this.overlayElement && this.overlayElement.parentElement !== host) host.appendChild(this.overlayElement);
      var bounds = readDateBounds(this);
      setSelectedDatesFromInput(this, bounds);
      this._draw(bounds);
      setReadOnly(input, this.options);
      this.isTransitioning = true;
      setPickerVisibility(this, true);
      openingTimer = setTimeout(function () {
        openingTimer = void 0;
        _this.isShow = true;
        _this.isTransitioning = false;
      }, 300);
      this.setPosition();
      setScrollOnParent(input);
      document.addEventListener(EVENT_KEYDOWN_STR, handleEscKey);
    },
    hide: function hide() {
      clearTimeout(openingTimer);
      openingTimer = void 0;
      this.isTransitioning = false;
      setPickerVisibility(this, false);
      this.isShow = false;
      removeScrollOnParent();
      document.removeEventListener(EVENT_KEYDOWN_STR, handleEscKey);
    },
    setPosition: function setPosition() {
      var panel = this._dpContainer;
      if (!this.input || !isConnected(panel) || panel.style.visibility !== STYLE_VISIBILITY_VISIBLE) {
        return;
      }
      var inputBounds = this.input.getBoundingClientRect();
      var inputHeight = inputBounds.height;
      var left = inputBounds.left;
      var top = inputBounds.top + inputHeight;
      if (this.options.topSpace) top += this.options.topSpace;
      var windowWidth = window.document.body.offsetWidth;
      var dpContainerWidth = panel.offsetWidth;
      var dpContainerHeight = panel.offsetHeight;
      var position = this.options.position;
      if (position === "right") {
        left = left + inputBounds.width - dpContainerWidth;
      } else if (position === "center") {
        left = left + inputBounds.width / 2 - dpContainerWidth / 2;
      }
      if (left + dpContainerWidth >= windowWidth) {
        left -= left + dpContainerWidth - (windowWidth + (this.options.overflowSpace || 0));
      }
      if (left < 0) {
        left = 0;
      }
      if (top - inputHeight >= dpContainerHeight && top + dpContainerHeight >= window.innerHeight) {
        top -= dpContainerHeight + inputHeight + (this.options.bottomSpace || 0) + (this.options.topSpace || 0);
      }
      var overlay = this.overlayElement;
      if (overlay) {
        overlay.style.marginLeft = overlay.style.marginTop = "";
        if (panel.parentElement !== document.body) {
          var origin = overlay.getBoundingClientRect();
          overlay.style.marginLeft = -origin.left + "px";
          overlay.style.marginTop = -origin.top + "px";
        }
        panel.style.marginLeft = overlay.style.marginLeft;
        panel.style.marginTop = overlay.style.marginTop;
      }
      panel.style.position = STYLE_POSITION_FIXED;
      panel.style.left = left + "px";
      panel.style.top = top + "px";
    },
    setValue: function setValue(objValue) {
      if (isMultiDateMode(this)) {
        if (isDateValue(objValue)) setDateSelectionValue(this, objValue);
        return;
      }
      var selectedDate = isDateValue(objValue) ? objValue : this.inputValue;
      var date = this.options.date ? normalizeMinMaxDate(this, this.initDate, selectedDate) : {};
      var time = this.options.time ? normalizeMinMaxTime(this, this.initTime, objValue) : {};
      this._initTime = null;
      writeInputValue(this, getValueStringFromValueObject(this, _extends({}, date, time)));
      if (this.options.hideAfterChange && (!this.options.time || this.options.hideAfterChangeWithTime)) {
        this.hide();
      } else {
        this._draw();
      }
    },
    cleanValue: function cleanValue() {
      this.selectedDates = [];
      writeInputValue(this, "");
    },
    setTargetValue: function setTargetValue() {
      if (!this.options.targetValueInput) return;
      var targetInputList = this.options.targetValueInput instanceof HTMLElement ? [this.options.targetValueInput] : document.querySelectorAll(this.options.targetValueInput);
      if (!targetInputList || !targetInputList.length) return;
      var value = getConvertedValue(this);
      for (var i = 0; i < targetInputList.length; i++) {
        var targetInput = targetInputList[i];
        targetInput.value = value;
      }
    },
    increaseMonth: function increaseMonth() {
      if (!this._initDate) return;
      var isLastMonth = this._initDate.month === 12;
      if (this.options.changeMonthRotateYear && isLastMonth) {
        this.increaseYear();
      }
      this.monthChange(isLastMonth ? 1 : this._initDate.month + 1);
    },
    decreaseMonth: function decreaseMonth() {
      if (!this._initDate) return;
      var isFirstMonth = this._initDate.month === 1;
      if (this.options.changeMonthRotateYear && isFirstMonth) {
        this.decreaseYear();
      }
      this.monthChange(isFirstMonth ? 12 : this._initDate.month - 1);
    },
    monthChange: function monthChange(month) {
      if (!this._initDate) return;
      var bounds = readDateBounds(this);
      this._initDate = normalizeMinMaxDate(this, this._initDate, {
        month: month
      }, bounds);
      this._draw(bounds);
    },
    increaseYear: function increaseYear() {
      if (!this._initDate) return;
      this.yearChange(this._initDate.year + 1);
    },
    decreaseYear: function decreaseYear() {
      if (!this._initDate) return;
      this.yearChange(this._initDate.year - 1);
    },
    yearChange: function yearChange(year) {
      if (!this._initDate) return;
      var bounds = readDateBounds(this);
      this._initDate = normalizeMinMaxDate(this, this._initDate, {
        year: year
      }, bounds);
      this._draw(bounds);
    },
    _dpContainer: void 0,
    overlayElement: void 0,
    _scrollParent: void 0,
    _scrollHandler: void 0,
    _initDate: null,
    _initTime: null,
    selectedDates: [],
    isShow: false
  };
  function getCurrentTime() {
    var date = /* @__PURE__ */new Date();
    return {
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: 0
    };
  }
  function getInitialDate(jdp) {
    var initDate = jdp.options.initDate;
    if (initDate && isDateValue(initDate)) return initDate;
    if (isMultiDateMode(jdp)) return jdp.selectedDates[0] || jdp.today;
    var value = jdp.inputValue;
    return isDateValue(value) ? value : jdp.today;
  }
  function getInitialTime(jdp) {
    var _jdp$input0;
    var value = ((_jdp$input0 = jdp.input) == null ? void 0 : _jdp$input0.value) || "";
    if (isValidTimeString(jdp, value)) return getValueObjectFromString(jdp, value);
    var initial = jdp.options.initTime;
    if (!initial || value && !parseDateOnly(jdp, value)) return getCurrentTime();
    return isString(initial) ? parseTimeOption(jdp, initial) || getCurrentTime() : initial;
  }
  function resetCurrentInputState(jdp) {
    jdp._initDate = null;
    jdp._initTime = null;
    jdp.selectedDates = [];
  }
  function isDateValue(value) {
    return typeof value.year === "number" && typeof value.month === "number" && typeof value.day === "number";
  }
  function setSelectedDatesFromInput(jdp, bounds) {
    var _jdp$input1;
    if (!isMultiDateMode(jdp)) return;
    jdp.selectedDates = getSelectedDatesFromString(jdp, ((_jdp$input1 = jdp.input) == null ? void 0 : _jdp$input1.value) || "", bounds);
  }
  function setDateSelectionValue(jdp, date) {
    if ((jdp.options.mode || "single") === "range") {
      setRangeDateSelection(jdp, date);
    } else {
      setMultipleDateSelection(jdp, date);
    }
    writeDateSelectionValue(jdp);
  }
  function setRangeDateSelection(jdp, date) {
    if (!jdp.selectedDates.length || jdp.selectedDates.length === 2) {
      jdp.selectedDates = [date];
      return;
    }
    jdp.selectedDates = sortDates([jdp.selectedDates[0], date]);
  }
  function setMultipleDateSelection(jdp, date) {
    var selectedDates = [];
    var shouldAddDate = true;
    for (var i = 0; i < jdp.selectedDates.length; i++) {
      if (areSameDates(jdp.selectedDates[i], date)) {
        shouldAddDate = false;
      } else {
        selectedDates.push(jdp.selectedDates[i]);
      }
    }
    if (shouldAddDate) {
      selectedDates.push(date);
    }
    jdp.selectedDates = sortDates(selectedDates);
  }
  function writeInputValue(jdp, value) {
    if (!jdp.input) return;
    jdp.input.value = value;
    jdp.setTargetValue();
    triggerEvent(jdp.input, EVENT_CHANGE_INPUT_STR);
  }
  function writeDateSelectionValue(jdp) {
    writeInputValue(jdp, getDateSelectionValueString(jdp, jdp.selectedDates));
    if ((jdp.options.mode || "single") === "range" && jdp.selectedDates.length === 2 && jdp.options.hideAfterChange) {
      jdp.hide();
    } else {
      jdp._draw();
    }
  }
  function setPickerVisibility(jdp, isVisible) {
    var panel = jdp._dpContainer;
    if (!panel) return;
    panel.style.visibility = isVisible ? STYLE_VISIBILITY_VISIBLE : STYLE_VISIBILITY_HIDDEN;
    panel.style.display = isVisible ? STYLE_DISPLAY_BLOCK : STYLE_DISPLAY_HIDDEN;
    if (jdp.overlayElement) {
      jdp.overlayElement.style.display = isVisible ? STYLE_DISPLAY_BLOCK : STYLE_DISPLAY_HIDDEN;
    }
  }
  function applyZIndex() {
    var zIndex = jalaliDatepicker.options.zIndex;
    if (typeof zIndex !== "number") return;
    if (isConnected(jalaliDatepicker._dpContainer)) {
      jalaliDatepicker._dpContainer.style.zIndex = String(zIndex);
    }
    if (isConnected(jalaliDatepicker.overlayElement)) {
      jalaliDatepicker.overlayElement.style.zIndex = String(zIndex - 1);
    }
  }
  function onScrollHandler() {
    jalaliDatepicker.setPosition();
  }
  function setScrollOnParent(input) {
    removeScrollOnParent();
    jalaliDatepicker._scrollParent = _getScrollParent(input);
    jalaliDatepicker._scrollHandler = onScrollHandler;
    jalaliDatepicker._scrollParent.addEventListener("scroll", jalaliDatepicker._scrollHandler, false);
  }
  function removeScrollOnParent() {
    if (!jalaliDatepicker._scrollParent || !jalaliDatepicker._scrollHandler) return;
    jalaliDatepicker._scrollParent.removeEventListener("scroll", jalaliDatepicker._scrollHandler);
    jalaliDatepicker._scrollParent = void 0;
    jalaliDatepicker._scrollHandler = void 0;
  }
  function setReadOnly(input, options) {
    if (options.autoReadOnlyInput && !input.readOnly) {
      input.setAttribute("readonly", "readonly");
      input.readOnly = true;
    }
  }
  function watch() {
    document.removeEventListener("DOMContentLoaded", watch);
    addEventListenerOnResize();
    addEventListenerOnBody();
    addEventListenerOnInputs(jalaliDatepicker.options.selector);
  }
  function onResizeHandler() {
    jalaliDatepicker.setPosition();
  }
  function addEventListenerOnResize() {
    Element.prototype.matches = Element.prototype.matches || Element.prototype.matchesSelector || Element.prototype.mozMatchesSelector || Element.prototype.msMatchesSelector || Element.prototype.oMatchesSelector || Element.prototype.webkitMatchesSelector;
    window.removeEventListener("resize", onResizeHandler);
    window.addEventListener("resize", onResizeHandler);
  }
  var onInputFocusCallback = function onInputFocusCallback(e) {
    if (!jalaliDatepicker.options.autoShow) {
      return;
    }
    if (e.target && e.target.matches(jalaliDatepicker.options.selector)) {
      jalaliDatepicker.show(e.target);
    }
  };
  function addEventListenerOnInputs(querySelector) {
    document.body.removeEventListener(EVENT_FOCUS_STR, onInputFocusCallback);
    if (!querySelector) return;
    document.body.addEventListener(EVENT_FOCUS_STR, onInputFocusCallback);
  }
  var onBodyClickCallback = function onBodyClickCallback(e) {
    var panel = jalaliDatepicker._dpContainer;
    if (!jalaliDatepicker.options.autoHide || !jalaliDatepicker.isShow || !panel) return;
    if (containsDom(panel, e) || getEventTarget(e) === jalaliDatepicker.input) return;
    jalaliDatepicker.hide();
  };
  function addEventListenerOnBody() {
    document.body.removeEventListener("click", onBodyClickCallback);
    document.body.addEventListener("click", onBodyClickCallback);
  }
  function handleEscKey(event) {
    if (event.key === "Escape") {
      if (!jalaliDatepicker.isTransitioning) {
        var _jalaliDatepicker$inp;
        (_jalaliDatepicker$inp = jalaliDatepicker.input) == null || _jalaliDatepicker$inp.blur == null || _jalaliDatepicker$inp.blur();
        jalaliDatepicker.hide();
      }
    }
  }
  window.jalaliDatepicker = {
    startWatch: function startWatch(options) {
      if (options === void 0) {
        options = {};
      }
      jalaliDatepicker.init(options);
    },
    show: function show(input) {
      jalaliDatepicker.show(input);
    },
    hide: function hide() {
      jalaliDatepicker.hide();
    },
    updateOptions: function updateOptions(options) {
      jalaliDatepicker.updateOptions(options);
    }
  };
})();
