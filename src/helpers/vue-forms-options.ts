import type { AppContext, InjectionKey, MaybeRefOrGetter, Plugin } from 'vue';
import type { MemorizedValueOptions } from '@/internal/memorized-value';

/**
 * 翻訳キーを文言にする関数。キーに対応する文言が無いときはキーをそのまま返すこと
 *
 * @param {string} key 翻訳キー
 * @param {(string | number)[]} [params] 文言に埋め込む値。{0} のような箇所に順に入る
 * @returns {string}
 */
export type VueFormsTranslate = (key: string, params?: (string | number)[]) => string;

/** DatePickerに表示する祝日 */
export type InputDateHoliday = {
  /** yyyy-MM-dd */
  date: string;
  /** 祝日の名前。日付にマウスを重ねると表示する */
  name: string;
  /** 地域の祝日 */
  regional?: boolean;
};

/** InputDateのアプリ既定の設定。vueFormsOptionsKeyのinputDateで渡す。InputDateのpropsに同じ名前の指定があればそちらが優先される */
export type InputDateOptions = {
  /** 指定した年月の祝日を返す。monthは1〜12。未指定なら祝日を表示しない */
  fetchHolidays?: (year: number, month: number) => Promise<InputDateHoliday[]>;
  /** 「今日」の基準にするIANAのタイムゾーン名。未指定ならブラウザのローカル時刻。refか、ストアなどリアクティブな値を返す関数で渡すと、利用者が選んだタイムゾーンの変化に追従する */
  timezone?: MaybeRefOrGetter<string | undefined>;
};

/** アプリ全体の設定 */
export type VueFormsOptions = {
  /** 表示する文字の翻訳。未指定なら、アプリのグローバルプロパティの$tと$teで翻訳する */
  translate?: VueFormsTranslate;
  /** 月名・曜日名のロケール。未指定なら、アプリのグローバルプロパティの$i18nのロケール、それも無ければブラウザの言語 */
  locale?: MaybeRefOrGetter<string | undefined>;
  /** InputDateのアプリ既定の設定 */
  inputDate?: InputDateOptions;
  /** 値の記憶のアプリ全体の設定 */
  memorizedValue?: MemorizedValueOptions;
};

/**
 * アプリ全体の設定をprovide/injectするためのキー
 * provideは任意。画面の上位またはapp.provideで使う
 */
export const vueFormsOptionsKey: InjectionKey<VueFormsOptions> = Symbol('dwui-vue-forms-options');

let defaultAppContext: AppContext | undefined;

/**
 * bodyに描画する部品へ引き継ぐ、アプリのコンテキストの既定値を返す。
 * VueFormsを登録していなければundefinedを返す
 *
 * @returns {AppContext | undefined}
 */
export const getDefaultAppContext = (): AppContext | undefined => {
  return defaultAppContext;
};

/**
 * アプリ全体の設定をprovideし、bodyに描画する部品へアプリのコンテキストを引き継ぐプラグイン。
 * 複数のアプリに登録した場合は、最後に登録したアプリのコンテキストを引き継ぐ
 */
export const VueForms: Plugin<[VueFormsOptions?]> = {
  install(app, options) {
    app.provide(vueFormsOptionsKey, options ?? {});
    // サーバではリクエストごとにアプリが作られるため、コンテキストを保持しない
    if (typeof document !== 'undefined') {
      // eslint-disable-next-line no-underscore-dangle -- プラグインからアプリのコンテキストを得る手段がapp._contextしかないため
      defaultAppContext = app._context;
    }
  }
};

/**
 * ライブラリが表示する文言の英語の既定。翻訳キーと文言の対応
 * アプリの翻訳ファイルに展開すると、翻訳の元にできる
 */
export const vueFormsMessages = {
  'dwui.input-date.invalid-date': 'Invalid date',
  'dwui.input-date.invalid-time': 'Invalid time',
  'dwui.input-date.invalid-format': 'Invalid format',
  'dwui.input-date.open-calendar': 'Open calendar',
  'dwui.input-date.open-time-picker': 'Open time picker',
  'dwui.input-date.select-month': 'Select a month',
  'dwui.input-date.previous-year': 'Previous year',
  'dwui.input-date.previous-month': 'Previous month',
  'dwui.input-date.this-month': 'This month',
  'dwui.input-date.next-month': 'Next month',
  'dwui.input-date.next-year': 'Next year',
  'dwui.toggle-input-password.show': 'Show password',
  'dwui.toggle-input-password.hide': 'Hide password',
  'dwui.toggle-input-password.create': 'CREATE',
  'dwui.multi-select-box.ok': 'OK',
  'dwui.multi-select-box.select-all': 'SELECT ALL',
  'dwui.multi-select-box.clear': 'CLEAR',
  'dwui.multi-select-box.close': 'CLOSE'
} as const;

/** ライブラリの文言のキー */
export type VueFormsMessageKey = keyof typeof vueFormsMessages;

/** アプリの翻訳が無いとき、ロケールの表記を使う文言のキー */
export type VueFormsLocaleMessageKey = 'dwui.input-date.year-month-format' | 'dwui.input-date.hour' | 'dwui.input-date.minute' | 'dwui.input-date.second';
