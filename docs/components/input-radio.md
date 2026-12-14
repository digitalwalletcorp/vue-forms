#### InputRadio

A radio button with a label. It is checked when the bound value matches its item, and shows validation errors from the error observer.

```vue
<template>
  <InputRadio
    v-for="(item, idx) in sortOrders"
    :key="item.value"
    v-model="form.sortOrder"
    vid="sortOrder"
    name="sort-order"
    :item="item"
    :class="{ 'ml4': 0 < idx }"
  />
</template>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#input-radio)

> 💡 **Usage Notes**
> * The root element is a `<div>` wrapping a `<label>`, which contains the `<input type="radio">` and a `<span>` with the label.
> * `class` and `style` are applied to the root `<div>`. Other attributes and listeners, such as `id`, `name`, `disabled`, `aria-label`, and `@focus`, are applied to the radio inside. Give the same `name` to the radios of a group. Use `inputClass` / `inputStyle` for the radio and `labelClass` / `labelStyle` for the label text.
> * The `label` of the item is translated when it is a translation key of your application. See [Labels](../../README.md#%EF%B8%8F-labels).
> * When the error observer has an error for `vid`, the `dwui-error` class is added to the root and the messages are shown in a tooltip on the right. The error is shown with an outline around the radio button. The label text is not colored by default. To color it in your application, use `.dwui-input-radio.dwui-error > label > span`. See [Validation](../../README.md#-validation) for how to provide the error observer.

##### 🔧 Props

| Prop         | Type                                  | Default    | Description |
| ------------ | ------------------------------------- | ---------- | ----------- |
| `item`       | `ValueLabelPair<string, LabelText>`   |            | The value and the label (`LabelText`) of this radio. Required. |
| `modelValue` | `string \| number \| boolean \| null` |            | The bound value. The radio is checked when `String(modelValue)` equals `item.value`. |
| `modelType`  | `'string' \| 'number' \| 'boolean'`   | `'string'` | The type of the bound value. With `'number'`, the value is bound as a number, and `''` or `'null'` as `null`. With `'boolean'`, `'true'` and `'false'` are bound as `true` and `false`, and the other values as `null`. |
| `inputClass` | `ClassValue`                          |            | Class for the radio. |
| `inputStyle` | `StyleValue`                          |            | Style for the radio. |
| `labelClass` | `ClassValue`                          |            | Class for the `<span>` wrapping the label text. |
| `labelStyle` | `StyleValue`                          |            | Style for the `<span>` wrapping the label text. |
| `vid`        | `string`                              |            | The key of the validation rules. The errors of this key are shown on this radio. |
| `index`      | `number`                              |            | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |
| `memoryKey`  | `string`                              |            | Saves the value to `localStorage`, and restores it the next time the input is shown. See [Memorizing Values](../../README.md#-memorizing-values). |

##### 📣 Events

| Event               | Payload                               | Description |
| ------------------- | ------------------------------------- | ----------- |
| `update:modelValue` | `string \| number \| boolean \| null` | Emitted when the radio is checked, with `item.value` converted by `modelType`. |
| `emit:change`       | `string \| number \| boolean \| null` | Emitted right after `update:modelValue`, with the same value. |

> 💡 `@change` is attached to the radio inside and gives a DOM `Event`. Listen to `emit:change` to receive the value.

##### 🛠️ Exposed Methods

| Method            | Returns                               | Description |
| ----------------- | ------------------------------------- | ----------- |
| `getInstance`     | `HTMLInputElement`                    | Returns the radio element. |
| `setFocus`        | `void`                                | Focuses the radio. |
| `fireChange`      | `void`                                | Runs the change handling with the current state of the radio, as if the user changed it, and emits the same events. |
| `getCurrentValue` | `string \| number \| boolean \| null` | Returns the value of this radio, converted by `modelType`. |

##### 🎨 Styling

| CSS variable        | Default     | Description |
| ------------------- | ----------- | ----------- |
| `--dwui-gap-input-radio`           | `0.17em`                                | Space between the radio and the label. |
| `--dwui-border-color-form-error`   | `orangered` (light)<br>`#ff7b5c` (dark) | Color of the outline around the radio button while it has an error. |
| `--dwui-outline-width-focus-ring`  | `2px`                                   | Width of the focus ring. |
| `--dwui-outline-color-focus-ring`  | `Highlight`                             | Color of the focus ring. |
| `--dwui-outline-offset-focus-ring` | `2px`                                   | Offset of the focus ring. |
