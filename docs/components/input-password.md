#### InputPassword

A password input. It filters what the user types and shows validation errors from the error observer.

```vue
<template>
  <InputPassword
    v-model="form.password"
    vid="password"
    allow-type="ascii"
    autocomplete="new-password"
  />
</template>
```

[Try it in the demo](https://digitalwalletcorp.github.io/vue-forms/demo/#input-password)

> 💡 **Usage Notes**
> * The root element is the `<input type="password">` itself. Attributes such as `class`, `style`, `id`, `name`, `placeholder`, `maxlength`, `autocomplete`, `readonly`, and `disabled` are passed directly through to it.
> * When the error observer has an error for `vid`, the `dwui-error` class is added and the messages are shown in a tooltip on the right. See [Validation](../../README.md#-validation) for how to provide the error observer.

##### 🔧 Props

| Prop          | Type                       | Default | Description |
| ------------- | -------------------------- | ------- | ----------- |
| `modelValue`  | `string \| null`           |         | The bound value. |
| `vid`         | `string`                   |         | The key of the validation rules. The errors of this key are shown on this input. |
| `index`       | `number`                   |         | The index for rules defined as arrays. Errors are looked up by `` `${vid}[${index}]` `` as well as `vid`. |
| `allowType`   | `AllowType`                |         | Removes characters that do not match the type while typing. See [Allow Types](./input-text.md#allow-types). |
| `allowRegexp` | `string \| RegExp \| null` |         | Removes characters that make the value not match the regular expression while typing. |

##### 📣 Events

| Event               | Payload  | Description |
| ------------------- | -------- | ----------- |
| `update:modelValue` | `string` | Emitted on input. |
| `emit:blur`         | `string` | Emitted when the input loses focus, with the text of the input. |
| `emit:enter`        | `string` | Emitted when Enter is pressed outside of IME composition, with the text of the input. |

##### 🛠️ Exposed Methods

| Method            | Returns            | Description |
| ----------------- | ------------------ | ----------- |
| `getInstance`     | `HTMLInputElement` | Returns the input element. |
| `setFocus`        | `void`             | Focuses the input. |
| `fireBlur`        | `void`             | Emits `emit:blur` with the text of the input. |
| `getCurrentValue` | `string`           | Returns the text of the input. |

##### 🎨 Styling

| CSS variable        | Default     | Description |
| ------------------- | ----------- | ----------- |
| `--dwui-background-form-error`     | `#fed0e0` (light)<br>`#5c2633` (dark)   | Background while the input has an error. |
| `--dwui-border-color-form-error`   | `orangered` (light)<br>`#ff7b5c` (dark) | Border color while the input has an error. |
| `--dwui-color-text-form-error`     | `#000000` (light)<br>`#ffe3ea` (dark)   | Text color while the input has an error. |
| `--dwui-outline-width-focus-ring`  | `2px`                                   | Width of the focus ring. |
| `--dwui-outline-color-focus-ring`  | `Highlight`                             | Color of the focus ring. |
| `--dwui-outline-offset-focus-ring` | `2px`                                   | Offset of the focus ring. |

> 💡 Set the background and the text color as a pair, so that the text stays readable on the error background in every theme.
