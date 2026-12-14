<!--
複数選択チェックボックス
複数のチェックボックスを1つの配列に束縛する。単一のチェックボックスとは値の扱いが異なるため、InputCheckBoxとは別のコンポーネントとする
-->
<template>
  <div
    v-error-tooltip="errorMessage"
    class="dwui-multi-input-check-box"
    :class="{ 'dwui-error': hasError }"
    v-bind="rootAttrs(attrs)"
  >
    <label>
      <input
        ref="refInputCheckBox"
        type="checkbox"
        :value="props.value"
        :checked="checked"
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
import { computed, ref, useAttrs } from 'vue';
import type { ClassValue, StyleValue } from 'vue';
import { useInputError } from '@/helpers/error-observer';
import { vErrorTooltip } from '@/internal/error-tooltip';
import { controlAttrs, rootAttrs } from '@/internal/form-helper';
import { isMemorizedArray, useMemorizedModel } from '@/internal/memorized-value';
import type { NumberModelType, StringModelType } from '@/types/form';

// ルートは入れ物のため、class・style以外の属性は内側の入力要素に渡す
defineOptions({ inheritAttrs: false });

export interface Props {
  /** バリデーションルールのキー。errorObserverからこの入力のエラーを引く */
  vid?: string;
  /** バインド値。チェックされたチェックボックスのvalueの配列 */
  modelValue: (StringModelType | NumberModelType)[];
  /** 配列の要素の型。未指定の場合は'string' */
  modelType?: 'string' | 'number';
  /** このチェックボックスの値。チェックすると配列に加わる */
  value: StringModelType | NumberModelType;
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
  modelType: 'string'
});

export interface Emits {
  (e: 'update:modelValue', value: (StringModelType | NumberModelType)[]): void;
  (e: 'emit:change', value: (StringModelType | NumberModelType)[]): void;
}
const emit = defineEmits<Emits>();
useMemorizedModel<(StringModelType | NumberModelType)[]>(props.memoryKey, {
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
  validate: value => isMemorizedArray(value, props.modelType)
});

export interface Slots {
  default?(): unknown;
}
defineSlots<Slots>();

const attrs = useAttrs();

const { hasError, message: errorMessage } = useInputError(() => props.vid, () => props.index);

const refInputCheckBox = ref<HTMLInputElement>();

// チェックの付け外しに合わせた配列の要素の追加・削除は、ネイティブのv-modelに任せる
/** このチェックボックスの値がバインド値に含まれているか */
const checked = computed((): boolean => props.modelValue.some(a => String(a) === String(props.value)));

const onChange = (e: Event) => {
  handleChange(e.target as HTMLInputElement);
};

/**
 * update:modelValueとemit:changeを同じ値で発火する
 *
 * @param {(string | number | null)[]} value バインド値
 */
const emitChange = (value: (StringModelType | NumberModelType)[]): void => {
  emit('update:modelValue', value);
  emit('emit:change', value);
};

/**
 * 値が変わったときの処理。実際のchangeとfireChangeの両方から呼ぶ
 * チェックされていれば値を配列の末尾に加え、外れていれば配列から除く
 *
 * @param {HTMLInputElement} target 入力要素
 */
const handleChange = (target: HTMLInputElement): void => {
  const others = props.modelValue.filter(a => String(a) !== String(props.value));
  const values = target.checked ? [...others, props.value] : others;
  emitChange(props.modelType === 'number'
    ? values.map(a => a == null ? a : Number(a))
    : values);
};

defineExpose({
  /**
   * INPUTエレメントを返す
   */
  getInstance: (): HTMLInputElement | undefined => {
    return refInputCheckBox.value;
  },
  /**
   * INPUTエレメントにFocusを設定する
   */
  setFocus: (): void => {
    refInputCheckBox.value!.focus();
  },
  /**
   * 現在のバインド値でChangeイベントを発火する
   */
  fireChange: (): void => {
    handleChange(refInputCheckBox.value!);
  },
  /**
   * 現在のバインド値を返す
   *
   * @returns {(string | number | null)[]}
   */
  getCurrentValue: (): (StringModelType | NumberModelType)[] => {
    return props.modelValue;
  }
});
</script>

<style>
/* 並べたチェックボックス同士の間隔 */
:where(.dwui-multi-input-check-box) {
  display: inline-block;
  margin-right: 0.33em;
}

/* ブラウザ既定のbaselineではボタンが文字より上に寄るため、ボタンと文字の中心を揃える */
:where(.dwui-multi-input-check-box > label > input, .dwui-multi-input-check-box > label > span) {
  vertical-align: middle;
}

/* チェックボックスとラベルの間隔。gapはflex専用のためmarginで空ける */
:where(.dwui-multi-input-check-box > label > span) {
  margin-left: var(--dwui-gap-multi-input-check-box, 0.17em);
}

/* チェックボックスはブラウザが描くため、枠や背景の代わりにoutlineでエラーを示す。border-radiusはネイティブ描画では無視されるため付けない。フォーカスリングもoutlineなので、フォーカス中はリングが優先される */
:where(.dwui-multi-input-check-box.dwui-error > label > input) {
  outline: 1px solid var(--dwui-border-color-form-error, light-dark(orangered, #ff7b5c));
  outline-offset: 1px;
}

:where(.dwui-multi-input-check-box > label > input:focus-visible) {
  outline: var(--dwui-outline-width-focus-ring, 2px) solid var(--dwui-outline-color-focus-ring, Highlight);
  outline-offset: var(--dwui-outline-offset-focus-ring, 2px);
}
</style>
