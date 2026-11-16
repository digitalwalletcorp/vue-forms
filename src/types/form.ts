/** 許容種別 */
export type AllowType = 'number' | 'ascii' | 'decimal' | 'alpha' | 'alphanum';

// Formのモデルが動的に変わる場合の型定義(SelectBoxなど)
export type StringModelType = string;
export type NumberModelType = number | null;
export type BooleanModelType = boolean | null;

/** 翻訳キーと、文言に埋め込む値で指定する文字 */
export interface LabelCode {
  /** 翻訳キー。アプリの翻訳に無ければ、そのまま表示する */
  code: string;
  /** 文言に埋め込む値。文字列の値は、アプリの翻訳にあれば翻訳してから埋め込む */
  bind?: unknown[];
}

/**
 * 表示する文字。
 * 文字列とLabelCodeのcodeは、アプリの翻訳にあるキーなら翻訳し、無ければそのまま表示する。
 * 関数は描画のたびに呼び、返した文字列をそのまま表示する
 */
export type LabelText = string | LabelCode | (() => string);

/** 選択肢1件の値とラベル */
export type ValueLabelPair<V, L> = {
  value: V;
  label: L;
  disabled?: boolean;
  visible?: boolean; // ドロップダウンで表示するかどうか。省略時は表示する（true相当）とみなす
};
/** 選択肢のグループ。childrenの選択肢をoptGroupの見出しでまとめる */
export type GroupValueLabelPair<V, L> = {
  /** グループの見出し。選択肢のlabelと同じ型で受ける */
  optGroup: L;
  children: ValueLabelPair<V, L>[];
  disabled?: boolean;
  visible?: boolean; // ドロップダウンで表示するかどうか。省略時は表示する（true相当）とみなす
};

/** InputDateの文言。未指定の項目はアプリの翻訳、それも無ければ既定の文言になる */
export type InputDateLabels = {
  /** 日付として不正なときのメッセージ */
  invalidDate?: LabelText;
  /** 時刻として不正なときのメッセージ */
  invalidTime?: LabelText;
  /** 書式が不正なときのメッセージ */
  invalidFormat?: LabelText;
  /** カレンダーを開くボタンの読み上げ名 */
  openCalendar?: LabelText;
  /** 時刻の選択を開くボタンの読み上げ名 */
  openTimePicker?: LabelText;
  /** 月の選択の読み上げ名 */
  selectMonth?: LabelText;
  /** 前年へ移動するボタンの読み上げ名 */
  previousYear?: LabelText;
  /** 前月へ移動するボタンの読み上げ名 */
  previousMonth?: LabelText;
  /** 今月へ移動するボタンの読み上げ名 */
  thisMonth?: LabelText;
  /** 翌月へ移動するボタンの読み上げ名 */
  nextMonth?: LabelText;
  /** 翌年へ移動するボタンの読み上げ名 */
  nextYear?: LabelText;
  /** カレンダーの見出しの年月の書式。yyyyは年、MMは2桁の月に置き換える。既定はロケールの表記 */
  yearMonthFormat?: LabelText;
  /** 時刻の選択の「時」の見出し。既定はロケールの表記 */
  hour?: LabelText;
  /** 時刻の選択の「分」の見出し。既定はロケールの表記 */
  minute?: LabelText;
  /** 時刻の選択の「秒」の見出し。既定はロケールの表記 */
  second?: LabelText;
};

/** ToggleInputPasswordの文言。未指定の項目はアプリの翻訳、それも無ければ英語の既定になる */
export type ToggleInputPasswordLabels = {
  /** パスワードを表示するボタンの読み上げ名 */
  show?: LabelText;
  /** パスワードを隠すボタンの読み上げ名 */
  hide?: LabelText;
  /** パスワードの生成ボタンの文言 */
  create?: LabelText;
};

/** MultiSelectBoxの選択リストのボタンの文言。未指定の項目はアプリの翻訳、それも無ければ英語の既定になる */
export type MultiSelectBoxLabels = {
  ok?: LabelText;
  selectAll?: LabelText;
  clear?: LabelText;
  close?: LabelText;
};
