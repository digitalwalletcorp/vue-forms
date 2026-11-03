#### MultiInputCheckBox

A checkbox with a label that binds a group of checkboxes to one array. Checking it adds its `value` to the array, and unchecking removes it. It shows validation errors from the error observer.

```vue
<template>
  <MultiInputCheckBox
    v-for="item in statuses"
    :key="item.value"
    v-model="form.statuses"
    vid="statuses"
    :value="item.value"
  >
    {{ item.label }}
  </MultiInputCheckBox>
  <p>Selected: {{ form.statuses }}</p>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { MultiInputCheckBox } from '@digitalwalletcorp/vue-forms';

const form = reactive({ statuses: ['open'] as string[] });
const statuses = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'closed', label: 'Closed' }
];
</script>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#multi-input-check-box)

> 💡 **Usage Notes**
> * Use [`InputCheckBox`](./input-check-box.md) for a single checkbox bound to a pair of values.
> * The root element is a `<div>` wrapping a `<label>`, which contains the `<input type="checkbox">` and a `<span>` with the default slot.
> * `class` and `style` are applied to the root `<div>`. Other attributes and listeners, such as `id`, `name`, `disabled`, `aria-label`, and `@focus`, are applied to the checkbox inside. Use `inputClass` / `inputStyle` for the checkbox and `labelClass` / `labelStyle` for the label text.
> * When the error observer has an error for `vid`, the `dwui-error` class is added to the root and the messages are shown in a tooltip on the right. The error is shown with an outline around the checkbox. The label text is not colored by default. To color it in your application, use `.dwui-multi-input-check-box.dwui-error > label > span`. See [Validation](../../README.md#-validation) for how to provide the error observer.

##### 🔧 Props

| Prop         | Type                           | Default    | Description |
| ------------ | ------------------------------ | ---------- | ----------- |
| `modelValue` | `(string \| number \| null)[]` |            | The bound array. Required. The checkbox is checked when it contains `value`. |
| `value`      | `string \| number \| null`     |            | The value of this checkbox, added to the array when checked. Required. |
| `modelType`  | `'string' \| 'number'`         | `'string'` | The type of the elements of the array. With `'number'`, the elements are bound as numbers. |
| `inputClass` | `ClassValue`                   |            | Class for the checkbox. |
| `inputStyle` | `StyleValue`                   |            | Style for the checkbox. |
| `labelClass` | `ClassValue`                   |            | Class for the `<span>` wrapping the label text. |
| `labelStyle` | `StyleValue`                   |            | Style for the `<span>` wrapping the label text. |
| `vid`        | `string`                       |            | The key of the validation rules. The errors of this key are shown on this checkbox. |
| `index`      | `number`                       |            | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |
| `memoryKey`  | `string`                       |            | Saves the value to `localStorage`, and restores it the next time the input is shown. See [Memorizing Values](../../README.md#-memorizing-values). |

##### 📣 Events

| Event               | Payload                        | Description |
| ------------------- | ------------------------------ | ----------- |
| `update:modelValue` | `(string \| number \| null)[]` | Emitted when the checkbox is toggled, with the new array. |
| `emit:change`       | `(string \| number \| null)[]` | Emitted right after `update:modelValue`, with the same value. |

> 💡 `@change` is attached to the checkbox inside and gives a DOM `Event`. Listen to `emit:change` to receive the value.

##### 🧩 Slots

| Slot      | Description |
| --------- | ----------- |
| `default` | The label of the checkbox. |

##### 🛠️ Exposed Methods

| Method            | Returns                        | Description |
| ----------------- | ------------------------------ | ----------- |
| `getInstance`     | `HTMLInputElement`             | Returns the checkbox element. |
| `setFocus`        | `void`                         | Focuses the checkbox. |
| `fireChange`      | `void`                         | Runs the change handling with the current state of the checkbox, as if the user changed it, and emits the same events. |
| `getCurrentValue` | `(string \| number \| null)[]` | Returns the current `modelValue`. |

##### 🎨 Styling

| CSS variable        | Default     | Description |
| ------------------- | ----------- | ----------- |
| `--dwui-gap-multi-input-check-box` | `0.17em`                                | Space between the checkbox and the label. |
| `--dwui-border-color-form-error`   | `orangered` (light)<br>`#ff7b5c` (dark) | Color of the outline around the checkbox while it has an error. |
| `--dwui-outline-width-focus-ring`  | `2px`                                   | Width of the focus ring. |
| `--dwui-outline-color-focus-ring`  | `Highlight`                             | Color of the focus ring. |
| `--dwui-outline-offset-focus-ring` | `2px`                                   | Offset of the focus ring. |

> 💡 Each checkbox has a right margin of `0.33em` by default.
