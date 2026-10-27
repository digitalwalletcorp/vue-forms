#### ToggleInputPassword

A password input whose text can be shown and hidden, with an optional button that creates a password. It shows validation errors from the error observer.

```vue
<template>
  <ToggleInputPassword
    v-model="form.password"
    vid="password"
    :maxlength="20"
    :visible-create-button="true"
    button-class="btn btn-sm"
    @emit:password-created="onCreatePassword"
  />
</template>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#toggle-input-password)

> 💡 **Usage Notes**
> * The root element is a `<div>` containing the input, the toggle button, and, when `visibleCreateButton` is `true`, the create button. The input is an [`InputPassword`](./input-password.md) while hidden and an [`InputText`](./input-text.md) while shown.
> * `class` and `style` are applied to the root `<div>`. Other attributes and listeners, such as `id`, `name`, `placeholder`, `maxlength`, `aria-label`, and `@focus`, are applied to the input inside. Use `inputClass` / `inputStyle` for the input and `buttonClass` / `buttonStyle` for the create button.
> * While the password is shown, `autocomplete` is `off` regardless of the prop.
> * The create button is disabled while `readonly` or `disabled`.
> * Errors of `vid` are shown on the input in the same way as [`InputPassword`](./input-password.md).

##### 🔧 Props

| Prop                  | Type                       | Default | Description |
| --------------------- | -------------------------- | ------- | ----------- |
| `modelValue`          | `string \| null`           |         | The bound value. |
| `allowType`           | `AllowType`                |         | Removes characters that do not match the type while typing. See [Allow Types](./input-text.md#allow-types). |
| `allowRegexp`         | `string \| RegExp \| null` |         | Removes characters that make the value not match the regular expression while typing. |
| `visibleCreateButton` | `boolean`                  | `false` | Shows the create button. |
| `createPassword`      | `() => string`             |         | Creates a password when the create button is clicked. Defaults to a 12-character password including at least one digit, one lower-case letter, one upper-case letter, and one symbol. Give your own function to follow the password rules of your system. |
| `labels`              | `ToggleInputPasswordLabels` |         | The texts, as `string` or `() => string`: `show` and `hide` for the name read out for the toggle button, and `create` for the create button. An item not given comes from the translation of your application by `dwui.toggle-input-password.show`, `hide`, or `create`, or from English. See [Translation](../../README.md#-translation). |
| `readonly`            | `boolean`                  |         | Makes the input read-only. |
| `disabled`            | `boolean`                  |         | Disables the input. |
| `autocomplete`        | `string`                   |         | The `autocomplete` attribute of the input. |
| `inputClass`          | `ClassValue`               |         | Class for the input. |
| `inputStyle`          | `StyleValue`               |         | Style for the input. |
| `buttonClass`         | `ClassValue`               |         | Class for the create button. |
| `buttonStyle`         | `StyleValue`               |         | Style for the create button. |
| `vid`                 | `string`                   |         | The key of the validation rules. The errors of this key are shown on the input. |
| `index`               | `number`                   |         | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |

##### 📣 Events

| Event                  | Payload  | Description |
| ---------------------- | -------- | ----------- |
| `update:modelValue`    | `string` | Emitted on input, and when a password is created. |
| `emit:blur`            | `string` | Emitted when the input loses focus, with the text of the input. |
| `emit:enter`           | `string` | Emitted when Enter is pressed outside of IME composition, with the text of the input. |
| `emit:passwordCreated` | `string` | Emitted when a password is created, with the password. |

##### 🧩 Slots

| Slot     | Description |
| -------- | ----------- |
| `create` | Replaces the text of the create button, over `labels.create`. |

##### 🛠️ Exposed Methods

| Method            | Returns            | Description |
| ----------------- | ------------------ | ----------- |
| `getInstance`     | `HTMLInputElement` | Returns the input element shown now. |
| `setFocus`        | `void`             | Focuses the input shown now. |
| `fireBlur`        | `void`             | Runs the blur handling of the input shown now, as if it lost focus, and emits the same events. |
| `getCurrentValue` | `string`           | Returns the text of the input shown now. |

##### 🎨 Styling

| CSS variable        | Default     | Description |
| ------------------- | ----------- | ----------- |
| `--dwui-gap-toggle-input-password` | `0.17em`    | Space between the input and the buttons. |
| `--dwui-outline-width-focus-ring`  | `2px`       | Width of the focus ring of the buttons. |
| `--dwui-outline-color-focus-ring`  | `Highlight` | Color of the focus ring of the buttons. |
| `--dwui-outline-offset-focus-ring` | `2px`       | Offset of the focus ring of the buttons. |

> 💡 The toggle button shows only the eye icon, with no border and background. The create button has no default style, so style it with `buttonClass` or your CSS.
