#### InputDataList

A single-line text input with suggestions. It shows the items as suggestions while typing, accepts values that are not in the items, and shows validation errors from the error observer.

```vue
<template>
  <InputDataList
    v-model="form.fruit"
    vid="fruit"
    :items="[
      'Apple',
      'Banana',
      'Cherry'
    ]"
  />
</template>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#input-data-list)

> 💡 **Usage Notes**
> * The root element is a `<div>` containing the `<input type="text">` and a `<datalist>` with the items.
> * `class` and `style` are applied to the root `<div>`. Other attributes and listeners, such as `id`, `name`, `placeholder`, `maxlength`, `autocomplete`, `readonly`, `disabled`, `aria-label`, and `@focus`, are applied to the input inside. Use `inputClass` / `inputStyle` for the input.
> * When the error observer has an error for `vid`, the `dwui-error` class is added to the root, the input is styled with the error colors, and the messages are shown in a tooltip on the right. See [Validation](../../README.md#-validation) for how to provide the error observer.

##### 🔧 Props

| Prop           | Type             | Default | Description |
| -------------- | ---------------- | ------- | ----------- |
| `modelValue`   | `string \| null` |         | The bound value. |
| `items`        | `LabelText[]`    | `[]`    | The suggestions, shown in the same way as [Labels](../../README.md#%EF%B8%8F-labels). A picked suggestion is entered as the text shown, so a translation key is entered as its translation. |
| `inputClass`   | `ClassValue`     |         | Class for the input. |
| `inputStyle`   | `StyleValue`     |         | Style for the input. |
| `vid`          | `string`         |         | The key of the validation rules. The errors of this key are shown on this input. |
| `index`        | `number`         |         | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |
| `memoryKey`    | `string`         |         | Saves the value to `localStorage`, and restores it the next time the input is shown. See [Memorizing Values](../../README.md#-memorizing-values). |

##### 📣 Events

| Event               | Payload  | Description |
| ------------------- | -------- | ----------- |
| `update:modelValue` | `string` | Emitted on input, with the text of the input. |
| `emit:blur`         | `string` | Emitted when the input loses focus, with the text of the input. |
| `emit:change`       | `string` | Emitted when the text is settled, such as when a suggestion is picked, with the text of the input. |
| `emit:enter`        | `string` | Emitted when Enter is pressed outside of IME composition, with the text of the input. |

##### 🛠️ Exposed Methods

| Method            | Returns            | Description |
| ----------------- | ------------------ | ----------- |
| `getInstance`     | `HTMLInputElement` | Returns the input element. |
| `setFocus`        | `void`             | Focuses the input. |
| `fireBlur`        | `void`             | Runs the blur handling as if the input lost focus, and emits the same events. |
| `fireChange`      | `void`             | Runs the change handling with the current state of the input, as if the user changed it, and emits the same events. |
| `getCurrentValue` | `string`           | Returns the text of the input. |

##### 🎨 Styling

| CSS variable        | Default     | Description |
| ------------------- | ----------- | ----------- |
| `--dwui-background-form-error`     | `#fed0e0` (light)<br>`#5c2633` (dark)   | Background of the input while it has an error. |
| `--dwui-border-color-form-error`   | `orangered` (light)<br>`#ff7b5c` (dark) | Border color of the input while it has an error. |
| `--dwui-color-text-form-error`     | `#000000` (light)<br>`#ffe3ea` (dark)   | Text color of the input while it has an error. |
| `--dwui-outline-width-focus-ring`  | `2px`                                   | Width of the focus ring. |
| `--dwui-outline-color-focus-ring`  | `Highlight`                             | Color of the focus ring. |
| `--dwui-outline-offset-focus-ring` | `2px`                                   | Offset of the focus ring. |
