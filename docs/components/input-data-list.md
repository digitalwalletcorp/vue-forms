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
> * Attributes such as `class` and `style` are applied to the root `<div>`. `id`, `name`, `placeholder`, `maxlength`, `autocomplete`, `readonly`, and `disabled` are props, because they have to reach the input inside. Use `inputClass` / `inputStyle` for the input.
> * How suggestions are shown depends on the browser.
> * When the error observer has an error for `vid`, the `dwui-error` class is added to the root, the input is styled with the error colors, and the messages are shown in a tooltip on the right. See [Validation](../../README.md#-validation) for how to provide the error observer.

##### 🔧 Props

| Prop           | Type             | Description |
| -------------- | ---------------- | ----------- |
| `modelValue`   | `string \| null` | The bound value. |
| `items`        | `string[]`       | The suggestions. Defaults to an empty array. |
| `id`           | `string`         | The id of the input. |
| `name`         | `string`         | The name of the input. |
| `placeholder`  | `string`         | The placeholder of the input. |
| `maxlength`    | `number`         | The maximum length of the input. |
| `autocomplete` | `'on' \| 'off'`  | The `autocomplete` attribute of the input. |
| `readonly`     | `boolean`        | Makes the input read-only. |
| `disabled`     | `boolean`        | Disables the input. |
| `inputClass`   | `ClassValue`     | Class for the input. |
| `inputStyle`   | `StyleValue`     | Style for the input. |
| `vid`          | `string`         | The key of the validation rules. The errors of this key are shown on this input. |
| `index`        | `number`         | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |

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
| `fireBlur`        | `void`             | Emits `emit:blur` with the text of the input. |
| `fireChange`      | `void`             | Emits `emit:change` with the text of the input. |
| `getCurrentValue` | `string`           | Returns the text of the input. |

##### 🎨 Styling

| CSS variable        | Description               | Default     |
| ------------------- | ------------------------- | ----------- |
| `--dwui-background-form-error`    | Background of the input while it has an error.   | `#fed0e0` (light)<br>`#5c2633` (dark)   |
| `--dwui-border-color-form-error`  | Border color of the input while it has an error. | `orangered` (light)<br>`#ff7b5c` (dark) |
| `--dwui-color-text-form-error`    | Text color of the input while it has an error.   | `#000000` (light)<br>`#ffe3ea` (dark)   |
| `--dwui-width-focus-ring`         | Width of the focus ring.                         | `2px`                                   |
| `--dwui-outline-color-focus-ring` | Color of the focus ring.                         | `Highlight`                             |
| `--dwui-offset-focus-ring`        | Offset of the focus ring.                        | `2px`                                   |

> 💡 Set the background and the text color as a pair, so that the text stays readable in every theme.
