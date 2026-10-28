import { inject, onBeforeUnmount } from 'vue';
import { vueFormsMessages, vueFormsOptionsKey } from '@/helpers/vue-forms-options';
import type { VueFormsMessageKey, VueFormsOptions, VueFormsTranslate } from '@/helpers/vue-forms-options';
import type { AllowType, LabelText } from '@/types/form';

/** 許容種別リスト */
const allowTypes: Record<string, RegExp> = Object.freeze({
  ascii: /^[ -~]*$/,
  number: /^[\-+]?[0-9]*$/,
  decimal: /^[\-+]?(?:[0-9]*\.?[0-9]*)$/, // 先頭の連続する0許容、.始まり許容、先頭符号許容
  alpha: /^[a-zA-Z]*$/,
  alphanum: /^[0-9a-zA-Z]*$/
});

/**
 * 許容種別にマッチするかチェックする
 *
 * @param {string} value
 * @param {AllowType} allowType
 * @returns
 */
export function checkAllowType(value: string, allowType: AllowType): boolean {
  return allowTypes[allowType].test(value);
}

/**
 * 許容正規表現にマッチするかチェックする
 *
 * @param {string} value
 * @param {string | RegExp | null} allowRegexp
 * @returns
 */
export function checkRegExp(value: string, allowRegexp: string | RegExp | null): boolean {
  if (!allowRegexp) {
    return true;
  }
  const regexp = typeof allowRegexp === 'string'
    ? new RegExp(allowRegexp)
    : allowRegexp;
  return regexp.test(value);
}

/**
 * allow-type, allow-regexpに合致しない文字を取り除いた文字列を返す
 * ユーザー入力補助的な位置付けなので、元の文字列と返却される文字列が必ずしも違和感のないものである保証はない
 * 例えば'decimal'の場合:
 *   123abc456 -> 123456
 *   100.200.300 -> 100.200300
 *
 * @param {string} value
 * @param options
 *   allowType: AllowType
 *   allowRegexp: string | RegExp
 * @returns {string}
 */
export function filterInput(value: string, options: {
  allowType?: AllowType,
  allowRegexp?: string | RegExp
}): string {
  let regexp: RegExp | null = null;
  if (options.allowType) {
    regexp = allowTypes[options.allowType];
  } else if (options.allowRegexp) {
    regexp = new RegExp(options.allowRegexp);
  }
  if (regexp) {
    let filteredValue = '';
    for (let i = 0; i < value.length; i++) {
      filteredValue += value.charAt(i);
      if (!filteredValue.match(regexp)) {
        filteredValue = filteredValue.slice(0, filteredValue.length - 1);
      }
    }
    return filteredValue;
  }
  return value;
}

/**
 * ラベルを表示用の文字列にする。関数の場合は呼び出した結果を返す
 *
 * @param {LabelText} label
 * @returns {string}
 */
export function resolveLabel(label: LabelText): string {
  return typeof label === 'function' ? label() : label;
}

/**
 * provideされたアプリ全体の設定を返す。無ければ空
 * injectするため、コンポーネントのsetupで呼ぶこと
 *
 * @returns {VueFormsOptions}
 */
export function useVueFormsOptions(): VueFormsOptions {
  return inject(vueFormsOptionsKey, {});
}

/**
 * 翻訳キーを文言にする。translateが無ければキーをそのまま返す
 *
 * @param {VueFormsTranslate | undefined} translate アプリの翻訳
 * @param {string} key 翻訳キー
 * @param {(string | number)[]} [params] 埋め込む値
 * @returns {string}
 */
export function translateMessage(translate: VueFormsTranslate | undefined, key: string, params?: (string | number)[]): string {
  return translate?.(key, params) ?? key;
}

/**
 * ライブラリの文言を返す。利用箇所の指定、アプリの翻訳、英語の既定の順に採る
 *
 * @param {VueFormsOptions} options アプリ全体の設定
 * @param {LabelText | undefined} override 利用箇所の指定
 * @param {VueFormsMessageKey} key 文言のキー
 * @returns {string}
 */
export function resolveLibraryText(options: VueFormsOptions, override: LabelText | undefined, key: VueFormsMessageKey): string {
  if (override != null) {
    return resolveLabel(override);
  }
  const translated = options.translate?.(key);
  return translated == null || translated === key ? vueFormsMessages[key] : translated;
}

/**
 * ルートが入れ物のコンポーネントで、ルート要素に付ける属性を返す。class と style だけを返す。
 * useAttrs() の値はリアクティブではないため、テンプレートの中で呼ぶ。
 *
 * @param {Record<string, unknown>} attrs useAttrs() の値
 * @returns {Record<string, unknown>}
 */
export function rootAttrs(attrs: Record<string, unknown>): Record<string, unknown> {
  return {
    class: attrs.class,
    style: attrs.style
  };
}

/**
 * ルートが入れ物のコンポーネントで、内側の入力要素に付ける属性を返す。class と style 以外の属性とイベントリスナーを返す。
 * useAttrs() の値はリアクティブではないため、テンプレートの中で呼ぶ。
 *
 * @param {Record<string, unknown>} attrs useAttrs() の値
 * @returns {Record<string, unknown>}
 */
export function controlAttrs(attrs: Record<string, unknown>): Record<string, unknown> {
  const { class: _class, style: _style, ...control } = attrs;
  return control;
}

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
