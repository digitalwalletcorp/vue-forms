import { getCurrentInstance, inject, onBeforeUnmount, toValue, unref } from 'vue';
import { vueFormsMessages, vueFormsOptionsKey } from '@/helpers/vue-forms-options';
import type { VueFormsLocaleMessageKey, VueFormsMessageKey, VueFormsOptions } from '@/helpers/vue-forms-options';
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
 * provideされたアプリ全体の設定を返す。無ければ空
 * injectするため、コンポーネントのsetupで呼ぶこと
 *
 * @returns {VueFormsOptions}
 */
export function useVueFormsOptions(): VueFormsOptions {
  return inject(vueFormsOptionsKey, {});
}

/** アプリの翻訳の関数 */
interface Translator {
  translate: (key: string, values: unknown[]) => string;
  exists: (key: string) => boolean;
}

/** コンポーネントのコンテキストで文字を解決する関数 */
export interface LabelResolver {
  /** LabelTextを表示する文字列にする。未指定なら空文字 */
  resolveLabel: (label: LabelText | undefined) => string;
  /** 文字列が翻訳キーなら翻訳し、キーでなければそのまま返す。bindの文字列も、翻訳キーなら翻訳してから埋め込む */
  translateText: (text: string, bind?: unknown[]) => string;
  /** ライブラリの文言を返す。利用箇所の指定、アプリの翻訳、英語の既定の順に採る */
  resolveLibraryText: (override: LabelText | undefined, key: VueFormsMessageKey) => string;
  /** 利用箇所の指定、アプリの翻訳の順に採る。どちらも無ければundefined */
  resolveLocaleText: (override: LabelText | undefined, key: VueFormsLocaleMessageKey) => string | undefined;
  /** 月名・曜日名のロケール。設定のlocale、アプリの$i18nのロケール、ブラウザの言語の順に採る */
  resolveLocale: () => string | undefined;
}

/**
 * アプリの翻訳の関数を取り出す。
 * 設定のtranslateを優先し、無ければグローバルプロパティの$tと$teを使う。どちらも無ければundefinedを返す
 *
 * @param {VueFormsOptions} options アプリ全体の設定
 * @param {Record<string, unknown> | undefined} properties アプリのグローバルプロパティ
 * @returns {Translator | undefined}
 */
function createTranslator(options: VueFormsOptions, properties: Record<string, unknown> | undefined): Translator | undefined {
  const { translate } = options;
  if (translate) {
    return {
      translate: (key, values) => translate(key, values.map(value => typeof value === 'string' || typeof value === 'number' ? value : String(value))),
      exists: key => translate(key) !== key
    };
  }
  const { $t, $te } = properties ?? {};
  if (typeof $t !== 'function' || typeof $te !== 'function') {
    return undefined;
  }
  return {
    translate: (key, values) => String($t.call(properties, key, values)),
    exists: key => Boolean($te.call(properties, key))
  };
}

/**
 * 呼び出したコンポーネントのコンテキストで文字を解決する関数を返す。
 * injectするため、コンポーネントのsetupで呼ぶこと
 *
 * @returns {LabelResolver}
 */
export function useLabelResolver(): LabelResolver {
  const options = useVueFormsOptions();
  const properties: Record<string, unknown> | undefined = getCurrentInstance()?.appContext.config.globalProperties;
  const translator = createTranslator(options, properties);

  const translateText = (text: string, bind: unknown[] = []): string => {
    if (!translator || !text || !translator.exists(text)) {
      return text;
    }
    return translator.translate(text, bind.map(value => typeof value === 'string' ? translateText(value) : value));
  };
  const resolveLabel = (label: LabelText | undefined): string => {
    if (label == null) {
      return '';
    }
    if (typeof label === 'function') {
      return label();
    }
    return typeof label === 'string' ? translateText(label) : translateText(label.code, label.bind);
  };
  const resolveLocaleText = (override: LabelText | undefined, key: VueFormsLocaleMessageKey): string | undefined => {
    if (override != null) {
      return resolveLabel(override);
    }
    return translator?.exists(key) ? translator.translate(key, []) : undefined;
  };
  return {
    resolveLabel,
    translateText,
    resolveLibraryText: (override, key) => {
      if (override != null) {
        return resolveLabel(override);
      }
      return translator?.exists(key) ? translator.translate(key, []) : vueFormsMessages[key];
    },
    resolveLocaleText,
    resolveLocale: () => {
      const i18n = properties?.$i18n as { locale?: unknown; } | undefined;
      // $i18n を vue-i18n の Composer に差し替えているアプリでは、locale が ref になる
      const locale = unref(i18n?.locale);
      const appLocale = typeof locale === 'string' ? locale : undefined;
      return toValue(options.locale) ?? appLocale ?? (typeof navigator === 'undefined' ? undefined : navigator.language);
    }
  };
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
