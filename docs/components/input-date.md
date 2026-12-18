#### InputDate

A date and time input. It takes the digits along the template of the format, such as `____-__-__`, and opens a calendar or a time picker as a dropdown with the button beside it. It shows validation errors from the error observer.

```vue
<template>
  <InputDate
    v-model="form.birthday"
    vid="birthday"
    format-type="date"
    :calendar="true"
  />
</template>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#input-date)

> 💡 **Usage Notes**
> * The root element is a `<div>` containing the `<input>` and the button that opens the picker. The picker opens below the button, and closes when a day is selected, when you click outside it, or when `Esc` is pressed. The picker uses the HTML `popover` attribute. Ensure your target browsers support the Popover API.
> * `class` and `style` are applied to the root `<div>`. Other attributes and listeners, such as `id`, `name`, `placeholder`, `aria-label`, and `@focus`, are applied to the input inside. Use `inputClass` / `inputStyle` for the input and `buttonClass` / `buttonStyle` for the button.
> * The value is bound as the digits without the separators, such as `20260930` for `2026-09-30`. While typing, the positions not typed yet are bound as `_`, such as `2026____`. An input with only the template is bound as an empty string.
> * When the value is not a valid date or time, the `dwui-error` class is added to the root and a message is shown in a tooltip. The message comes from `labels`, the translation of your application, or English, in this order. See [Translation](../../README.md#-translation). When the error observer has an error for `vid`, it is shown in the same way. See [Validation](../../README.md#-validation) for how to provide the error observer.
> * The template is fixed in the order of year, month, and day, separated by `-` and `:` as in [Format Types](#format-types), regardless of the locale. The locale changes only the labels in the picker.
> * The names of months and days of the week, the year and month in the header, and the labels of hours, minutes, and seconds follow the locale of vue-i18n of your application. Without vue-i18n, they follow `locale` of the `VueForms` options, or the language of the browser. To fix the format of the header or the labels of the time, see [Labels](#labels).

##### Format Types

| Format type      | Template                  | Bound value         | Picker |
| ---------------- | ------------------------- | ------------------- | ------ |
| `date`           | `____-__-__`              | `yyyyMMdd`          | Calendar |
| `time`           | `__:__:__`                | `HHmmss`            | Time |
| `datetime`       | `____-__-__ __:__:__`     | `yyyyMMddHHmmss`    | Calendar and time |
| `dateHourMinute` | `____-__-__ __:__`        | `yyyyMMddHHmm`      | Calendar and time |
| `timestamp`      | `____-__-__ __:__:__.___` | `yyyyMMddHHmmssSSS` | Calendar and time |
| `year`           | `____`                    | `yyyy`              | None |
| `yearMonth`      | `____-__`                 | `yyyyMM`            | None |
| `monthDay`       | `__-__`                   | `MMdd`              | Calendar |
| `hourMinute`     | `__:__`                   | `HHmm`              | Time |

> 💡 The picker is shown only with `calendar`. When a day is selected for a format with the time, the time is kept, and the time not typed yet is filled with zeros. In the time picker, a unit not entered yet is shown as `--`. When a unit is selected, the other units not entered yet are filled with zeros, so that the time is complete. Selecting `--` again clears only that unit.

##### Holidays and today

The holidays shown in the calendar and the time zone that decides today are given as props, because they can differ from one input to another. For the inputs that share them, an application-wide default can be given as `inputDate` of the `VueForms` plugin options. A prop wins over the provided default, and without either, no holidays are shown and today is the local date of the browser.

```ts
// Application-wide default, for example in a plugin
import { VueForms } from '@digitalwalletcorp/vue-forms';

app.use(VueForms, {
  inputDate: {
    fetchHolidays: async (year, month) => [
      { date: '2026-01-01', name: "New Year's Day" }
    ],
    timezone: () => userSession.timezone
  }
});
```

```vue
<!-- An input with its own holidays and time zone -->
<InputDate
  v-model="form.arrival"
  format-type="date"
  :calendar="true"
  :fetch-holidays="fetchUsHolidays"
  timezone="America/New_York"
/>
```

| Option          | Type     | Default | Description |
| --------------- | -------- | ------- | ----------- |
| `fetchHolidays` | `(year: number, month: number) => Promise<InputDateHoliday[]>` |         | Returns the holidays of the month. `month` is 1 to 12. A holiday is `{ date, name, regional? }`, where `date` is the ISO 8601 calendar date `yyyy-MM-dd`, and a regional one is shown in another color. More than one holiday can have the same date. When it fails, no holidays are shown. |
| `labels`        | `InputDateLabels`                 |         | The messages and the names read out. See [Labels](#labels). |
| `timezone`      | `MaybeRefOrGetter<string>` |         | The IANA time zone that decides today, such as `Asia/Tokyo`. A ref, or a function that reads a reactive value, follows a change. |

##### Labels

The messages for an invalid value, the names read out for the buttons of the picker, and the texts of the picker are given by the `labels` prop, as [`LabelText`](../../README.md#%EF%B8%8F-labels).
An item not given comes from the translation of your application by the key below, or from the default. See [Translation](../../README.md#-translation).

| Item            | Key                                | Default |
| --------------- | ---------------------------------- | ------- |
| `invalidDate`   | `dwui.input-date.invalid-date`     | `Invalid date` |
| `invalidTime`   | `dwui.input-date.invalid-time`     | `Invalid time` |
| `invalidFormat` | `dwui.input-date.invalid-format`   | `Invalid format` |
| `openCalendar`  | `dwui.input-date.open-calendar`    | `Open calendar` |
| `openTimePicker` | `dwui.input-date.open-time-picker` | `Open time picker` |
| `selectMonth`   | `dwui.input-date.select-month`     | `Select a month` |
| `previousYear`  | `dwui.input-date.previous-year`    | `Previous year` |
| `previousMonth` | `dwui.input-date.previous-month`   | `Previous month` |
| `thisMonth`     | `dwui.input-date.this-month`       | `This month` |
| `nextMonth`     | `dwui.input-date.next-month`       | `Next month` |
| `nextYear`      | `dwui.input-date.next-year`        | `Next year` |
| `yearMonthFormat` | `dwui.input-date.year-month-format` | The notation of the locale. The format of the year and month in the header, such as `yyyy/MM`. |
| `hour`          | `dwui.input-date.hour`             | The name in the locale. |
| `minute`        | `dwui.input-date.minute`           | The name in the locale. |
| `second`        | `dwui.input-date.second`           | The name in the locale. |

##### 🔧 Props

| Prop            | Type                              | Default | Description |
| --------------- | --------------------------------- | ------- | ----------- |
| `modelValue`    | `string \| null`                  |         | The bound value, as the digits without the separators. |
| `formatType`    | See [Format Types](#format-types) |         | The format. Required. An unsupported value throws `VueFormsError`. |
| `calendar`      | `boolean`                         |         | Shows the button that opens the picker, for the formats with a picker. |
| `fetchHolidays` | `(year, month) => Promise<InputDateHoliday[]>` |         | Returns the holidays of the month shown in the calendar. Wins over the provided default. See [Holidays and today](#holidays-and-today). |
| `timezone`      | `string`                          |         | The IANA time zone that decides today. Wins over the provided default. |
| `readonly`      | `boolean`                         |         | Makes the input read-only. The picker does not open. |
| `disabled`      | `boolean`                         |         | Disables the input and the button. |
| `inputClass`    | `ClassValue`                      |         | Class for the input. |
| `inputStyle`    | `StyleValue`                      |         | Style for the input. |
| `buttonClass`   | `ClassValue`                      |         | Class for the button that opens the picker. |
| `buttonStyle`   | `StyleValue`                      |         | Style for the button that opens the picker. |
| `vid`           | `string`                          |         | The key of the validation rules. The errors of this key are shown on this input. |
| `index`         | `number`                          |         | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |
| `memoryKey`     | `string`                          |         | Saves the value to `localStorage`, and restores it the next time the input is shown. See [Memorizing Values](../../README.md#-memorizing-values). |

##### 📣 Events

| Event               | Payload  | Description |
| ------------------- | -------- | ----------- |
| `update:modelValue` | `string` | Emitted on input, and when a day or a time is selected in the picker. |
| `emit:blur`         | `string` | Emitted when the input loses focus, with the bound value. |
| `emit:enter`        | `string` | Emitted when Enter is pressed outside of IME composition, with the bound value. |
| `emit:selectDay`    | `string` | Emitted when a day is selected in the calendar, with the bound value. |

##### 🛠️ Exposed Methods

| Method            | Returns            | Description |
| ----------------- | ------------------ | ----------- |
| `getInstance`     | `HTMLInputElement` | Returns the input element. |
| `setFocus`        | `void`             | Focuses the input. |
| `fireBlur`        | `void`             | Runs the blur handling as if the input lost focus, and emits the same events. |
| `getCurrentValue` | `string`           | Returns the bound value of the input. |

##### 🎨 Styling

| CSS variable        | Default     | Description |
| ------------------- | ----------- | ----------- |
| `--dwui-background-form-error`                   | `#fed0e0` (light)<br>`#5c2633` (dark)                      | Background of the input while it has an error. |
| `--dwui-border-color-form-error`                 | `orangered` (light)<br>`#ff7b5c` (dark)                    | Border color of the input while it has an error. |
| `--dwui-color-text-form-error`                   | `#000000` (light)<br>`#ffe3ea` (dark)                      | Text color of the input while it has an error. |
| `--dwui-background-dropdown`                     | `#ffffff` (light)<br>`#2d2f34` (dark)                      | Background of the dropdown panel. |
| `--dwui-border-color-dropdown`                   | `#dddddd` (light)<br>`#4a4d55` (dark)                      | Border color of the dropdown panel. |
| `--dwui-color-text-dropdown`                     | `#000000` (light)<br>`#e6e6e6` (dark)                      | Text color of the dropdown panel. |
| `--dwui-background-date-picker`                  | `#ffffff` (light)<br>`#2d2f34` (dark)                      | Background of the picker. |
| `--dwui-color-text-date-picker`                  | `#000000` (light)<br>`#e6e6e6` (dark)                      | Text color of the picker. |
| `--dwui-color-date-picker-accent`                | `rgb(70, 138, 226)` (light)<br>`rgb(110, 168, 255)` (dark) | Color of the borders, this month, and the current month of the month list. |
| `--dwui-background-date-picker-today`            | `skyblue` (light)<br>`#1e5a7a` (dark)                      | Background of today. |
| `--dwui-background-date-picker-selected`         | `thistle` (light)<br>`#6a4c7a` (dark)                      | Background of the selected day. |
| `--dwui-color-text-date-picker-sunday`           | `red` (light)<br>`#ff7b7b` (dark)                          | Text color of Sundays. |
| `--dwui-color-text-date-picker-saturday`         | `blue` (light)<br>`#7aa7ff` (dark)                         | Text color of Saturdays. |
| `--dwui-color-text-date-picker-holiday`          | `red` (light)<br>`#ff7b7b` (dark)                          | Text color of holidays. |
| `--dwui-color-text-date-picker-regional-holiday` | `green` (light)<br>`#5fd38d` (dark)                        | Text color of regional holidays. |
| `--dwui-outline-width-focus-ring`                | `2px`                                                      | Width of the focus ring. |
| `--dwui-outline-color-focus-ring`                | `Highlight`                                                | Color of the focus ring. |
| `--dwui-outline-offset-focus-ring`               | `2px`                                                      | Offset of the focus ring. |
