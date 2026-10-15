import { onBeforeUnmount } from 'vue';

/**
 * 開いているパネルを、外側のポインター操作または Esc で閉じるための document の監視
 * activate で監視を始め、deactivate で止める。コンポーネントの破棄時にも止める
 *
 * @param {(target: Node) => boolean} isInside 操作された要素がパネルまたはトリガーの中なら true を返す関数
 * @param {() => void} dismiss 閉じる処理
 * @returns {{ activate: () => void; deactivate: () => void }}
 */
export function useLightDismiss(isInside: (target: Node) => boolean, dismiss: () => void): { activate: () => void; deactivate: () => void } {
  const onPointerDown = (event: PointerEvent): void => {
    if (!isInside(event.target as Node)) {
      dismiss();
    }
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      dismiss();
    }
  };
  const activate = (): void => {
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
  };
  const deactivate = (): void => {
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('keydown', onKeyDown, true);
  };
  onBeforeUnmount(deactivate);
  return { activate, deactivate };
}
