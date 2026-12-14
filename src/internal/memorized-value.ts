import { getCurrentInstance, onBeforeUnmount, onMounted, toValue, watch } from 'vue';
import type { ComponentInternalInstance, MaybeRefOrGetter } from 'vue';
import { useVueFormsOptions } from '@/internal/form-helper';
import type { BooleanModelType, NumberModelType, StringModelType } from '@/types/form';

/** 記憶した値をまとめて保存するlocalStorageのキー。利用者ごとの記憶は、この後ろに ':' と利用者を表す値を付けたキーに保存する */
const STORAGE_KEY = 'dwui-memorized-form-value';

/** 値の記憶のアプリ全体の設定。vueFormsOptionsKeyのmemorizedValueで渡す */
export type MemorizedValueOptions = {
  /** 記憶を分ける利用者を表す値。読み書きのたびに評価し、undefinedのときは利用者で分けない共通の記憶を使う */
  namespace?: MaybeRefOrGetter<string | undefined>;
};

/**
 * 利用者を表す値から、記憶を保存するlocalStorageのキーを返す
 *
 * @param {string} [namespace] 利用者を表す値。未指定なら共通の記憶
 * @returns {string}
 */
function storageKeyOf(namespace?: string): string {
  return namespace == null ? STORAGE_KEY : `${STORAGE_KEY}:${namespace}`;
}

/**
 * 記憶した値をすべて読み込む
 * プライベートモードなどでlocalStorageを使えない場合や、保存内容が壊れている場合は空として扱う
 *
 * @param {string} storageKey 保存先のlocalStorageのキー
 * @returns {Record<string, unknown>}
 */
function readMemorizedValues(storageKey: string): Record<string, unknown> {
  try {
    const json = localStorage.getItem(storageKey);
    return json ? JSON.parse(json) as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

/**
 * 記憶した値をすべて保存する
 * 保存に失敗しても画面の動作は止めない
 *
 * @param {string} storageKey 保存先のlocalStorageのキー
 * @param {Record<string, unknown>} values
 */
function writeMemorizedValues(storageKey: string, values: Record<string, unknown>): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(values));
  } catch {
    // fall-through
  }
}

/**
 * 部品が、どの画面のどこに置かれているかを表す文字列を返す
 *
 * - 画面: vue-routerのルート定義(/detail/:id など)。実際のパスにするとパラメータごとに別の記憶になるため定義を使う。
 *   vue-routerを依存に加えないよう、アプリに登録された$routeから読む。ルーターが無いアプリではundefinedにする
 * - 置き場所: 部品から親へたどった__nameの並び。
 *   レイアウトから描画される部品はルート定義が同じになるため、部品の名前で区別する。
 *   __fileは開発時にしか付かないため使えないが、__nameは本番のビルドにも残るのでこれを使う
 *
 * @param {ComponentInternalInstance} instance 部品
 * @returns {string}
 */
function resolveScope(instance: ComponentInternalInstance): string {
  const route = instance.appContext.config.globalProperties.$route as { matched?: { path: string }[] } | undefined;
  const routePath = route?.matched?.at(-1)?.path;
  const names: (string | undefined)[] = [];
  for (let current: ComponentInternalInstance | null = instance; current != null; current = current.parent) {
    const type = current.type as { __name?: string; name?: string };
    // eslint-disable-next-line no-underscore-dangle
    names.push(type.__name ?? type.name);
  }
  return `${routePath}|${names.join('<')}`;
}

/** 記憶のキーごとに、復元と保存を担当している部品。同じキーを持つ部品が複数あるときは、最初に登録した1つだけが担当する */
const owners = new Map<string, ComponentInternalInstance>();

/** 記憶する値の型 */
export type MemorizedModelType = 'string' | 'number' | 'boolean';

/** modelTypeに対応するバインド値の型 */
type ModelValueOf<M extends MemorizedModelType> = M extends 'string' ? StringModelType : M extends 'number' ? NumberModelType : BooleanModelType;

/**
 * 記憶から読んだ値が、modelTypeのバインド値として復元できるかを返す
 * 'number'と'boolean'はnullも許す
 *
 * @param {unknown} value 記憶から読んだ値
 * @param {MemorizedModelType} modelType バインド値の型
 * @returns {boolean}
 */
export function isMemorizedScalar<M extends MemorizedModelType>(value: unknown, modelType: M): value is ModelValueOf<M> {
  return typeof value === modelType || (value === null && modelType !== 'string');
}

/**
 * 記憶から読んだ値が、modelTypeの要素を持つ配列として復元できるかを返す
 *
 * @param {unknown} value 記憶から読んだ値
 * @param {'string' | 'number'} modelType 配列の要素の型
 * @returns {boolean}
 */
export function isMemorizedArray<M extends 'string' | 'number'>(value: unknown, modelType: M): value is ModelValueOf<M>[] {
  return Array.isArray(value) && value.every(item => typeof item === modelType);
}

/** 部品が記憶するバインド値の読み書き */
export interface MemorizedModel<T> {
  /** 今のバインド値 */
  get: () => unknown;
  /** 復元した値をバインド値にする */
  set: (value: T) => void;
  /** 記憶から読んだ値がTとして復元できるかを返す。falseの値は復元せず、記憶から消す */
  validate: (value: unknown) => boolean;
}

/**
 * 部品のバインド値をlocalStorageに記憶し、次に表示したときに復元する
 * 部品のsetupで呼ぶ
 *
 * - 記憶は、部品の画面・置き場所とmemoryKeyの組み合わせで分かれる
 * - vueFormsOptionsKeyのmemorizedValue.namespaceがprovideされていれば、さらに利用者ごとに分かれる
 * - 同じ記憶を持つ部品が複数あるときは、最初にsetupした1つだけが復元と保存を行う
 * - 表示時(onMounted)に記憶した値があり、validateを通れば、setで復元する
 * - 以後はgetの値が変わるたびに保存する
 * - サーバー側の描画(SSR)ではonMountedが実行されないため、何もしない
 *
 * @param {string} [memoryKey] 記憶のキー。未指定なら記憶しない
 * @param {MemorizedModel<T>} model バインド値の読み書き
 */
export function useMemorizedModel<T>(memoryKey: string | undefined, model: MemorizedModel<T>): void {
  if (memoryKey == null || memoryKey === '') {
    return;
  }
  const instance = getCurrentInstance();
  if (!instance) {
    // eslint-disable-next-line no-console
    console.warn('[vue-forms] useMemorizedModel must be called in setup. The value is not memorized.');
    return;
  }
  const appOptions = useVueFormsOptions().memorizedValue ?? {};
  const storageKey = (): string => storageKeyOf(toValue(appOptions.namespace));
  const valueKey = `${resolveScope(instance)}|${memoryKey}`;
  if (owners.has(valueKey)) {
    return;
  }
  owners.set(valueKey, instance);
  onBeforeUnmount(() => {
    if (owners.get(valueKey) === instance) {
      owners.delete(valueKey);
    }
  });
  onMounted(() => {
    // 復元した値は、親からバインド値として戻ってきたときに保存し直さない
    let lastSaved: string | undefined;
    const values = readMemorizedValues(storageKey());
    if (valueKey in values) {
      const value = values[valueKey];
      if (model.validate(value)) {
        lastSaved = JSON.stringify(value);
        model.set(value as T);
      } else {
        delete values[valueKey];
        writeMemorizedValues(storageKey(), values);
      }
    }
    watch(model.get, (newValue: unknown) => {
      const json = JSON.stringify(newValue);
      if (json === lastSaved) {
        return;
      }
      lastSaved = json;
      const latestValues = readMemorizedValues(storageKey());
      latestValues[valueKey] = newValue;
      writeMemorizedValues(storageKey(), latestValues);
    }, {
      deep: true,
      // 変更のたびに保存し、遅れて実行される保存で古い値が残らないようにする
      flush: 'sync'
    });
  });
}

/**
 * 記憶した値を消す
 *
 * @param {string} [namespace] 利用者を表す値。指定した利用者の記憶だけを消す。未指定なら共通の記憶と全利用者の記憶を消す
 */
export function clearMemorizedValues(namespace?: string): void {
  try {
    if (namespace != null) {
      localStorage.removeItem(storageKeyOf(namespace));
      return;
    }
    const storageKeys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);
      if (storageKey === STORAGE_KEY || storageKey?.startsWith(`${STORAGE_KEY}:`)) {
        storageKeys.push(storageKey);
      }
    }
    for (const storageKey of storageKeys) {
      localStorage.removeItem(storageKey);
    }
  } catch {
    // fall-through
  }
}
