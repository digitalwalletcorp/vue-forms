#### SwitchButton

A checkbox shown as an on/off switch. It binds a boolean, and shows validation errors from the error observer.

```vue
<template>
  <!-- Basic usage -->
  <SwitchButton
    v-model="form.notify"
    vid="notify"
    label-on="ON"
    label-off="OFF"
  />
  <!-- Customizing with slots and CSS variables -->
  <SwitchButton
    v-model="isDark"
    :style="{ '--dwui-background-switch-button': 'azure', '--dwui-background-switch-button-checked': 'darkslategray' }"
  >
    <template #label-off><SvgHighBrightness /></template>
    <template #label-on><SvgMoonPhases /></template>
  </SwitchButton>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { SwitchButton } from '@digitalwalletcorp/vue-forms';
// Icons can be imported from a library like @digitalwalletcorp/vue-svg-icons
import { SvgHighBrightness, SvgMoonPhases } from '@digitalwalletcorp/vue-svg-icons';

const form = reactive({ notify: true });
const isDark = ref(false);
</script>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#switch-button)

> 💡 **Usage Notes**
> * The root element is a `<div>` wrapping a `<label>`, which contains a transparent `<input type="checkbox" role="switch">`, the track with the labels, and the handle. Clicking anywhere on the switch toggles it.
> * `class` and `style` are applied to the root `<div>`. Other attributes and listeners, such as `id`, `name`, `disabled`, `aria-label`, and `@focus`, are applied to the checkbox inside.
> * The look of the track and the handle is changed with the CSS variables below, and the labels with the slots.
> * When the error observer has an error for `vid`, the `dwui-error` class is added to the root and the messages are shown in a tooltip on the right. The error is shown with an outline around the track. See [Validation](../../README.md#-validation) for how to provide the error observer.

##### 🔧 Props

| Prop         | Type      | Default | Description |
| ------------ | --------- | ------- | ----------- |
| `modelValue` | `boolean` |         | The bound value. `true` means on. |
| `labelOn`    | `LabelText` |         | The label shown while on. The `label-on` slot takes precedence. See [Labels](https://github.com/digitalwalletcorp/vue-forms/blob/main/README.md#️-labels) for details on `LabelText`. |
| `labelOff`   | `LabelText` |         | The label shown while off. The `label-off` slot takes precedence. See [Labels](https://github.com/digitalwalletcorp/vue-forms/blob/main/README.md#️-labels) for details on `LabelText`. |
| `vid`        | `string`  |         | The key of the validation rules. The errors of this key are shown on this switch. |
| `index`      | `number`  |         | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |
| `memoryKey`  | `string`  |         | Saves the value to `localStorage`, and restores it the next time the input is shown. See [Memorizing Values](../../README.md#-memorizing-values). |

##### 📣 Events

| Event               | Payload   | Description |
| ------------------- | --------- | ----------- |
| `update:modelValue` | `boolean` | Emitted when the switch is toggled. |
| `emit:change`       | `boolean` | Emitted right after `update:modelValue`, with the same value. |

> 💡 `@change` is attached to the checkbox inside and gives a DOM `Event`. Listen to `emit:change` to receive the value.

##### 🧩 Slots

| Slot        | Description |
| ----------- | ----------- |
| `label-on`  | Replaces the label shown while on. Elements such as icons can be placed. |
| `label-off` | Replaces the label shown while off. Elements such as icons can be placed. |

##### 🛠️ Exposed Methods

| Method            | Returns            | Description |
| ----------------- | ------------------ | ----------- |
| `getInstance`     | `HTMLInputElement` | Returns the checkbox element. |
| `setChecked`      | `void`             | Sets the on/off state shown on the switch. The bound value is not changed and no event is emitted. |
| `setFocus`        | `void`             | Focuses the switch. |
| `fireChange`      | `void`             | Runs the change handling with the current state of the switch, as if the user changed it, and emits the same events. |
| `getCurrentValue` | `boolean`          | Returns the on/off state. |

##### 🎨 Styling

The size of the switch follows the font size of the surrounding text.

| CSS variable        | Default     | Description |
| ------------------- | ----------- | ----------- |
| `--dwui-background-switch-button`         | `#eceeef` (light)<br>`#4a4d55` (dark)                              | Background of the track while off. |
| `--dwui-background-switch-button-checked` | `#47a8d8`                                                          | Background of the track while on. |
| `--dwui-color-text-switch-button`         | `#aaaaaa` (light)<br>`#a0a4ab` (dark)                              | Color of the label while off. |
| `--dwui-color-text-switch-button-checked` | `#ffffff`                                                          | Color of the label while on. |
| `--dwui-background-switch-button-handle`  | `linear-gradient(0.25turn, #888484 0%, #b4abab 50%, #888484 100%)` | Background of the handle. |
| `--dwui-border-color-form-error`          | `orangered` (light)<br>`#ff7b5c` (dark)                            | Color of the outline around the track while the switch has an error. |
| `--dwui-outline-width-focus-ring`         | `2px`                                                              | Width of the focus ring. |
| `--dwui-outline-color-focus-ring`         | `Highlight`                                                        | Color of the focus ring. |
| `--dwui-outline-offset-focus-ring`        | `2px`                                                              | Offset of the focus ring. |

> 💡 The focus ring is drawn on the track.
