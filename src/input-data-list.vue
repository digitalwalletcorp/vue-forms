<!--
候補付きの1行テキスト入力
入力欄にdatalistの候補を出す。候補にない値も入力できる
-->
<template>
  <div
    v-error-tooltip="errorMessage"
    class="dwui-input-data-list"
    :class="{ 'dwui-error': hasError }"
    v-bind="rootAttrs(attrs)"
  >
    <input
      ref="refInputDataList"
      type="text"
      :value="props.modelValue"
      :list="dataListId"
      :class="props.inputClass"
      :style="props.inputStyle"
      v-bind="controlAttrs(attrs)"
      @input="onInput"
      @change="onChange"
      @blur="onBlur"
      @keydown="onKeydown"
    >
    <datalist :id="dataListId">
      <option
        v-for="(option, idx) in dataListOptions"
        :key="idx"
        :value="option"
      />
    </datalist>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue';
import type { ClassValue, StyleValue } from 'vue';
import { useInputError } from '@/helpers/error-observer';
import { vErrorTooltip } from '@/internal/error-tooltip';
import { controlAttrs, rootAttrs, useLabelResolver } from '@/internal/form-helper';
import { isMemorizedScalar, useMemorizedModel } from '@/internal/memorized-value';
import type { LabelText, StringModelType } from '@/types/form';

// ルートは入れ物のため、class・style以外の属性は内側の入力要素に渡す
defineOptions({ inheritAttrs: false });

export interface Props {
  /** バリデーションルールのキー。errorObserverからこの入力のエラーを引く */
  vid?: string;
  /** バインド値 */
  modelValue?: StringModelType | null;
  /** インデックス番号(ツールチップの添字) */
  index?: number;
  /** 入力値を記憶するキー。指定すると値をlocalStorageに保存し、次に表示したときに復元する */
  memoryKey?: string;
  /** 入力の候補。datalistは候補の文字をそのまま入力値にするため、翻訳した文字が候補・入力値になる */
  items?: LabelText[];
  /** inputに付けるclass */
  inputClass?: ClassValue;
  /** inputに付けるstyle */
  inputStyle?: StyleValue;
}
const props = withDefaults(defineProps<Props>(), {
  items: () => []
});

export interface Emits {
  (e: 'update:modelValue', value: StringModelType): void;
  (e: 'emit:blur', value: StringModelType): void;
  (e: 'emit:change', value: StringModelType): void;
  (e: 'emit:enter', value: StringModelType): void;
}
const emit = defineEmits<Emits>();
useMemorizedModel<StringModelType>(props.memoryKey, {
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
  validate: value => isMemorizedScalar(value, 'string')
});

const attrs = useAttrs();

const { hasError, message: errorMessage } = useInputError(() => props.vid, () => props.index);

const { resolveLabel } = useLabelResolver();

const refInputDataList = ref<HTMLInputElement>();

/** datalistに出す候補。翻訳した後の文字が重なることがあるため、keyには添字を使う */
const dataListOptions = computed((): string[] => {
  return props.items.map(item => resolveLabel(item));
});

// list属性はidでdatalistを参照する決まりのため、ここだけidを使う。SSRでも同じ値になるようuseIdで作る
const dataListId = useId();

const onInput = (e: Event) => {
  const target = e.target as HTMLInputElement;
  emit('update:modelValue', target.value);
};

const onChange = (e: Event) => {
  handleChange(e.target as HTMLInputElement);
};

const onBlur = (e: Event) => {
  handleBlur(e.target as HTMLInputElement);
};

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    const target = e.target as HTMLInputElement;
    if (target && !e.isComposing) {
      e.preventDefault();
      emit('emit:enter', target.value);
    }
  }
};

/**
 * フォーカスが外れたときの処理。実際のblurとfireBlurの両方から呼ぶ
 *
 * @param {HTMLInputElement} target 入力要素
 */
const handleBlur = (target: HTMLInputElement): void => {
  emit('emit:blur', target.value);
};

/**
 * 値が変わったときの処理。実際のchangeとfireChangeの両方から呼ぶ
 *
 * @param {HTMLInputElement} target 入力要素
 */
const handleChange = (target: HTMLInputElement): void => {
  emit('emit:change', target.value);
};

defineExpose({
  /**
   * INPUTエレメントを返す
   */
  getInstance: (): HTMLInputElement | undefined => {
    return refInputDataList.value;
  },
  /**
   * INPUTエレメントにFocusを設定する
   */
  setFocus: (): void => {
    refInputDataList.value!.focus();
  },
  /**
   * INPUTエレメントのBlurイベントを発火する
   */
  fireBlur: (): void => {
    handleBlur(refInputDataList.value!);
  },
  /**
   * INPUTエレメントのChangeイベントを発火する
   */
  fireChange: (): void => {
    handleChange(refInputDataList.value!);
  },
  /**
   * 現在の設定値を返す
   *
   * @returns {StringModelType}
   */
  getCurrentValue: (): StringModelType => {
    return refInputDataList.value!.value;
  }
});
</script>

<style>
:where(.dwui-input-data-list) {
  display: inline-flex;
  align-items: center;
}

:where(.dwui-input-data-list.dwui-error > input) {
  background: var(--dwui-background-form-error, light-dark(#fed0e0, #5c2633));
  border-color: var(--dwui-border-color-form-error, light-dark(orangered, #ff7b5c));
  color: var(--dwui-color-text-form-error, light-dark(#000000, #ffe3ea));
}

:where(.dwui-input-data-list > input:focus-visible) {
  outline: var(--dwui-outline-width-focus-ring, 2px) solid var(--dwui-outline-color-focus-ring, Highlight);
  outline-offset: var(--dwui-outline-offset-focus-ring, 2px);
}
</style>
