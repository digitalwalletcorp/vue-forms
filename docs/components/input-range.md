#### InputRange

A slider that binds a number. It can show tick marks and the current value, and shows validation errors from the error observer.

```vue
<template>
  <InputRange
    v-model="form.volume"
    vid="volume"
    :min="0"
    :max="100"
    :step="10"
    :tickmarks="[
      { value: 0, label: '0%' },
      { value: 50, label: '50%' },
      { value: 100, label: '100%' }
    ]"
  />
</template>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#input-range)

> 💡 **Usage Notes**
> * The root element is a `<div>` containing the `<input type="range">`, a `<datalist>` for the tick marks, and an `<output>` with the current value.
> * Attributes such as `class` and `style` are applied to the root `<div>`. `id`, `name`, and `disabled` are props, because they have to reach the slider inside. Use `inputClass` / `inputStyle` for the slider.
> * The slider has no `readonly` state, because the HTML `<input type="range">` does not support it. Use `disabled` instead.
> * How tick marks are drawn depends on the browser. Labels of the tick marks are shown only by some browsers.
> * When the error observer has an error for `vid`, the `dwui-error` class is added to the root and the messages are shown in a tooltip on the right. Browsers draw sliders natively, so the error is shown with an outline around the slider. The current value is not colored by default. To color it in your application, use `.dwui-input-range.dwui-error > output`. See [Validation](../../README.md#-validation) for how to provide the error observer.

##### 🔧 Props

| Prop           | Type                      | Description |
| -------------- | ------------------------- | ----------- |
| `modelValue`   | `number \| null`          | The bound value. |
| `min`          | `number`                  | The minimum value. |
| `max`          | `number`                  | The maximum value. |
| `step`         | `number`                  | The step between values. |
| `tickmarks`    | `ValueLabelPair<number>[]` | The tick marks. A mark is drawn at each `value`, with `label` as its text. Give an empty string to draw a mark without text. A label can be a function that returns the text, to follow the language. |
| `visibleValue` | `boolean`                 | Shows the current value on the right of the slider. Defaults to `true`. |
| `id`           | `string`                  | The id of the slider. |
| `name`         | `string`                  | The name of the slider. |
| `disabled`     | `boolean`                 | Disables the slider. |
| `inputClass`   | `ClassValue`              | Class for the slider. |
| `inputStyle`   | `StyleValue`              | Style for the slider. |
| `vid`          | `string`                  | The key of the validation rules. The errors of this key are shown on this slider. |
| `index`        | `number`                  | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |

##### 📣 Events

| Event               | Payload          | Description |
| ------------------- | ---------------- | ----------- |
| `update:modelValue` | `number \| null` | Emitted while the slider is dragged, with the number of the slider. |
| `emit:change`       | `number \| null` | Emitted when the slider is released, with the number of the slider. |

##### 🛠️ Exposed Methods

| Method            | Returns            | Description |
| ----------------- | ------------------ | ----------- |
| `getInstance`     | `HTMLInputElement` | Returns the slider element. |
| `setFocus`        | `void`             | Focuses the slider. |
| `fireChange`      | `void`             | Emits `emit:change` with the number of the slider. |
| `getCurrentValue` | `number \| null`   | Returns the number of the slider. |

##### 🎨 Styling

| CSS variable        | Description               | Default     |
| ------------------- | ------------------------- | ----------- |
| `--dwui-gap-input-range`          | Space between the slider and the current value.               | `4px`                                   |
| `--dwui-border-color-form-error`  | Color of the outline around the slider while it has an error. | `orangered` (light)<br>`#ff7b5c` (dark) |
| `--dwui-width-focus-ring`         | Width of the focus ring.                                      | `2px`                                   |
| `--dwui-outline-color-focus-ring` | Color of the focus ring.                                      | `Highlight`                             |
| `--dwui-offset-focus-ring`        | Offset of the focus ring.                                     | `2px`                                   |

> 💡 The current value is an `<output>` element with the `dwui-input-range-value` class. Style it in your application.
