<!--
レンジ入力
スライダーで数値を選択し、現在値はスライダーの右に表示する
tickmarksを指定すると目盛りを表示する
-->
<template>
  <div
    v-error-tooltip="errorMessage"
    class="dwui-input-range"
    :class="{ 'dwui-error': hasError }"
    v-bind="rootAttrs(attrs)"
  >
    <input
      ref="refInputRange"
      type="range"
      :value="props.modelValue"
      :list="props.tickmarks ? tickmarksId : undefined"
      :class="props.inputClass"
      :style="props.inputStyle"
      v-bind="controlAttrs(attrs)"
      @input="onInput"
      @change="onChange"
    >
    <datalist
      v-if="props.tickmarks"
      :id="tickmarksId"
    >
      <option
        v-for="tickmark in props.tickmarks"
        :key="tickmark.value"
        :value="tickmark.value"
        :label="resolveLabel(tickmark.label)"
      />
    </datalist>
    <output v-if="props.visibleValue" class="dwui-input-range-value">{{ props.modelValue }}</output>
  </div>
</template>

<script setup lang="ts">
import { ref, useAttrs, useId } from 'vue';
import type { ClassValue, StyleValue } from 'vue';
import { useInputError } from '@/helpers/error-observer';
import { vErrorTooltip } from '@/internal/error-tooltip';
import { controlAttrs, rootAttrs, useLabelResolver } from '@/internal/form-helper';
import type { LabelText, NumberModelType, ValueLabelPair } from '@/types/form';

// ルートは入れ物のため、class・style以外の属性は内側の入力要素に渡す
defineOptions({ inheritAttrs: false });

export interface Props {
  /** バリデーションルールのキー。errorObserverからこの入力のエラーを引く */
  vid?: string;
  /** バインド値 */
  modelValue?: NumberModelType;
  /** インデックス番号(ツールチップの添字) */
  index?: number;
  /** 目盛り。valueの位置に目盛りを打ち、labelが空でなければその文字を添える */
  tickmarks?: ValueLabelPair<number, LabelText>[];
  /** 現在値をスライダーの右に表示する */
  visibleValue?: boolean;
  /** inputに付けるclass */
  inputClass?: ClassValue;
  /** inputに付けるstyle */
  inputStyle?: StyleValue;
}
const props = withDefaults(defineProps<Props>(), {
  visibleValue: true
});

export interface Emits {
  (e: 'update:modelValue', value: NumberModelType): void;
  (e: 'emit:change', value: NumberModelType): void;
}
const emit = defineEmits<Emits>();

const { resolveLabel } = useLabelResolver();

const attrs = useAttrs();

const { hasError, message: errorMessage } = useInputError(() => props.vid, () => props.index);

const refInputRange = ref<HTMLInputElement>();

// list属性はidでdatalistを参照する決まりのため、ここだけidを使う。SSRでも同じ値になるようuseIdで作る
const tickmarksId = useId();

/**
 * inputの値をバインド値にする。空や数値でない値はnullにする
 *
 * @param {string} value
 * @returns {NumberModelType}
 */
const toModelValue = (value: string): NumberModelType => {
  if (value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const onInput = (e: Event) => {
  const target = e.target as HTMLInputElement;
  emit('update:modelValue', toModelValue(target.value));
};

const onChange = (e: Event) => {
  handleChange(e.target as HTMLInputElement);
};

/**
 * 値が変わったときの処理。実際のchangeとfireChangeの両方から呼ぶ
 *
 * @param {HTMLInputElement} target 入力要素
 */
const handleChange = (target: HTMLInputElement): void => {
  emit('emit:change', toModelValue(target.value));
};

defineExpose({
  /**
   * INPUTエレメントを返す
   */
  getInstance: (): HTMLInputElement | undefined => {
    return refInputRange.value;
  },
  /**
   * INPUTエレメントにFocusを設定する
   */
  setFocus: (): void => {
    refInputRange.value!.focus();
  },
  /**
   * INPUTエレメントのChangeイベントを発火する
   */
  fireChange: (): void => {
    handleChange(refInputRange.value!);
  },
  /**
   * 現在の設定値を返す
   *
   * @returns {NumberModelType}
   */
  getCurrentValue: (): NumberModelType => {
    return toModelValue(refInputRange.value!.value);
  }
});
</script>

<style>
:where(.dwui-input-range) {
  display: inline-flex;
  align-items: center;
  gap: var(--dwui-gap-input-range, 0.33em);
}

/* スライダーはブラウザが描くため、枠や背景の代わりにoutlineでエラーを示す。フォーカスリングもoutlineなので、フォーカス中はリングが優先される */
:where(.dwui-input-range.dwui-error > input) {
  outline: 1px solid var(--dwui-border-color-form-error, light-dark(orangered, #ff7b5c));
  outline-offset: 1px;
  border-radius: 4px;
}

:where(.dwui-input-range > input:focus-visible) {
  outline: var(--dwui-outline-width-focus-ring, 2px) solid var(--dwui-outline-color-focus-ring, Highlight);
  outline-offset: var(--dwui-outline-offset-focus-ring, 2px);
}
</style>
