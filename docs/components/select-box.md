#### SelectBox

A drop-down list. It supports option groups, and shows validation errors from the error observer.

```vue
<template>
  <SelectBox
    v-model="form.currency"
    vid="currency"
    :items="currencies"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { SelectBox } from '@digitalwalletcorp/vue-forms';
import type { LabelText, ValueLabelPair } from '@digitalwalletcorp/vue-forms';

const form = reactive({ currency: '' });

const currencies: ValueLabelPair<string, LabelText>[] = [
  {
    value: 'JPY',
    label: 'item.currency.jpy'
  },
  {
    value: 'USD',
    label: 'item.currency.usd'
  }
];
</script>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#select-box)

> 💡 **Usage Notes**
> * The root element is the `<select>` itself. Attributes such as `class`, `style`, `id`, `name`, and `disabled` are passed directly through to it.
> * The `label` of each option is translated when it is a translation key of your application. See [Labels](../../README.md#%EF%B8%8F-labels).
> * A blank option is placed first unless `noBlank` is set.
> * When the error observer has an error for `vid`, the `dwui-error` class is added and the messages are shown in a tooltip on the right. See [Validation](../../README.md#-validation) for how to provide the error observer.

##### 🔧 Props

| Prop         | Type                                  | Default    | Description |
| ------------ | ------------------------------------- | ---------- | ----------- |
| `modelValue` | `string \| number \| boolean \| null` |            | The bound value. When it is `null`, the option whose value is `''` or `null` is selected. |
| `modelType`  | `'string' \| 'number' \| 'boolean'`   | `'string'` | The type of the bound value. With `'number'`, the selected value is bound as a number, and the blank option or an option whose value is `''`, `null`, or `'null'` as `null`. With `'boolean'`, an option whose value is `true` or `false` is bound as a boolean, and the other options, including the blank option, as `null`. |
| `items`      | `(ValueLabelPair \| GroupValueLabelPair)[]` |            | The options. See [Items](#items). |
| `noBlank`    | `boolean`                             |            | Does not place the blank option first. |
| `vid`        | `string`                              |            | The key of the validation rules. The errors of this key are shown on this select. |
| `index`      | `number`                              |            | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |
| `memoryKey`  | `string`                              |            | Saves the value to `localStorage`, and restores it the next time the input is shown. See [Memorizing Values](../../README.md#-memorizing-values). |

##### 📣 Events

| Event               | Payload                               | Description |
| ------------------- | ------------------------------------- | ----------- |
| `update:modelValue` | `string \| number \| boolean \| null` | Emitted when the selection changes. |
| `emit:change`       | `string \| number \| boolean \| null` | Emitted right after `update:modelValue`, with the same value. |

> 💡 The native `change` event of the `<select>` also reaches the root and can be listened to with `@change`, but it gives a DOM `Event`. Listen to `emit:change` to receive the value.

##### 🛠️ Exposed Methods

| Method            | Returns                               | Description |
| ----------------- | ------------------------------------- | ----------- |
| `getInstance`     | `HTMLSelectElement`                   | Returns the select element. |
| `setFocus`        | `void`                                | Focuses the select. |
| `fireChange`      | `void`                                | Runs the change handling with the current state of the select, as if the user changed it, and emits the same events. |
| `getCurrentValue` | `string \| number \| boolean \| null` | Returns the selected value, converted by `modelType`. |

##### Items

An item is an option (`ValueLabelPair`) or a group of options (`GroupValueLabelPair`).

Option (`ValueLabelPair`):

| Property   | Type                                  | Default | Description |
| ---------- | ------------------------------------- | ------- | ----------- |
| `value`    | `string \| number \| boolean \| null` |         | The value of the option. |
| `label`    | `LabelText`                           |         | The label of the option. See [Labels](../../README.md#%EF%B8%8F-labels). |
| `disabled` | `boolean`                             |         | Makes the option unselectable. |
| `visible`  | `boolean`                             |         | Hides the option when `false`. |

Group (`GroupValueLabelPair`):

| Property   | Type               | Default | Description |
| ---------- | ------------------ | ------- | ----------- |
| `optGroup` | `string`           |         | The label of the group. It is translated when it is a translation key of your application. |
| `children` | `ValueLabelPair[]` |         | The options of the group. |
| `disabled` | `boolean`          |         | Makes every option of the group unselectable. |
| `visible`  | `boolean`          |         | Hides the group when `false`. |

##### 🎨 Styling

| CSS variable        | Default     | Description |
| ------------------- | ----------- | ----------- |
| `--dwui-background-form-error`     | `#fed0e0` (light)<br>`#5c2633` (dark)   | Background while the select has an error. |
| `--dwui-border-color-form-error`   | `orangered` (light)<br>`#ff7b5c` (dark) | Border color while the select has an error. |
| `--dwui-color-text-form-error`     | `#000000` (light)<br>`#ffe3ea` (dark)   | Text color while the select has an error. |
| `--dwui-outline-width-focus-ring`  | `2px`                                   | Width of the focus ring. |
| `--dwui-outline-color-focus-ring`  | `Highlight`                             | Color of the focus ring. |
| `--dwui-outline-offset-focus-ring` | `2px`                                   | Offset of the focus ring. |
