import { inject } from 'vue';
import { vueFormsMessages, vueFormsOptionsKey } from '@/helpers/vue-forms-options';
import type { VueFormsMessageKey, VueFormsOptions, VueFormsTranslate } from '@/helpers/vue-forms-options';
import { resolveLabel } from '@/internal/form-helper';
import type { LabelText } from '@/types/form';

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
