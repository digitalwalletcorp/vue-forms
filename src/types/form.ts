/** 許容種別 */
export type AllowType = 'number' | 'ascii' | 'decimal' | 'alpha' | 'alphanum';

// Formのモデルが動的に変わる場合の型定義(SelectBoxなど)
export type StringModelType = string;
export type NumberModelType = number | null;
export type BooleanModelType = boolean | null;

/** 選択肢などのラベル。言語の切り替えに追従させる場合は文字列を返す関数で渡す */
export type LabelText = string | (() => string);

/** 選択肢1件の値とラベル */
export type ValueLabelPair<V = any, L = LabelText> = {
  value: V;
  label: L;
  disabled?: boolean;
  visible?: boolean; // ドロップダウンで表示するかどうか。省略時は表示する（true相当）とみなす
};
/** 選択肢のグループ。childrenの選択肢をoptGroupの見出しでまとめる */
export type GroupValueLabelPair<V = any, L = LabelText> = {
  optGroup: string;
  children: ValueLabelPair<V, L>[];
  disabled?: boolean;
  visible?: boolean; // ドロップダウンで表示するかどうか。省略時は表示する（true相当）とみなす
};

/** InputDateの文言。未指定の項目はアプリの翻訳、それも無ければ英語の既定になる */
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
