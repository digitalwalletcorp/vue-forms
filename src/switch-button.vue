<!--
スイッチボタン
チェックボックスをスイッチの見た目で表示する。ON/OFFでbooleanを束縛する
-->
<template>
  <div
    v-error-tooltip="errorMessage"
    class="dwui-switch-button"
    :class="{ 'dwui-error': hasError }"
    v-bind="rootAttrs(attrs)"
  >
    <label>
      <input
        ref="refInputCheckBox"
        type="checkbox"
        role="switch"
        :checked="props.modelValue"
        v-bind="controlAttrs(attrs)"
        @change="onChange"
      >
      <span class="dwui-switch-button-label">
        <span class="dwui-switch-button-label-off"><slot name="label-off">{{ props.labelOff == null ? undefined : resolveLabel(props.labelOff) }}</slot></span>
        <span class="dwui-switch-button-label-on"><slot name="label-on">{{ props.labelOn == null ? undefined : resolveLabel(props.labelOn) }}</slot></span>
      </span>
      <span class="dwui-switch-button-handle" />
    </label>
  </div>
</template>

<script setup lang="ts">
import { ref, useAttrs } from 'vue';
import { useInputError } from '@/helpers/error-observer';
import { vErrorTooltip } from '@/internal/error-tooltip';
import { controlAttrs, rootAttrs, useLabelResolver } from '@/internal/form-helper';
import { useMemorizedModel } from '@/internal/memorized-value';
import type { LabelText } from '@/types/form';

// ルートは入れ物のため、class・style以外の属性は内側の入力要素に渡す
defineOptions({ inheritAttrs: false });

export interface Props {
  /** バリデーションルールのキー。errorObserverからこの入力のエラーを引く */
  vid?: string;
  /** バインド値。trueのときON */
  modelValue?: boolean;
  /** インデックス番号(ツールチップの添字) */
  index?: number;
  /** 入力値を記憶するキー。指定すると値をlocalStorageに保存し、次に表示したときに復元する */
  memoryKey?: string;
  /** ONのときのラベル。label-onスロットを渡した場合はスロットが優先される */
  labelOn?: LabelText;
  /** OFFのときのラベル。label-offスロットを渡した場合はスロットが優先される */
  labelOff?: LabelText;
}
const props = withDefaults(defineProps<Props>(), {
  modelValue: false
});

export interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'emit:change', value: boolean): void;
}
const emit = defineEmits<Emits>();

const { resolveLabel } = useLabelResolver();

useMemorizedModel<boolean>(props.memoryKey, {
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
  validate: value => typeof value === 'boolean'
});

export interface Slots {
  'label-on'?(): unknown;
  'label-off'?(): unknown;
}
defineSlots<Slots>();

const attrs = useAttrs();

const { hasError, message: errorMessage } = useInputError(() => props.vid, () => props.index);

const refInputCheckBox = ref<HTMLInputElement>();

const onChange = (e: Event) => {
  handleChange(e.target as HTMLInputElement);
};

/**
 * update:modelValueとemit:changeを同じ値で発火する
 *
 * @param {boolean} value バインド値
 */
const emitChange = (value: boolean): void => {
  emit('update:modelValue', value);
  emit('emit:change', value);
};

/**
 * 値が変わったときの処理。実際のchangeとfireChangeの両方から呼ぶ
 *
 * @param {HTMLInputElement} target 入力要素
 */
const handleChange = (target: HTMLInputElement): void => {
  emitChange(target.checked);
};

defineExpose({
  /**
   * INPUTエレメントを返す
   */
  getInstance: (): HTMLInputElement | undefined => {
    return refInputCheckBox.value;
  },
  /**
   * ON/OFFの表示を設定する。バインド値は変更しない
   *
   * @param {boolean} value
   */
  setChecked: (value: boolean): void => {
    refInputCheckBox.value!.checked = value;
  },
  /**
   * INPUTエレメントにFocusを設定する
   */
  setFocus: (): void => {
    refInputCheckBox.value!.focus();
  },
  /**
   * INPUTエレメントのChangeイベントを発火する
   */
  fireChange: (): void => {
    handleChange(refInputCheckBox.value!);
  },
  /**
   * 現在の設定値を返す
   *
   * @returns {boolean}
   */
  getCurrentValue: (): boolean => {
    return refInputCheckBox.value!.checked;
  }
});
</script>

<style>
:where(.dwui-switch-button) {
  position: relative;
  display: inline-block;
  vertical-align: top;
  width: 3.85em;
  height: 1.65em;
  border-radius: 0.85em;
  cursor: pointer;
}

/* クリックで切り替わる範囲をスイッチ全体に広げる */
:where(.dwui-switch-button > label) {
  display: block;
  height: inherit;
  border-radius: inherit;
}

/* inputは透明にして重ね、見た目は後ろの溝とつまみで描く */
:where(.dwui-switch-button > label > input) {
  position: absolute;
  top: 0;
  left: 0;
  margin: 0;
  opacity: 0;
}

:where(.dwui-switch-button-label) {
  position: relative;
  display: block;
  height: inherit;
  border-radius: inherit;
  background: var(--dwui-background-switch-button, light-dark(#eceeef, #4a4d55));
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12), inset 0 0 2px rgba(0, 0, 0, 0.15);
  font-size: 0.85em;
  transition: opacity 0.15s ease-out, background 0.15s ease-out;
}

:where(.dwui-switch-button > label > input:checked ~ .dwui-switch-button-label) {
  background: var(--dwui-background-switch-button-checked, #47a8d8);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.15), inset 0 0 3px rgba(0, 0, 0, 0.2);
}

/* inputは透明なので、エラーは見えている溝のoutlineで示す。フォーカスリングもoutlineなので、フォーカス中はリングが優先される */
:where(.dwui-switch-button.dwui-error > label > .dwui-switch-button-label) {
  outline: 1px solid var(--dwui-border-color-form-error, light-dark(orangered, #ff7b5c));
  outline-offset: 1px;
}

/* inputは透明なので、フォーカスリングは見えている溝に描く */
:where(.dwui-switch-button > label > input:focus-visible ~ .dwui-switch-button-label) {
  outline: var(--dwui-outline-width-focus-ring, 2px) solid var(--dwui-outline-color-focus-ring, Highlight);
  outline-offset: var(--dwui-outline-offset-focus-ring, 2px);
}

:where(.dwui-switch-button-label-off, .dwui-switch-button-label-on) {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  line-height: 1;
  transition: inherit;
}

:where(.dwui-switch-button-label-off) {
  right: 0.6em;
  color: var(--dwui-color-text-switch-button, light-dark(#aaaaaa, #a0a4ab));
}

:where(.dwui-switch-button-label-on) {
  left: 0.6em;
  color: var(--dwui-color-text-switch-button-checked, #ffffff);
  opacity: 0;
}

:where(.dwui-switch-button > label > input:checked ~ .dwui-switch-button-label .dwui-switch-button-label-off) {
  opacity: 0;
}

:where(.dwui-switch-button > label > input:checked ~ .dwui-switch-button-label .dwui-switch-button-label-on) {
  opacity: 1;
}

:where(.dwui-switch-button-handle) {
  position: absolute;
  top: 0.075em;
  left: 0;
  width: 1.5em;
  height: 1.5em;
  border-radius: 0.75em;
  background: var(--dwui-background-switch-button-handle, linear-gradient(0.25turn, #888484 0%, #b4abab 50%, #888484 100%));
  box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.2);
  transition: left 0.15s ease-out;
}

:where(.dwui-switch-button > label > input:checked ~ .dwui-switch-button-handle) {
  left: calc(3.85em - 1.5em - 0.075em);
  box-shadow: -1px 1px 5px rgba(0, 0, 0, 0.2);
}

:where(.dwui-switch-button > label > input:disabled ~ .dwui-switch-button-label, .dwui-switch-button > label > input:disabled ~ .dwui-switch-button-handle) {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
