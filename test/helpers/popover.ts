import { vi } from 'vitest';

/**
 * happy-domはpopover APIを持たないため、showPopover / hidePopoverを差し替える
 * ブラウザと同じく、開閉が変わったときだけtoggleイベントを発行して後続の処理を進める。ブラウザと違い同期で発行する
 */
export const installPopoverApi = () => {
  const opened = new WeakSet<HTMLElement>();
  const toggle = (element: HTMLElement, newState: 'open' | 'closed'): void => {
    element.dispatchEvent(Object.assign(new Event('toggle'), { newState }));
  };
  const showPopover = vi.fn(function (this: HTMLElement) {
    if (!opened.has(this)) {
      opened.add(this);
      toggle(this, 'open');
    }
  });
  const hidePopover = vi.fn(function (this: HTMLElement) {
    if (opened.has(this)) {
      opened.delete(this);
      toggle(this, 'closed');
    }
  });
  Object.defineProperty(HTMLElement.prototype, 'showPopover', { value: showPopover, configurable: true });
  Object.defineProperty(HTMLElement.prototype, 'hidePopover', { value: hidePopover, configurable: true });
  return { showPopover, hidePopover };
};
