import { computed, inject, provide, reactive, toValue } from 'vue';
import type { ComputedRef, InjectionKey, MaybeRefOrGetter } from 'vue';
import type { ErrorItem, ValidationError } from '@/helpers/validation';
import type { VueFormsTranslate } from '@/helpers/vue-forms-options';
import { resolveLabel, translateMessage, useVueFormsOptions } from '@/internal/form-helper';

/**
 * vue-formsがスローするエラー
 * 呼び出し側がvue-forms由来のエラーを判別できるように、専用のクラスにしている
 */
export class VueFormsError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'VueFormsError';
  }
}

/**
 * エラーオブザーバをprovide/injectするためのキー
 * アプリはこのキーでエラーオブザーバをprovideし、入力コンポーネントはこのキーでinjectする
 */
export const errorObserverKey: InjectionKey<ValidationError> = Symbol('dwui-error-observer');

/**
 * エラーオブザーバを作り、配下のコンポーネントへprovideする
 * 画面のsetupで呼び、返り値をdoValidateに渡す
 *
 * @returns {ValidationError} エラーオブザーバ
 */
export function useErrorObserver(): ValidationError {
  const errorObserver = reactive<ValidationError>({});
  provide(errorObserverKey, errorObserver);
  return errorObserver;
}

/**
 * 指定したキー項目のエラーの有無と、ツールチップ表示用の文字列を返す
 * provideされたエラーオブザーバをinjectするため、コンポーネントのsetupで呼ぶこと
 *
 * @param {MaybeRefOrGetter<string | undefined>} key バリデーションルールのキー
 * @param {MaybeRefOrGetter<number | undefined>} [index] インデックス番号
 * @returns {{ hasError: ComputedRef<boolean>; message: ComputedRef<string> }}
 */
export function useInputError(
  key: MaybeRefOrGetter<string | undefined>,
  index?: MaybeRefOrGetter<number | undefined>
): { hasError: ComputedRef<boolean>; message: ComputedRef<string> } {
  const errorObserver = inject(errorObserverKey, undefined);
  const { translate } = useVueFormsOptions();
  return {
    hasError: computed(() => hasInputError(errorObserver, toValue(key), toValue(index))),
    message: computed(() => buildTooltip(translate, errorObserver, toValue(key), toValue(index)))
  };
}

/**
 * 指定したキー項目に入力エラーが発生しているかを返す
 *
 * @param {ValidationError | undefined} errorObserver バリデーションエラーのセット
 * @param {string | undefined} key バリデーションルールのキー
 * @param {number} [index] インデックス番号
 * @returns {boolean} 指定したキー項目にエラーが発生している場合 true
 */
export function hasInputError(errorObserver: ValidationError | undefined, key: string | undefined, index?: number): boolean {
  return 0 < findErrorItems(errorObserver, key, index).length;
}

/**
 * 指定したキー項目のエラーアイテムを返す。無ければ空配列
 *
 * @param {ValidationError | undefined} errorObserver
 * @param {string | undefined} key
 * @param {number} [index]
 * @returns {ErrorItem[]}
 */
function findErrorItems(errorObserver: ValidationError | undefined, key: string | undefined, index?: number): ErrorItem[] {
  if (!errorObserver || !key) {
    return [];
  }
  return errorObserver[key] ?? (index != null ? errorObserver[`${key}[${index}]`] : undefined) ?? [];
}

/**
 * エラーアイテムを文言にし、', 'で連結した文字列を返す
 * messageがあればそれを文言にし、無ければcodeをbindとともに翻訳する
 *
 * @param {VueFormsTranslate | undefined} translate アプリの翻訳
 * @param {ValidationError | undefined} errorObserver
 * @param {string | undefined} key
 * @param {number} [index]
 * @returns {string}
 */
function buildTooltip(translate: VueFormsTranslate | undefined, errorObserver: ValidationError | undefined, key: string | undefined, index?: number): string {
  const messages: string[] = [];
  for (const errorItem of findErrorItems(errorObserver, key, index)) {
    if (errorItem.message != null) {
      messages.push(resolveLabel(errorItem.message));
      continue;
    }
    const bindParams = (errorItem.bind ?? []).map(bind => {
      const param = Array.isArray(bind) ? bind[index ?? 0] : bind;
      if (typeof param === 'number') {
        return String(param);
      }
      if (param === '$index') {
        return String((index ?? 0) + 1);
      }
      return translateMessage(translate, param);
    });
    messages.push(translateMessage(translate, errorItem.code, bindParams));
  }
  return messages.join(', ');
}
