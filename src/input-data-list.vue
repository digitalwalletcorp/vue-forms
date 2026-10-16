<!--
候補付きの1行テキスト入力
入力欄にdatalistの候補を出す。候補にない値も入力できる
-->
<template>
  <div
    v-error-tooltip="errorMessage"
    class="dwui-input-data-list"
    :class="{ 'dwui-error': hasError }"
  >
    <input
      :id="props.id"
      ref="refInputDataList"
      type="text"
      :value="props.modelValue"
      :name="props.name"
      :list="dataListId"
      :placeholder="props.placeholder"
      :maxlength="props.maxlength"
      :autocomplete="props.autocomplete"
      :readonly="props.readonly"
      :disabled="props.disabled"
      :class="props.inputClass"
      :style="props.inputStyle"
      @input="onInput"
      @change="onChange"
      @blur="onBlur"
      @keydown="onKeydown"
    >
    <datalist :id="dataListId">
      <option
        v-for="item in props.items"
        :key="item"
        :value="item"
      />
    </datalist>
  </div>
</template>

<script setup lang="ts">
import { ref, useId } from 'vue';
import type { ClassValue, StyleValue } from 'vue';
import { useInputError } from '@/helpers/error-observer';
import { vErrorTooltip } from '@/internal/error-tooltip';
import type { StringModelType } from '@/types/form';

export interface Props {
  /** バリデーションルールのキー。errorObserverからこの入力のエラーを引く */
  vid?: string;
  /** バインド値 */
  modelValue?: StringModelType | null;
  /** インデックス番号(ツールチップの添字) */
  index?: number;
  /** 入力の候補 */
  items?: string[];
  /** inputのid。ルートが入れ物のため、属性の引き継ぎではinputに届かない */
  id?: string;
  /** inputのname。ルートが入れ物のため、属性の引き継ぎではinputに届かない */
  name?: string;
  /** inputのplaceholder。ルートが入れ物のため、属性の引き継ぎではinputに届かない */
  placeholder?: string;
  /** inputのmaxlength。ルートが入れ物のため、属性の引き継ぎではinputに届かない */
  maxlength?: number;
  /** inputのautocomplete。ルートが入れ物のため、属性の引き継ぎではinputに届かない */
  autocomplete?: 'on' | 'off';
  /** inputの読取専用。ルートが入れ物のため、属性の引き継ぎではinputに届かない */
  readonly?: boolean;
  /** inputの非活性。ルートが入れ物のため、属性の引き継ぎではinputに届かない */
  disabled?: boolean;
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

const { hasError, message: errorMessage } = useInputError(() => props.vid, () => props.index);

const refInputDataList = ref<HTMLInputElement>();

// list属性はidでdatalistを参照する決まりのため、ここだけidを使う。SSRでも同じ値になるようuseIdで作る
const dataListId = useId();

const onInput = (e: Event) => {
  const target = e.target as HTMLInputElement;
  emit('update:modelValue', target.value);
};

const onChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  emit('emit:change', target.value);
};

const onBlur = (e: Event) => {
  const target = e.target as HTMLInputElement;
  emit('emit:blur', target.value);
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
    if (refInputDataList.value) {
      onBlur({ target: refInputDataList.value } as unknown as FocusEvent);
    }
  },
  /**
   * INPUTエレメントのChangeイベントを発火する
   */
  fireChange: (): void => {
    if (refInputDataList.value) {
      onChange({ target: refInputDataList.value } as unknown as Event);
    }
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
