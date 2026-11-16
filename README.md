# Vue Forms

Form components for Vue 3.

**[Open the interactive demo](https://digitalwalletcorp.github.io/vue-forms/demo/)** to try every component, run the validation, and switch the language and the theme.

#### ✨ Features

* **Validation built in**: Define rules, run `doValidate`, and inputs show their errors with a tooltip. Error messages are translated with vue-i18n of your app, or given as plain texts.
* **Memorized inputs**: Give an input `memory-key`, and it keeps its value, such as a search condition, and restores it the next time the page is shown.
* **Tree-shaking**: Only import what you use. Importing a single component won't bundle the rest of the library.
* **Easy overrides**: Default styles use zero specificity (`:where()`), so your own CSS always wins.

#### 📦 Installation

```bash
npm install @digitalwalletcorp/vue-forms @digitalwalletcorp/vue-svg-icons
# or
yarn add @digitalwalletcorp/vue-forms @digitalwalletcorp/vue-svg-icons
```

> ##### ⚠️ Requirements
>
> * **Vue 3.5.29+**: Props are typed with Vue's `ClassValue`, which is exported since Vue 3.5.29.
> * **@digitalwalletcorp/vue-svg-icons 1.15.3+**: Used for the icons in components.

#### 📖 Usage

Choose the import method that fits your project requirements:

| Import Method | Bundle Size | Component Syntax | Recommended Use Case |
| --- | --- | --- | --- |
| [Import individually](#1-import-components-individually)  | 🟢 Minimal (Tree-shakable) | Explicit `import` per file | When optimizing bundle size is a priority |
| [Register all components globally (Vue)](#2-register-all-components-globally-vue) | 🟡 Full Library Included | Auto-available (no imports) | Rapid prototyping or internal admin dashboards |
| [Register components globally (Nuxt)](#3-register-components-globally-nuxt) | 🟢 Auto-optimized | Auto-imported globally | Standard Nuxt applications |

##### 1. Import components individually

```vue
<script setup lang="ts">
import { InputText } from '@digitalwalletcorp/vue-forms';
</script>

<template>
  <InputText v-model="name" vid="name" />
</template>
```

##### 2. Register all components globally (Vue)

```ts
// main.ts
import { createApp } from 'vue';
import { registerComponents } from '@digitalwalletcorp/vue-forms/register';
import App from './App.vue';

const app = createApp(App);
registerComponents(app);
app.mount('#app');
```

##### 3. Register components globally (Nuxt)

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@digitalwalletcorp/vue-forms/nuxt']
});
```

##### 🔤 Types

The props, events and slots of each component are exported as types named `<Component>Props`, `<Component>Emits` and `<Component>Slots`, such as `InputTextProps` and `InputTextEmits`.
Use them when you wrap a component in your own component.

```vue
<script setup lang="ts">
import { InputText } from '@digitalwalletcorp/vue-forms';
import type { InputTextProps } from '@digitalwalletcorp/vue-forms';

const props = defineProps<InputTextProps>();
</script>

<template>
  <InputText v-bind="props" class="app-input" />
</template>
```

The other exported types are listed below.

| Type | Description |
| ---- | ----------- |
| `ValidationRule`, `ValidationMessage`, `ValidationBindParam` | A validation rule, its `code` and `bind` or `message` part, and an element of `bind`. See [Validation](#-validation). |
| `ValidationError`, `ErrorItem` | The error observer, which maps a key to its errors, and an error stored in it by `doValidate`. |
| `VueFormsOptions`, `VueFormsTranslate`, `VueFormsMessageKey` | The options of the `VueForms` plugin, its `translate` function, and a key of `vueFormsMessages`. See [Translation](#-translation). |
| `InputDateOptions`, `InputDateHoliday` | The `inputDate` options of `VueFormsOptions`, and a holiday returned by its `fetchHolidays`. See [`InputDate`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-date.md). |
| `MemorizedValueOptions` | The `memorizedValue` options of `VueFormsOptions`, which separate the memory per user. See [Memorizing Values](#-memorizing-values). |
| `LabelText`, `LabelCode` | A text shown by the components. It can be a string (translated if it is a key), a `{ code, bind }` object (`LabelCode`), or a function. See [Labels](#️-labels). |
| `ValueLabelPair`, `GroupValueLabelPair` | An option, and a group of options, of `SelectBox`, `MultiSelectBox`, `InputRadio` and `InputRange`. |
| `InputDateLabels`, `ToggleInputPasswordLabels`, `MultiSelectBoxLabels` | The `labels` prop of `InputDate`, `ToggleInputPassword` and `MultiSelectBox`. |
| `AllowType` | The `allowType` prop of `InputText`, `TextArea`, `InputPassword` and `ToggleInputPassword`. |
| `StringModelType`, `NumberModelType`, `BooleanModelType` | The types of `modelValue` of the components that bind a selected value, such as `SelectBox`. |
| `VueFormsError` | The error thrown by the library, such as by `doValidate` for a missing observer. |

##### 📐 Stylesheet

Import the stylesheet for the default styles of the components.

* **Vue:** Import in your entry file.

```ts
// main.ts
import '@digitalwalletcorp/vue-forms/style.css';
import '@digitalwalletcorp/vue-svg-icons/style.css'; // Required for components using icons from vue-svg-icons
```

* **Nuxt:** Add to your config array.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: [
    '@digitalwalletcorp/vue-forms/style.css',
    '@digitalwalletcorp/vue-svg-icons/style.css' // Required for components using icons from vue-svg-icons
  ]
});
```

##### 📏 Sizes

The spaces around the texts, such as paddings, gaps, and margins, are set in `em`, so that they follow the font size of your application.
The defaults are the `em` values that give the pixel sizes below at a font size of `12px`.
Line elements (borders, outlines, shadows) and non-text component sizes are set in `px`.

| px | em |
| -- | ------ |
| 2  | 0.17   |
| 3  | 0.25   |
| 4  | 0.33   |
| 5  | 0.4    |
| 6  | 0.5    |
| 8  | 0.67   |
| 10 | 0.83   |
| 12 | 1      |
| 14 | 1.17   |
| 16 | 1.33   |
| 18 | 1.5    |
| 20 | 1.67   |
| 22 | 1.83   |
| 28 | 2.33   |
| 30 | 2.5    |

#### 🧱 Root Elements & Style Guidelines

Components are categorized into two types based on their root DOM element. Knowing the difference helps you style them correctly and apply HTML attributes/events as expected.

##### Summary

| Kind | Components | Root DOM Element | How attributes & events work | How to style inner elements |
| :--- | :--- | :--- | :--- | :--- |
| **Form Element Root** | `InputText`, `InputPassword`, `InputNumber`, `InputFile`, `TextArea`, `SelectBox` | The HTML `<input>`, `<select>`, or `<textarea>` itself | Passed directly to the form element (e.g., `id`, `placeholder`, `disabled`, `@focus`, `@paste`). | Standard CSS selectors work directly on the root element. |
| **Wrapped in `<div>`** | `InputRadio`, `InputCheckBox`, `MultiInputCheckBox`, `SwitchButton`, `ToggleInputPassword`, `MultiSelectBox`, `InputDate`, `InputDataList`, `InputRange` | A parent `<div>` wrapping the control, labels, or extra UI elements | Root `<div>` receives `class` and `style`. Other attributes and events are passed to the inner form element. | Use component props (e.g., `inputClass`, `labelClass`) to style inner elements. |

#### Key Behavioral Differences

1. **Layout & Spacing (Margins & Widths)**
   Because CSS `class` and `style` attributes **always apply to the root element** of every component, adding `margins` or `widths` works predictably across all components in the library.
2. **Attribute & Event Passthrough**
   - **Form Element Root:** Behaves like a native HTML form element. Any attribute (`aria-*`, `autocomplete`) or listener (`@blur`, `@keydown`) attaches directly to the input itself.
   - **Wrapped in `<div>`:** `class` and `style` land on the outer `<div>` wrapper. Any other attribute (`id`, `aria-*`) or listener (`@focus`, `@keydown`) attaches to the inner form element.

#### ✅ Validation

Create an error observer with `useErrorObserver`, and run `doValidate` with your rules. Each input shows the errors whose key matches its `vid`.

```vue
<script setup lang="ts">
import { reactive } from 'vue';
import { doValidate, InputText, useErrorObserver } from '@digitalwalletcorp/vue-forms';
import type { ValidationRule } from '@digitalwalletcorp/vue-forms';

const form = reactive({ name: '' });
const errorObserver = useErrorObserver();

const onClickSave = () => {
  const rules: Record<string, ValidationRule[]> = {
    name: [{ rule: !form.name, code: 'message.required', bind: ['label.name'] }]
  };
  if (!doValidate(errorObserver, rules)) {
    return;
  }
  // save
};
</script>

<template>
  <InputText v-model="form.name" vid="name" />
  <button type="button" @click="onClickSave">Save</button>
</template>
```

```ts
// Rule Structure
type ValidationBindParam = string | number | (string | number)[];

type ValidationMessage =
  | { code: string; bind?: ValidationBindParam[]; message?: never }
  | { message: string | (() => string); code?: never; bind?: never };

type ValidationRule = ValidationMessage & {
  rule: boolean | boolean[];
  key?: string | string[];
  condition?: 'valid' | 'invalid';
  ruleId?: string;
  prerequisite?: string | string[];
};
```

##### Rule Configuration (`ValidationRule`)

| Property       | Type                     | Default | Description |
| -------------- | ------------------------ | ------- | ----------- |
| `rule`         | `boolean` \| `boolean[]` |         | Trigger condition for the error. By default, evaluating to `true` triggers an error (reversed when `condition: 'valid'`). Pass a `boolean[]` to evaluate array/row-based items. |
| `key`          | `string` \| `string[]`   |         | (Optional) A value stored as `key` of the error item. In row-based checks, an array gives the value of each row. |
| `code`         | `string`                 |         | The translation key of the error message, translated with `bind` (see [Translation](#-translation)). When it is not a translation key of your app, it is shown as it is. Specify either `code` or `message`. |
| `bind`         | `ValidationBindParam[]`  |         | (Optional) Parameters put into the message of `code`. A string is translated when it is a translation key, and shown as it is otherwise. A number is shown as it is. In row-based checks, `'$index'` is replaced with the 1-based row index, and an array gives the parameter of each row. Not used with `message`. |
| `message`      | `LabelText`              |         | The error message as a [`LabelText`](#️-labels). Specify either `code` or `message`. |
| `condition`    | `'valid'` \| `'invalid'` |         | (Optional) Inverts rule evaluation logic. When set to `'valid'`, evaluating to `false` triggers an error. |
| `ruleId`       | `string`                 |         | (Optional) The ID of the rule, referred to by `prerequisite` of other rules. |
| `prerequisite` | `string` \| `string[]`   |         | (Optional) The rules that this rule depends on. If one of them already has an error, this rule evaluation is skipped. Specify `ruleId` for a rule of the same key, or `key.ruleId` for a rule of another key. In row-based checks, the rule of the same row is referred to. With `key.ruleId`, the rule of a key without rows (e.g., a header item) is also referred to. |

##### Key Behaviors & Scope
- **Array Rules (`rule: boolean[]`):** Each element is checked independently per row. Errors are stored under the indexed key format `${key}[${index}]` matching the input's `index` prop.

- **Observer Scope (`useErrorObserver`):** Provides the error observer context to all child components beneath the caller. Invoke this in form-holding parent containers (pages, layouts, or modal dialogs). Modals with their own observer instance keep error states isolated from the parent page.

| Function           | Description |
| ------------------ | ----------- |
| `useErrorObserver` | Creates an error observer, provides it to the components below, and returns it. Call it in `setup`. |
| `useInputError`    | Returns `hasError` and `message` of a `vid` (and `index`) as computed refs, from the provided observer. Call it in `setup` of your own input component. |
| `useErrorMessages` | Returns `formatErrors`, which turns the errors of an observer into lines of `key: message`, translated like the tooltips. Call it in `setup`. |
| `doValidate`       | Checks the rules, stores the errors in the error observer, and returns `true` when there is none. When item keys are given, only those rules are checked and only their previous errors are cleared. Passing an `index` allows validating a single row in a list, storing errors under an indexed key like `key[index]`. |
| `clearErrors`      | Clears the errors of the given keys, or all errors when no key is given. |
| `extractErrors`    | Returns the errors of the given keys, or all errors when no key is given. |
| `containsError`    | Returns whether there is an error for the given keys, or any error when no key is given. |
| `hasInputError`    | Returns whether there is an error for a `vid` (and `index`), from an observer given as the argument. |

`clearErrors`, `extractErrors`, and `containsError` take a key, a regular expression, or an array of them.
A key also matches its indexed keys, such as `rows[0]`, and a regular expression is tested against the error keys.

`doValidate` throws `VueFormsError` when the error observer is missing or an item key is not in the rules.

To show the errors together, for example in a dialog, `formatErrors` of `useErrorMessages` returns one line per error.
It takes the same keys as `extractErrors`.

```ts
import { useErrorMessages } from '@digitalwalletcorp/vue-forms';

const { formatErrors } = useErrorMessages();

const onClickSave = () => {
  if (!doValidate(errorObserver, rules)) {
    // ['name: Name is required', 'rows[0]: Row 1 is invalid']
    showErrors(formatErrors(errorObserver));
  }
};
```

`useErrorObserver` provides the observer with `errorObserverKey`.
Inject it with the key to read the errors in your own component or composable, or provide an observer you created elsewhere with the key.

```ts
import { inject } from 'vue';
import { errorObserverKey } from '@digitalwalletcorp/vue-forms';

const errorObserver = inject(errorObserverKey);
```

##### 💬 Error Tooltip

Each input shows its error messages in a tooltip on its right, while the mouse is over it or the focus is inside it.
The tooltip uses the HTML `popover` attribute. Ensure your target browsers support the Popover API.

To show the errors of your own input component in the same way, use the `vErrorTooltip` directive with the `message` of `useInputError`.
While there is a message, the directive sets `aria-invalid` and `aria-describedby` on the element, or on the `input`, `select` and `textarea` elements inside it when it is placed on a wrapper.

```vue
<script setup lang="ts">
import { useInputError, vErrorTooltip } from '@digitalwalletcorp/vue-forms';

const props = defineProps<{ vid?: string }>();
const { hasError, message } = useInputError(() => props.vid);
</script>

<template>
  <input v-error-tooltip="message" :class="{ 'my-error': hasError }">
</template>
```

| CSS variable                             | Default                         | Description |
| ---------------------------------------- | ------------------------------- | ----------- |
| `--dwui-background-form-tooltip-error`   | `#cf1e5c`                       | Background of the tooltip and its arrow. |
| `--dwui-border-color-form-tooltip-error` | Same as the background          | Border color of the tooltip. |
| `--dwui-color-text-form-tooltip-error`   | `aliceblue`                     | Text color of the tooltip. |
| `--dwui-padding-form-tooltip-error`      | `0.5em 0.83em`                  | Padding of the tooltip. |
| `--dwui-radius-form-tooltip-error`       | `4px`                           | Corner radius of the tooltip. |
| `--dwui-max-width-form-tooltip-error`    | `calc(100vw - 16px)`            | Maximum width of the tooltip. |
| `--dwui-max-height-form-tooltip-error`   | `calc(100vh - 16px)`            | Maximum height of the tooltip. Messages taller than this scroll inside it. |
| `--dwui-box-shadow-form-tooltip-error`   | `0 2px 8px rgba(0, 0, 0, 0.25)` | Shadow of the tooltip. |

##### 🏷️ Labels

The texts you pass to the components, such as the labels of `items` of `SelectBox`, `item` of `InputRadio` and `labels` of `InputDate`, are `LabelText`.
When your app uses vue-i18n, you can pass a translation key as a string, and it will be automatically translated. See [Translation](#-translation) for details.

```ts
const currencies: ValueLabelPair<string, LabelText>[] = [
  {
    value: 'JPY',
    label: 'item.currency.jpy' // Translated, and follows a change of the language
  },
  {
    value: 'USD',
    label: 'US Dollar'
  }
];
```

> 💡 **Note:** A string that only happens to be the same as a translation key is also translated. Pass a function to show such a string as it is.

| Form | Shown as |
| ---- | -------- |
| `string` | The translation when the string is a translation key of your app. Otherwise the string as it is. |
| `{ code: string; bind?: unknown[] }` (`LabelCode`) | The translation of `code` with the values of `bind` put into the message. A string in `bind` is also translated when it is a translation key. When `code` is not a translation key, `code` is shown as it is. |
| `() => string` | The string that the function returns, as it is. The function is called each time the text is rendered. |

The group name `optGroup` of `GroupValueLabelPair` has the same type as the labels of the options, and it is shown in the same way.

##### 🌐 Translation

This library works with [vue-i18n](https://vue-i18n.intlify.dev/) (in Composition API mode) for automatic translation, without depending on it.

When your app uses vue-i18n, the labels, the error messages and the texts of the components are translated with it, and the names of months and days of the week in `InputDate` follow its locale.
The translation works with the Composition API mode (`legacy: false`) and the global injection, which is on by default.

```ts
// Vue: main.ts
import { createApp } from 'vue';
import { createI18n } from 'vue-i18n';
import { vueFormsMessages } from '@digitalwalletcorp/vue-forms';

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: {
    en: {
      ...vueFormsMessages,
      'message.required': '{0} is required'
    }
  }
});

createApp(App).use(i18n).mount('#app');
```

To translate with another i18n library, register the `VueForms` plugin with `translate`, and with `locale` for the names of months and days of the week.
`translate` receives a key and the parameters to put into the message, and returns the key as it is when it has no message for the key.
Without vue-i18n and `translate`, the texts are shown as they are, and the texts of the components are English.

```ts
app.use(VueForms, {
  translate: (key, params) => myI18n.has(key) ? myI18n.translate(key, params) : key,
  locale: () => myI18n.locale
});
```

In Nuxt, register it in a plugin with `nuxtApp.vueApp.use`, as in [Memorizing Values](#-memorizing-values).

The texts of the components are translated by the keys below, and `vueFormsMessages` holds them with the English texts.
Spread it into your messages, as above, and translate the texts in the other locales.
Each component also takes a `labels` prop to change its texts in one place. See [`InputDate`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-date.md), [`ToggleInputPassword`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/toggle-input-password.md), and [`MultiSelectBox`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/multi-select-box.md).

| Key                                   | English |
| ------------------------------------- | ------- |
| `dwui.input-date.invalid-date`        | `Invalid date` |
| `dwui.input-date.invalid-time`        | `Invalid time` |
| `dwui.input-date.invalid-format`      | `Invalid format` |
| `dwui.input-date.open-calendar`       | `Open calendar` |
| `dwui.input-date.open-time-picker`    | `Open time picker` |
| `dwui.input-date.select-month`        | `Select a month` |
| `dwui.input-date.previous-year`       | `Previous year` |
| `dwui.input-date.previous-month`      | `Previous month` |
| `dwui.input-date.this-month`          | `This month` |
| `dwui.input-date.next-month`          | `Next month` |
| `dwui.input-date.next-year`           | `Next year` |
| `dwui.toggle-input-password.show`     | `Show password` |
| `dwui.toggle-input-password.hide`     | `Hide password` |
| `dwui.toggle-input-password.create`   | `CREATE` |
| `dwui.multi-select-box.ok`            | `OK` |
| `dwui.multi-select-box.select-all`    | `SELECT ALL` |
| `dwui.multi-select-box.clear`         | `CLEAR` |
| `dwui.multi-select-box.close`         | `CLOSE` |

`InputDate` also has keys for the format of the year and month in its header and for the labels of the time. See [`InputDate`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-date.md#labels).

##### ⚙️ Adapting to your application

**🎨 Dark Mode & Theme Support**

Components automatically adapt to your application's color-scheme (supporting both light and dark modes natively).

- **Follow OS Setting:** Add `:root { color-scheme: light dark; }` to your global CSS.
- **Custom Theme Switching:** Change the CSS `color-scheme` property on `:root` or a parent container (e.g., `color-scheme: dark`). The components and native form controls will switch automatically.
- **No Theme Switching:** Add `:root { color-scheme: light; }` to your global CSS, and the components are displayed in light mode.

> ⚠️ **Declare `color-scheme` even if you don't switch themes**
> This library uses the CSS `light-dark()` function for theming. Some build tools, when optimizing for older browsers, require a `color-scheme` declaration to correctly process these styles. Without it, default styles (like backgrounds and borders) may be missing in the production build, even if they appear correctly on the development server. To prevent this, please declare `color-scheme` in your global CSS.

**🛠️ Customizing Styles (`--dwui-*` Variables)**

Default styles use CSS variables (`--dwui-*`) and zero-specificity selectors (`:where()`), making them easy to override. The variables of each component are listed in its document. [docs/dwui-variables.css](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/dwui-variables.css) lists all of them with their default values, grouped by the component they apply to. Copy the lines you want to change into your own `dwui-variables.css`.

We recommend creating a `dwui-variables.css` file to map your application's design tokens to the library's `--dwui-*` variables, and importing it after the library stylesheet. If you use both `vue-forms` and `vue-core`, you can use a single `dwui-variables.css` file for both libraries, as they share common variables like those for focus rings.

```css
/* dwui-variables.css */
:root {
  --dwui-background-form-error: var(--background-form-error);
  --dwui-border-color-form-error: var(--border-color-form-error);
  --dwui-color-text-form-error: var(--color-text-form-error);
  --dwui-outline-width-focus-ring: var(--outline-width-focus-ring);
  --dwui-outline-color-focus-ring: var(--outline-color-focus-ring);
  --dwui-outline-offset-focus-ring: var(--outline-offset-focus-ring);
}
```

#### 💾 Memorizing Values

Give an input `memory-key`, and it saves its value to `localStorage` and restores it the next time the page is shown.
Use it for a value the user sets every time, such as a search condition.

```vue
<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { MultiInputCheckBox, SelectBox } from '@digitalwalletcorp/vue-forms';
import type { LabelText, ValueLabelPair } from '@digitalwalletcorp/vue-forms';

const searchCondition = reactive({
  currency: '',
  statuses: [] as string[]
});

const currencies: ValueLabelPair<string, LabelText>[] = [
  {
    value: 'JPY',
    label: 'Japanese Yen'
  },
  {
    value: 'USD',
    label: 'US Dollar'
  }
];

onMounted(() => {
  // The memorized values are already restored here, so the first search uses them
  search(searchCondition);
});
</script>

<template>
  <SelectBox v-model="searchCondition.currency" :items="currencies" memory-key="currency" />
  <MultiInputCheckBox
    v-for="status in ['open', 'closed']"
    :key="status"
    v-model="searchCondition.statuses"
    :value="status"
    memory-key="statuses"
  >
    {{ status }}
  </MultiInputCheckBox>
</template>
```

- **Inputs:** `InputText`, `InputNumber`, `InputDate`, `TextArea`, `SelectBox`, `MultiSelectBox`, `InputDataList`, `InputCheckBox`, `SwitchButton`, `MultiInputCheckBox` and `InputRadio` take `memory-key`.
- **When:** The value is restored by updating its `v-model` binding when the component is mounted (before the page's `onMounted` hooks). This restoration does not trigger an `emit:change` event. Any subsequent changes to the value are automatically saved.
- **Scope:** The memory is identified by the route definition (`/detail/:id`, not `/detail/123`), the names of the components from the page down to the input, and `memory-key`.
- **Shared values:** When multiple inputs bind to the same data (e.g., a group of `MultiInputCheckBox` components created with `v-for`), give them the same `memory-key`. They will all be treated as a single memorized value.
- **Type check:** A saved value is restored only when it matches the type of the input, such as `modelType` of `SelectBox`, or an array of strings or numbers for `MultiSelectBox`. A value of another type is forgotten.
- **Forgetting values:** Call `clearMemorizedValues()` to forget every memorized value, or `clearMemorizedValues(namespace)` to forget the values of one user.
- **Per-user memory:** On a shared device, register `VueForms` with `memorizedValue.namespace` that returns a value identifying who is using the application, such as the user ID. The values are then memorized and restored per user. While `namespace` returns `undefined`, or without the option, the values are shared by every user.

```ts
// Vue: main.ts
import { createApp } from 'vue';
import { VueForms } from '@digitalwalletcorp/vue-forms';

const app = createApp(App);
app.use(VueForms, {
  memorizedValue: { namespace: () => userSession.userId }
});
app.mount('#app');
```

```ts
// Nuxt: plugins/vue-forms.ts
import { VueForms } from '@digitalwalletcorp/vue-forms';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(VueForms, {
    memorizedValue: { namespace: () => userSession.userId }
  });
});
```

> ⚠️ **Refactoring Impact**
> Renaming a component between the page and the input, or moving the input to another component, changes the identifier of the memory, and the value saved before is not restored.

#### 🧰 Components

| Component | Description |
| --------- | ----------- |
| [`InputCheckBox`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-check-box.md) | A checkbox with a label, bound to a pair of values. |
| [`InputDataList`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-data-list.md) | A single-line text input with suggestions. |
| [`InputDate`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-date.md) | A date and time input along a template, with a calendar and a time picker. |
| [`InputFile`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-file.md) | A file picker that binds the selected files. |
| [`InputNumber`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-number.md) | A number input that binds a number, with range correction and a limit of decimal digits. |
| [`InputPassword`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-password.md) | A password input with input filtering. |
| [`InputRadio`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-radio.md) | A radio button with a translated label. |
| [`InputRange`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-range.md) | A slider that binds a number, with tick marks and the current value. |
| [`InputText`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/input-text.md) | A single-line text input with input filtering and number conversion. |
| [`MultiInputCheckBox`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/multi-input-check-box.md) | A checkbox with a label that binds a group of checkboxes to one array. |
| [`MultiSelectBox`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/multi-select-box.md) | A multiple selection box that opens a selection list with checkboxes as a dropdown. |
| [`SelectBox`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/select-box.md) | A drop-down list with translated labels and option groups. |
| [`SwitchButton`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/switch-button.md) | A checkbox shown as an on/off switch, bound to a boolean. |
| [`TextArea`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/text-area.md) | A multi-line text input with input filtering and a maximum-length highlight. |
| [`ToggleInputPassword`](https://github.com/digitalwalletcorp/vue-forms/blob/main/docs/components/toggle-input-password.md) | A password input whose text can be shown and hidden, with a button that creates a password. |

#### 📜 License

This project is licensed under the MIT License. See the [LICENSE](https://opensource.org/licenses/MIT) file for details.
