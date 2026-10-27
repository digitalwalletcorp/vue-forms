import { getCurrentInstance, onMounted, toValue, watch } from 'vue';
import type { ComponentInternalInstance, MaybeRefOrGetter, Ref } from 'vue';
import { useVueFormsOptions } from '@/internal/library-text';

/** 記憶した値をまとめて保存するlocalStorageのキー。利用者ごとの記憶は、この後ろに ':' と利用者を表す値を付けたキーに保存する */
const STORAGE_KEY = 'dwui-memorized-form-value';

/** useMemorizedValueのアプリ全体の設定。vueFormsOptionsKeyのmemorizedValueで渡す */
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
 * 呼び出したコンポーネントが、どの画面のどこに置かれているかを表す文字列を返す
 *
 * - 画面: vue-routerのルート定義(/detail/:id など)。実際のパスにするとパラメータごとに別の記憶になるため定義を使う。
 *   vue-routerを依存に加えないよう、アプリに登録された$routeから読む。ルーターが無いアプリではundefinedにする
 * - 置き場所: 呼び出したコンポーネントから親へたどった__nameの並び。
 *   レイアウトから描画される部品はルート定義が同じになるため、部品の名前で区別する。
 *   __fileは開発時にしか付かないため使えないが、__nameは本番のビルドにも残るのでこれを使ってスコープ文字列を生成
 *
 * @param {ComponentInternalInstance} instance 呼び出したコンポーネント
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

/**
 * useMemorizedValueのオプション
 */
export interface UseMemorizedValueOptions<T> {
  /** 記憶した値を検証する。falseを返した値は復元せず、記憶から消す */
  validate?: (value: unknown) => value is T;
}

/**
 * useMemorizedValueの戻り値
 */
export interface UseMemorizedValueReturn {
  /** このキーの記憶を消す。その後に値が変われば、また保存する */
  clear: () => void;
}

/**
 * 入力値をlocalStorageに記憶し、次に表示したときに復元する
 * 画面のsetupで、値を使う他のonMountedより前に呼ぶ
 *
 * - 記憶は、呼び出したコンポーネントの画面・置き場所とkeyの組み合わせで分かれる
 * - vueFormsOptionsKeyのmemorizedValue.namespaceがprovideされていれば、さらに利用者ごとに分かれる
 * - 表示時(onMounted)に記憶した値があれば、sourceへ戻す。validateを指定した場合は、検証を通った値だけを戻す
 * - 以後はsourceが変わるたびに保存する
 * - サーバー側の描画(SSR)ではonMountedが実行されないため、何もしない
 * - setupの外で呼ばれた場合は、警告を出して何もしない。記憶されないまま黙って動くのを避けるため、本番でも警告を出す
 *
 * @param {string} key 記憶のキー。呼び出したコンポーネントの中で一意になるように付ける
 * @param {Ref<T>} source 記憶する値。reactiveなオブジェクトのプロパティはtoRefで渡す
 * @param {UseMemorizedValueOptions<T>} [options]
 * @returns {UseMemorizedValueReturn}
 */
export function useMemorizedValue<T>(key: string, source: Ref<T>, options: UseMemorizedValueOptions<T> = {}): UseMemorizedValueReturn {
  const instance = getCurrentInstance();
  if (!instance) {
    // eslint-disable-next-line no-console
    console.warn('[vue-forms] useMemorizedValue must be called in setup. The value is not memorized.');
    return { clear: () => undefined };
  }
  const appOptions = useVueFormsOptions().memorizedValue ?? {};
  const storageKey = (): string => storageKeyOf(toValue(appOptions.namespace));
  const valueKey = `${resolveScope(instance)}|${key}`;
  const clear = (): void => {
    const values = readMemorizedValues(storageKey());
    if (valueKey in values) {
      delete values[valueKey];
      writeMemorizedValues(storageKey(), values);
    }
  };
  onMounted(() => {
    const values = readMemorizedValues(storageKey());
    if (valueKey in values) {
      const value = values[valueKey];
      if (!options.validate || options.validate(value)) {
        source.value = value as T;
      } else {
        clear();
      }
    }
    // 復元した値を保存し直さないよう、復元の後で監視を始める
    watch(source, (newValue: T) => {
      const latestValues = readMemorizedValues(storageKey());
      latestValues[valueKey] = newValue;
      writeMemorizedValues(storageKey(), latestValues);
    }, {
      deep: true,
      // sourceを初期値に戻した直後にclearを呼んだとき、遅れて実行される保存で記憶が残らないよう、変更のたびに保存する
      flush: 'sync'
    });
  });
  return { clear };
}

/**
 * useMemorizedValueで記憶した値を消す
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
