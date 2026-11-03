#### MultiSelectBox

A multiple selection box. It shows the labels of the selected items in a read-only textarea, and opens a selection list as a dropdown when the textarea is clicked. It shows validation errors from the error observer.

```vue
<template>
  <MultiSelectBox
    v-model="form.statuses"
    vid="statuses"
    :items="statuses"
    :cols="40"
    :labels="{
      ok: () => t('button.ok'),
      selectAll: () => t('button.select-all'),
      clear: () => t('button.clear'),
      close: () => t('button.close')
    }"
    button-class="btn"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { MultiSelectBox } from '@digitalwalletcorp/vue-forms';
import type { LabelText, ValueLabelPair } from '@digitalwalletcorp/vue-forms';

const { t } = useI18n();

const form = reactive({ statuses: [] as string[] });

const statuses: ValueLabelPair<string, LabelText>[] = [
  {
    value: 'open',
    label: () => t('item.status.open')
  },
  {
    value: 'closed',
    label: () => t('item.status.closed')
  }
];
</script>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#multi-select-box)

> 💡 **Usage Notes**
> * The root element is a `<div>` containing the textarea. The selection list opens below the textarea. The list uses the HTML `popover` attribute. Ensure your target browsers support the Popover API.
> * `class` and `style` are applied to the root `<div>`. Other attributes and listeners, such as `id`, `name`, `cols`, `rows`, `aria-label`, and `@focus`, are applied to the textarea inside. The textarea has one row unless `rows` is given. Use `inputClass` / `inputStyle` for the textarea and `buttonClass` / `buttonStyle` for the buttons of the list.
> * The list opens on a click, or on the Enter or Space key. A click near the bottom-right corner is treated as resizing the textarea and does not open the list.
> * The selection is applied with OK. Close, a click outside the list, or `Esc` closes it without changing the value.
> * The selected values are bound in the order of `items`, not in the order they were checked.
> * The `label` of each item is shown as it is, or called when it is a function, both in the textarea and in the list. See [Labels](../../README.md#%EF%B8%8F-labels).
> * Errors of `vid` are shown on the textarea in the same way as [`TextArea`](./text-area.md).

##### Groups

Items can be grouped with `optGroup` and `children`, as in [`SelectBox`](./select-box.md#items). When items without a group and groups are mixed, a group belongs to the item without a group placed right above it.

* Checking an item without a group unchecks the items of the groups that belong to it.
* Checking an item of a group unchecks the item without a group that the group belongs to.
* Select all checks every item of the groups, but not the items without a group, when both kinds are mixed. Otherwise it checks every item. Hidden and disabled items are never checked.

##### 🔧 Props

| Prop           | Type                           | Default    | Description |
| -------------- | ------------------------------ | ---------- | ----------- |
| `modelValue`   | `(string \| number \| null)[]` |            | The bound array of the selected values. Required. |
| `modelType`    | `'string' \| 'number'`         | `'string'` | The type of the elements of the array. With `'number'`, a value of `''` or `'null'` is bound as `null`. |
| `items`        | `(ValueLabelPair \| GroupValueLabelPair)[]` |            | The items. See [Groups](#groups). |
| `lineFeed`     | `boolean`                      |            | Shows one label per line in the textarea. Otherwise the labels are joined with commas. |
| `labels`       | `MultiSelectBoxLabels`         |            | The texts of the buttons of the list, as `{ ok, selectAll, clear, close }` of `string` or `() => string`. An item not given comes from the translation of your application by `dwui.multi-select-box.ok`, `select-all`, `clear`, or `close`, or from English. See [Translation](../../README.md#-translation). |
| `disabled`     | `boolean`                      |            | Disables the textarea. The list does not open. |
| `inputClass`   | `ClassValue`                   |            | Class for the textarea. |
| `inputStyle`   | `StyleValue`                   |            | Style for the textarea. |
| `buttonClass`  | `ClassValue`                   |            | Class for the buttons of the list. |
| `buttonStyle`  | `StyleValue`                   |            | Style for the buttons of the list. |
| `vid`          | `string`                       |            | The key of the validation rules. The errors of this key are shown on the textarea. |
| `index`        | `number`                       |            | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |
| `memoryKey`    | `string`                       |            | Saves the value to `localStorage`, and restores it the next time the input is shown. See [Memorizing Values](../../README.md#-memorizing-values). |

##### 📣 Events

| Event               | Payload                        | Description |
| ------------------- | ------------------------------ | ----------- |
| `update:modelValue` | `(string \| number \| null)[]` | Emitted when the selection is applied with OK. |
| `emit:change`       | `(string \| number \| null)[]` | Emitted right after `update:modelValue`, with the same value. |
| `emit:listClosed`   | —                              | Emitted when the list is closed, whether the selection was applied or not. |

> 💡 `@change` is attached to the textarea inside, which is read-only and never fires a native `change` event. Listen to `emit:change` to receive the value.

##### 🛠️ Exposed Methods

| Method            | Returns                        | Description |
| ----------------- | ------------------------------ | ----------- |
| `getInstance`     | `HTMLTextAreaElement`          | Returns the textarea element. |
| `setFocus`        | `void`                         | Focuses the textarea. |
| `fireChange`      | `void`                         | Emits the same events as applying the selection, with the current `modelValue`. |
| `getCurrentValue` | `(string \| number \| null)[]` | Returns the current `modelValue`. |

##### 🎨 Styling

The textarea is a [`TextArea`](./text-area.md), and uses its CSS variables for the error state and the focus ring. The buttons of the list have no default style except for the layout, so style them with `buttonClass` or your CSS.

| CSS variable        | Default     | Description |
| ------------------- | ----------- | ----------- |
| `--dwui-background-dropdown`   | `#ffffff` (light)<br>`#2d2f34` (dark) | Background of the dropdown panel. |
| `--dwui-border-color-dropdown` | `#dddddd` (light)<br>`#4a4d55` (dark) | Border color of the dropdown panel. |
| `--dwui-color-text-dropdown`   | `#000000` (light)<br>`#e6e6e6` (dark) | Text color of the dropdown panel. |
