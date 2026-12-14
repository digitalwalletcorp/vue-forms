<!--
ラジオボタン
-->
<template>
  <div
    v-error-tooltip="errorMessage"
    class="dwui-input-radio"
    :class="{ 'dwui-error': hasError }"
    v-bind="rootAttrs(attrs)"
  >
    <label>
      <input
        ref="refInputRadio"
        type="radio"
        :value="props.item.value"
        :checked="props.item.value === String(props.modelValue)"
        :class="props.inputClass"
        :style="props.inputStyle"
        v-bind="controlAttrs(attrs)"
        @change="onChange"
      >
      <span
        :class="props.labelClass"
        :style="props.labelStyle"
      >
        {{ label }}
      </span>
    </label>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';
import type { ClassValue, StyleValue } from 'vue';
import { useInputError } from '@/helpers/error-observer';
import { vErrorTooltip } from '@/internal/error-tooltip';
import { controlAttrs, rootAttrs, useLabelResolver } from '@/internal/form-helper';
import { isMemorizedScalar, useMemorizedModel } from '@/internal/memorized-value';
import type { BooleanModelType, LabelText, NumberModelType, StringModelType, ValueLabelPair } from '@/types/form';

// ルートは入れ物のため、class・style以外の属性は内側の入力要素に渡す
defineOptions({ inheritAttrs: false });

export interface Props {
  /** バリデーションルールのキー。errorObserverからこの入力のエラーを引く */
  vid?: string;
  /** バインド値。item.valueと一致するときに選択状態になる */
  modelValue?: StringModelType | NumberModelType | BooleanModelType;
  /** バインド値の型。未指定の場合は'string' */
  modelType?: 'string' | 'number' | 'boolean';
  /** この選択肢の値とラベル */
  item: ValueLabelPair<string, LabelText>;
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
  // modelValueの型にbooleanを含むため、未指定のときにfalseへ変換されないよう既定値を明示する
  modelValue: undefined,
  modelType: 'string'
});

export interface Emits {
  (e: 'update:modelValue', value: StringModelType | NumberModelType | BooleanModelType): void;
  (e: 'emit:change', value: StringModelType | NumberModelType | BooleanModelType): void;
}
const emit = defineEmits<Emits>();
useMemorizedModel<StringModelType | NumberModelType | BooleanModelType>(props.memoryKey, {
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
  validate: value => isMemorizedScalar(value, props.modelType)
});

const attrs = useAttrs();

const { hasError, message: errorMessage } = useInputError(() => props.vid, () => props.index);
const { resolveLabel } = useLabelResolver();

const refInputRadio = ref<HTMLInputElement>();

const label = computed(() => resolveLabel(props.item.label));

const onChange = (e: Event) => {
  handleChange(e.target as HTMLInputElement);
};

/**
 * update:modelValueとemit:changeを同じ値で発火する
 *
 * @param {string | number | boolean | null} value バインド値
 */
const emitChange = (value: StringModelType | NumberModelType | BooleanModelType): void => {
  emit('update:modelValue', value);
  emit('emit:change', value);
};

/**
 * inputの値をmodelTypeに合わせて変換する
 *
 * @param {string} value inputの値
 * @returns {string | number | boolean | null}
 */
const toModelValue = (value: string): StringModelType | NumberModelType | BooleanModelType => {
  if (props.modelType === 'number') {
    return ['', 'null'].includes(value) ? null : Number(value);
  }
  if (props.modelType === 'boolean') {
    if (value === 'true') {
      return true;
    }
    if (value === 'false') {
      return false;
    }
    return null;
  }
  return value;
};

/**
 * 値が変わったときの処理。実際のchangeとfireChangeの両方から呼ぶ
 *
 * @param {HTMLInputElement} target 入力要素
 */
const handleChange = (target: HTMLInputElement): void => {
  emitChange(toModelValue(target.value));
};

defineExpose({
  /**
   * INPUTエレメントを返す
   */
  getInstance: (): HTMLInputElement | undefined => {
    return refInputRadio.value;
  },
  /**
   * INPUTエレメントにFocusを設定する
   */
  setFocus: (): void => {
    refInputRadio.value!.focus();
  },
  /**
   * INPUTエレメントのChangeイベントを発火する
   */
  fireChange: (): void => {
    handleChange(refInputRadio.value!);
  },
  /**
   * 現在の設定値を返す
   *
   * @returns {string | number | boolean | null}
   */
  getCurrentValue: (): StringModelType | NumberModelType | BooleanModelType => {
    return toModelValue(refInputRadio.value!.value);
  }
});
</script>

<style>
:where(.dwui-input-radio) {
  display: inline-block;
}

/* ブラウザ既定のbaselineではボタンが文字より上に寄るため、ボタンと文字の中心を揃える */
:where(.dwui-input-radio > label > input, .dwui-input-radio > label > span) {
  vertical-align: middle;
}

/* ブラウザ既定のラジオの余白は上だけにあり、中心を揃えても下にずれるため上下の余白をなくす */
:where(.dwui-input-radio > label > input) {
  margin-block: 0;
}

/* ラジオとラベルの間隔。gapはflex専用のためmarginで空ける */
:where(.dwui-input-radio > label > span) {
  margin-left: var(--dwui-gap-input-radio, 0.17em);
}

/* ラジオはブラウザが描くため、枠や背景の代わりにoutlineでエラーを示す。border-radiusはネイティブ描画では無視されるため付けない。フォーカスリングもoutlineなので、フォーカス中はリングが優先される */
:where(.dwui-input-radio.dwui-error > label > input) {
  outline: 1px solid var(--dwui-border-color-form-error, light-dark(orangered, #ff7b5c));
  outline-offset: 1px;
}

:where(.dwui-input-radio > label > input:focus-visible) {
  outline: var(--dwui-outline-width-focus-ring, 2px) solid var(--dwui-outline-color-focus-ring, Highlight);
  outline-offset: var(--dwui-outline-offset-focus-ring, 2px);
}
</style>
