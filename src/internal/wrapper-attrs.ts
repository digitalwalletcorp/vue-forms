/**
 * ルートが入れ物のコンポーネントで、ルート要素に付ける属性を返す。class と style だけを返す。
 * useAttrs() の値はリアクティブではないため、テンプレートの中で呼ぶ。
 *
 * @param {Record<string, unknown>} attrs useAttrs() の値
 * @returns {Record<string, unknown>}
 */
export const rootAttrs = (attrs: Record<string, unknown>): Record<string, unknown> => {
  return {
    class: attrs.class,
    style: attrs.style
  };
};

/**
 * ルートが入れ物のコンポーネントで、内側の入力要素に付ける属性を返す。class と style 以外の属性とイベントリスナーを返す。
 * useAttrs() の値はリアクティブではないため、テンプレートの中で呼ぶ。
 *
 * @param {Record<string, unknown>} attrs useAttrs() の値
 * @returns {Record<string, unknown>}
 */
export const controlAttrs = (attrs: Record<string, unknown>): Record<string, unknown> => {
  const { class: _class, style: _style, ...control } = attrs;
  return control;
};
