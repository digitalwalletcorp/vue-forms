import { createVNode, render } from 'vue';
import type { Directive, VNode } from 'vue';
import ErrorTooltipPanel from '@/internal/error-tooltip-panel.vue';

interface TooltipState {
  id: string;
  container: HTMLElement;
  vnode?: VNode;
  message: string;
  open: boolean;
  hovering: boolean;
  focused: boolean;
  listeners: [keyof HTMLElementEventMap, EventListener][];
}

const states = new WeakMap<HTMLElement, TooltipState>();
let sequence = 0;

const normalize = (value: unknown): string => value == null ? '' : String(value);

const panelOf = (state: TooltipState): HTMLElement | undefined => {
  const el = state.vnode?.el;
  return el ? el as HTMLElement : undefined;
};

/** パネルを描画する。描画済みなら文言だけが差し替わる */
const draw = (el: HTMLElement, state: TooltipState): void => {
  const vnode = createVNode(ErrorTooltipPanel, {
    id: state.id,
    anchor: el,
    message: state.message,
    'onEmit:open': () => {
      state.open = true;
    },
    'onEmit:close': () => {
      state.open = false;
    }
  });
  render(vnode, state.container);
  state.vnode = vnode;
};

/** 文言があるときだけ、基準要素の aria-describedby でパネルを参照する */
const describe = (el: HTMLElement, state: TooltipState): void => {
  const ids = (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(id => id && id !== state.id);
  if (state.message) {
    ids.push(state.id);
  }
  if (0 < ids.length) {
    el.setAttribute('aria-describedby', ids.join(' '));
  } else {
    el.removeAttribute('aria-describedby');
  }
};

/** 文言があり、ホバーまたはフォーカスされている間だけパネルを開く */
const sync = (state: TooltipState): void => {
  const panel = panelOf(state);
  if (!panel) {
    return;
  }
  const visible = state.message !== '' && (state.hovering || state.focused);
  if (visible && !state.open) {
    panel.showPopover();
  } else if (!visible && state.open) {
    panel.hidePopover();
  }
};

/**
 * バリデーションのエラー文言をツールチップで表示するディレクティブ
 * 値が空でないときだけ、要素にマウスを載せている間、または要素の中にフォーカスがある間、要素の右側に表示する
 *
 * @example
 * <input v-error-tooltip="errorMessage">
 */
export const vErrorTooltip: Directive<HTMLElement, string | null | undefined> = {
  mounted(el, binding) {
    sequence += 1;
    const container = document.createElement('div');
    container.className = 'dwui-error-tooltip-host';
    document.body.appendChild(container);
    const state: TooltipState = {
      id: `dwui-error-tooltip-${sequence}`,
      container,
      message: normalize(binding.value),
      open: false,
      hovering: false,
      focused: false,
      listeners: []
    };
    states.set(el, state);

    // タップ後にブラウザが互換のために発行するマウス系のイベントで開かないように、タッチはホバーとして扱わない
    const onPointerEnter = (event: Event): void => {
      if ((event as PointerEvent).pointerType !== 'touch') {
        state.hovering = true;
        sync(state);
      }
    };
    const onPointerLeave = (event: Event): void => {
      if ((event as PointerEvent).pointerType !== 'touch') {
        state.hovering = false;
        sync(state);
      }
    };
    const onFocusIn = (): void => {
      state.focused = true;
      sync(state);
    };
    // 要素の中でフォーカスが移るだけなら閉じない
    const onFocusOut = (event: Event): void => {
      if (el.contains((event as FocusEvent).relatedTarget as Node | null)) {
        return;
      }
      state.focused = false;
      sync(state);
    };
    state.listeners = [
      ['pointerenter', onPointerEnter],
      ['pointerleave', onPointerLeave],
      ['focusin', onFocusIn],
      ['focusout', onFocusOut]
    ];
    for (const [type, listener] of state.listeners) {
      el.addEventListener(type, listener);
    }

    draw(el, state);
    describe(el, state);
  },
  updated(el, binding) {
    const state = states.get(el);
    const message = normalize(binding.value);
    if (!state || state.message === message) {
      return;
    }
    state.message = message;
    draw(el, state);
    describe(el, state);
    // 表示中に文言が変わると大きさも変わるので、開き直して位置を取り直す
    if (state.open && message !== '') {
      const panel = panelOf(state);
      panel?.hidePopover();
      panel?.showPopover();
    }
    sync(state);
  },
  unmounted(el) {
    const state = states.get(el);
    if (!state) {
      return;
    }
    for (const [type, listener] of state.listeners) {
      el.removeEventListener(type, listener);
    }
    render(null, state.container);
    state.container.remove();
    states.delete(el);
  }
};
