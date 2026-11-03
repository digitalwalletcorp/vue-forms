<!--
チェックボックス
-->
<template>
  <div
    v-error-tooltip="errorMessage"
    class="dwui-input-check-box"
    :class="{ 'dwui-error': hasError }"
    v-bind="rootAttrs(attrs)"
  >
    <label>
      <input
        ref="refInputCheckBox"
        type="checkbox"
        :checked="props.modelValue === props.trueValue"
        :class="props.inputClass"
        :style="props.inputStyle"
        v-bind="controlAttrs(attrs)"
        @change="onChange"
      >
      <!-- スロットに複数の要素が入っても1つにまとめ、ラベルとして扱えるようにする -->
      <span
        :class="props.labelClass"
        :style="props.labelStyle"
      >
        <slot />
      </span>
    </label>
  </div>
</template>

<script setup lang="ts">
import { ref, useAttrs } from 'vue';
import type { ClassValue, StyleValue } from 'vue';
import { useInputError } from '@/helpers/error-observer';
import { vErrorTooltip } from '@/internal/error-tooltip';
import { controlAttrs, rootAttrs } from '@/internal/form-helper';
import { useMemorizedModel } from '@/internal/memorized-value';

// ルートは入れ物のため、class・style以外の属性は内側の入力要素に渡す
defineOptions({ inheritAttrs: false });

export interface Props {
  /** バリデーションルールのキー。errorObserverからこの入力のエラーを引く */
  vid?: string;
  /** バインド値。trueValueと一致するときにチェック状態になる */
  modelValue?: string | number | boolean | null;
  /** チェックしたときの値 */
  trueValue?: string | number | boolean;
  /** チェックを外したときの値 */
  falseValue?: string | number | boolean;
  /** インデックス番号(ツールチップの添字) */
  index?: number;
  /** 入力値を記憶するキー。指定すると値をlocalStorageに保存し、次に表示したときに復元する */
  memoryKey?: string;
  /** inputに付けるclass */
  inputClass?: ClassValue;
  /** inputに付けるstyle */
  inputStyle?: StyleValue;
  /** ラベル文字を包むspanに付けるclass */
  labelClass?: ClassValue;
  /** ラベル文字を包むspanに付けるstyle */
  labelStyle?: StyleValue;
}
const props = withDefaults(defineProps<Props>(), {
  trueValue: true,
  falseValue: false
});

export interface Emits {
  (e: 'update:modelValue', value: string | number | boolean): void;
  (e: 'emit:change', value: string | number | boolean): void;
}
const emit = defineEmits<Emits>();
useMemorizedModel<string | number | boolean>(props.memoryKey, {
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
  validate: value => value === props.trueValue || value === props.falseValue
});

export interface Slots {
  default?(): unknown;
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
 * @param {string | number | boolean} value バインド値
 */
const emitChange = (value: string | number | boolean): void => {
  emit('update:modelValue', value);
  emit('emit:change', value);
};

/**
 * チェック状態をtrueValue/falseValueに変換する
 *
 * @param {boolean} checked チェック状態
 * @returns {string | number | boolean}
 */
const toModelValue = (checked: boolean): string | number | boolean => {
  return checked ? props.trueValue : props.falseValue;
};

/**
 * 値が変わったときの処理。実際のchangeとfireChangeの両方から呼ぶ
 *
 * @param {HTMLInputElement} target 入力要素
 */
const handleChange = (target: HTMLInputElement): void => {
  emitChange(toModelValue(target.checked));
};

defineExpose({
  /**
   * INPUTエレメントを返す
   */
  getInstance: (): HTMLInputElement | undefined => {
    return refInputCheckBox.value;
  },
  /**
   * チェック状態の表示を設定する。バインド値は変更しない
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
   * @returns {string | number | boolean}
   */
  getCurrentValue: (): string | number | boolean => {
    return toModelValue(refInputCheckBox.value!.checked);
  }
});
</script>

<style>
:where(.dwui-input-check-box) {
  display: inline-block;
}

/* ブラウザ既定のbaselineではボタンが文字より上に寄るため、ボタンと文字の中心を揃える */
:where(.dwui-input-check-box > label > input, .dwui-input-check-box > label > span) {
  vertical-align: middle;
}

/* チェックボックスとラベルの間隔。gapはflex専用のためmarginで空ける */
:where(.dwui-input-check-box > label > span) {
  margin-left: var(--dwui-gap-input-check-box, 0.17em);
}

/* チェックボックスはブラウザが描くため、枠や背景の代わりにoutlineでエラーを示す。border-radiusはネイティブ描画では無視されるため付けない。フォーカスリングもoutlineなので、フォーカス中はリングが優先される */
:where(.dwui-input-check-box.dwui-error > label > input) {
  outline: 1px solid var(--dwui-border-color-form-error, light-dark(orangered, #ff7b5c));
  outline-offset: 1px;
}

:where(.dwui-input-check-box > label > input:focus-visible) {
  outline: var(--dwui-outline-width-focus-ring, 2px) solid var(--dwui-outline-color-focus-ring, Highlight);
  outline-offset: var(--dwui-outline-offset-focus-ring, 2px);
}
</style>
