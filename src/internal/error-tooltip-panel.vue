<!--
バリデーションのエラー文言を表示するツールチップのパネル
AnchoredPopover に配色を割り当てる薄い内部部品で、v-error-tooltip が描画する
-->
<template>
  <AnchoredPopover
    :id="props.id"
    class="dwui-error-tooltip"
    role="tooltip"
    mode="manual"
    :anchor="props.anchor"
    placement="right"
    :arrow="true"
    @emit:open="emit('emit:open')"
    @emit:close="emit('emit:close')"
  >
    {{ props.message }}
  </AnchoredPopover>
</template>

<script setup lang="ts">
import AnchoredPopover from '@/internal/anchored-popover.vue';

interface Props {
  /** パネルの id。基準要素の aria-describedby と結ぶ */
  id: string;
  /** 基準要素 */
  anchor: HTMLElement;
  /** 表示する文言 */
  message: string;
}
const props = defineProps<Props>();

interface Emits {
  (e: 'emit:open'): void;
  (e: 'emit:close'): void;
}
const emit = defineEmits<Emits>();
</script>

<style>
:where(.dwui-error-tooltip) {
  --dwui-max-width-anchored-popover: var(--dwui-max-width-form-tooltip-error, calc(100vw - 16px));
  --dwui-max-height-anchored-popover: var(--dwui-max-height-form-tooltip-error, calc(100vh - 16px));
  --dwui-padding-anchored-popover: var(--dwui-padding-form-tooltip-error, 0.5em 0.83em);
  --dwui-border-color-anchored-popover: var(--dwui-border-color-form-tooltip-error, var(--dwui-background-form-tooltip-error, #cf1e5c));
  --dwui-radius-anchored-popover: var(--dwui-radius-form-tooltip-error, 4px);
  --dwui-background-anchored-popover: var(--dwui-background-form-tooltip-error, #cf1e5c);
  --dwui-background-anchored-popover-arrow: var(--dwui-background-form-tooltip-error, #cf1e5c);
  --dwui-color-text-anchored-popover: var(--dwui-color-text-form-tooltip-error, aliceblue);
  --dwui-box-shadow-anchored-popover: var(--dwui-box-shadow-form-tooltip-error, 0 2px 8px rgba(0, 0, 0, 0.25));
}
</style>
