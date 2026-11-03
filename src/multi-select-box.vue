<!--
複数選択セレクトボックス
選択した項目のラベルをテキストエリアに表示し、クリックすると選択リストをドロップダウンで開く
-->
<template>
  <div
    class="dwui-multi-select-box"
    v-bind="rootAttrs(attrs)"
  >
    <!-- vidを指定してerrorObserverが機能するようにしてあるので、生のtextareaではなくTextAreaを利用する -->
    <TextArea
      ref="refTextArea"
      :model-value="displayLabel"
      :vid="props.vid"
      :index="props.index"
      :disabled="props.disabled"
      readonly
      :rows="1"
      :aria-expanded="shown"
      :class="props.inputClass"
      :style="props.inputStyle"
      v-bind="controlAttrs(attrs)"
      @click="onClickTextArea"
      @keydown="onKeydownTextArea"
    />
    <AnchoredPopover
      ref="refPopover"
      class="dwui-dropdown"
      mode="manual"
      :anchor="anchor"
      placement="bottom-start"
      :arrow="false"
      @emit:open="onOpenList"
      @emit:close="onCloseList"
    >
      <MultiSelectBoxList
        v-if="shown"
        :model-value="props.modelValue"
        :items="props.items"
        :labels="listLabels"
        :button-class="props.buttonClass"
        :button-style="props.buttonStyle"
        @emit:apply="onApply"
        @emit:close="closeList"
      />
    </AnchoredPopover>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useAttrs } from 'vue';
import type { ClassValue, StyleValue } from 'vue';
import { controlAttrs, resolveLabel, resolveLibraryText, rootAttrs, useLightDismiss, useVueFormsOptions } from '@/internal/form-helper';
import TextArea from '@/text-area.vue';
import AnchoredPopover from '@/internal/anchored-popover.vue';
import { isMemorizedArray, useMemorizedModel } from '@/internal/memorized-value';
import MultiSelectBoxList from '@/internal/multi-select-box-list.vue';
import type { GroupValueLabelPair, LabelText, MultiSelectBoxLabels, NumberModelType, StringModelType, ValueLabelPair } from '@/types/form';

// ルートは入れ物のため、class・style以外の属性は内側の入力要素に渡す
defineOptions({ inheritAttrs: false });

type Item = ValueLabelPair<StringModelType | NumberModelType, LabelText> | GroupValueLabelPair<StringModelType | NumberModelType, LabelText>;

export interface Props {
  /** バリデーションルールのキー。errorObserverからこの入力のエラーを引く */
  vid?: string;
  /** バインド値。選択された項目のvalueの配列 */
  modelValue: (StringModelType | NumberModelType)[];
  /** 配列の要素の型。未指定の場合は'string' */
  modelType?: 'string' | 'number';
  /** 選択肢 */
  items?: Item[];
  /** インデックス番号(ツールチップの添字) */
  index?: number;
  /** 入力値を記憶するキー。指定すると値をlocalStorageに保存し、次に表示したときに復元する */
  memoryKey?: string;
  /** trueの場合、テキストエリアに選択した項目を1行ずつ表示する。falseの場合はカンマ区切り */
  lineFeed?: boolean;
  /** 選択リストのボタンの文言。未指定の項目はアプリの翻訳、それも無ければ英語の既定 */
  labels?: MultiSelectBoxLabels;
  /** textareaの非活性。trueのときは選択リストを開かない */
  disabled?: boolean;
  /** textareaに付けるclass */
  inputClass?: ClassValue;
  /** textareaに付けるstyle */
  inputStyle?: StyleValue;
  /** 選択リストのボタンに付けるclass */
  buttonClass?: ClassValue;
  /** 選択リストのボタンに付けるstyle */
  buttonStyle?: StyleValue;
}
const props = withDefaults(defineProps<Props>(), {
  modelType: 'string',
  items: () => []
});

export interface Emits {
  (e: 'update:modelValue', value: (StringModelType | NumberModelType)[]): void;
  (e: 'emit:change', value: (StringModelType | NumberModelType)[]): void;
  (e: 'emit:listClosed'): void;
}
const emit = defineEmits<Emits>();
useMemorizedModel<(StringModelType | NumberModelType)[]>(props.memoryKey, {
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
  validate: value => isMemorizedArray(value, props.modelType)
});

const attrs = useAttrs();

const options = useVueFormsOptions();

const refTextArea = ref<InstanceType<typeof TextArea>>();
const refPopover = ref<InstanceType<typeof AnchoredPopover>>();

const shown = ref(false);

const lightDismiss = useLightDismiss(
  target => (refTextArea.value?.getInstance()?.contains(target) ?? false) || (refPopover.value?.element?.contains(target) ?? false),
  () => closeList()
);

/** テキストエリアの右下からこの範囲をクリックした場合は、リサイズの操作とみなしてリストを開かない */
const RESIZE_HANDLE_SIZE = 20;

const displayLabel = computed(() => {
  const labels: string[] = [];
  for (const item of flattenItems(props.items)) {
    if (props.modelValue.some(value => String(value) === String(item.value))) {
      labels.push(resolveLabel(item.label));
    }
  }
  return props.lineFeed ? labels.join('\n') : labels.join(', ');
});

const anchor = computed((): HTMLElement | undefined => refTextArea.value?.getInstance());

/** 選択リストに渡すボタンの文言。labels propの指定、アプリの翻訳、英語の既定の順に採る */
const listLabels = computed(() => ({
  ok: resolveLibraryText(options, props.labels?.ok, 'dwui.multi-select-box.ok'),
  selectAll: resolveLibraryText(options, props.labels?.selectAll, 'dwui.multi-select-box.select-all'),
  clear: resolveLibraryText(options, props.labels?.clear, 'dwui.multi-select-box.clear'),
  close: resolveLibraryText(options, props.labels?.close, 'dwui.multi-select-box.close')
}));

const onClickTextArea = (e: MouseEvent) => {
  const target = e.target as HTMLTextAreaElement;
  const rect = target.getBoundingClientRect();
  if (rect.right - RESIZE_HANDLE_SIZE < e.clientX && rect.bottom - RESIZE_HANDLE_SIZE < e.clientY) {
    return;
  }
  void openList();
};

const onKeydownTextArea = (e: KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    void openList();
  }
};

const onApply = (values: (StringModelType | NumberModelType)[]) => {
  emitChange(sortByItems(values));
};

const onOpenList = () => {
  lightDismiss.activate();
};

const onCloseList = () => {
  lightDismiss.deactivate();
  shown.value = false;
  emit('emit:listClosed');
};

/**
 * 選択リストを開く
 * リストを描画してから位置を測るため、描画を待ってからパネルを開く
 */
const openList = async () => {
  if (props.disabled || shown.value) {
    return;
  }
  shown.value = true;
  await nextTick();
  refPopover.value?.show();
};

/**
 * 選択リストを閉じる
 */
const closeList = () => {
  refPopover.value?.hide();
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
 * グループを展開し、選択できる項目だけを選択肢の並び順で返す
 *
 * @param {Item[]} items
 * @returns {ValueLabelPair<string | number | null, LabelText>[]}
 */
const flattenItems = (items: Item[]): ValueLabelPair<StringModelType | NumberModelType, LabelText>[] => {
  return items.flatMap(item => 'optGroup' in item ? item.children : [item]);
};

/**
 * 選択された値を、選択肢の並び順に並べ直し、modelTypeの型にして返す
 * チェックした順に末尾へ追加されるため、元の選択肢の順に戻す
 *
 * @param {(string | number | null)[]} values
 * @returns {(string | number | null)[]}
 */
const sortByItems = (values: (StringModelType | NumberModelType)[]): (StringModelType | NumberModelType)[] => {
  const result: (StringModelType | NumberModelType)[] = [];
  for (const item of flattenItems(props.items)) {
    if (values.some(value => String(value) === String(item.value))) {
      if (props.modelType === 'number') {
        result.push(item.value == null || ['', 'null'].includes(String(item.value)) ? null : Number(item.value));
      } else {
        result.push(String(item.value));
      }
    }
  }
  return result;
};

defineExpose({
  /**
   * TEXTAREAエレメントを返す
   */
  getInstance: (): HTMLTextAreaElement | undefined => {
    return refTextArea.value?.getInstance();
  },
  /**
   * TEXTAREAエレメントにFocusを設定する
   */
  setFocus: (): void => {
    refTextArea.value!.setFocus();
  },
  /**
   * 現在の選択値でChangeイベントを発火する
   */
  fireChange: (): void => {
    emitChange(props.modelValue);
  },
  /**
   * 現在の選択値を返す
   *
   * @returns {(string | number | null)[]}
   */
  getCurrentValue: (): (StringModelType | NumberModelType)[] => {
    return props.modelValue;
  }
});
</script>

<style>
:where(.dwui-multi-select-box) {
  display: inline-block;
}

:where(.dwui-multi-select-box .dwui-text-area) {
  cursor: pointer;
}

/* ドロップダウンのパネルの配色は --dwui-*-dropdown で受け取る。余白はリスト側が持つ */
:where(.dwui-dropdown) {
  --dwui-padding-anchored-popover: 0;
  --dwui-border-color-anchored-popover: var(--dwui-border-color-dropdown, light-dark(#dddddd, #4a4d55));
  --dwui-background-anchored-popover: var(--dwui-background-dropdown, light-dark(#ffffff, #2d2f34));
  --dwui-color-text-anchored-popover: var(--dwui-color-text-dropdown, light-dark(#000000, #e6e6e6));
}
</style>
