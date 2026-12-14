import { VueFormsError } from '@/helpers/error-observer';
import type { LabelText } from '@/types/form';

/**
 * codeの文言に渡すパラメータ
 * 文字列は翻訳キー、数値はそのまま、'$index'は1起点の行番号になる。配列は行の添字で1つを選ぶ
 */
export type ValidationBindParam = string | number | (string | number)[];

/** エラーの文言を翻訳キーで指定する */
export interface ValidationMessageCode {
  /** 文言の翻訳キー */
  code: string;
  /** 文言へ埋め込む値 */
  bind?: ValidationBindParam[];
  message?: never;
}

/** エラーの文言を、翻訳キー・文言・文言を返す関数のいずれかで指定する */
export interface ValidationMessageText {
  message: LabelText;
  code?: never;
  bind?: never;
}

/** エラーの文言の指定。codeとmessageのどちらか一方を指定する */
export type ValidationMessage = ValidationMessageCode | ValidationMessageText;

export type ValidationRule = ValidationMessage & {
  /** バリデーションルール */
  rule: boolean | boolean[];
  /** エラー発生項目のキー */
  key?: string | string[];
  /** 条件（validを指定すると条件が正常を示すようになる） */
  condition?: 'valid' | 'invalid';
  /** ルールID */
  ruleId?: string;
  /** 前提条件となるルールIDの配列 */
  prerequisite?: string | string[];
};

export interface ValidationError {
  /** 項目名： エラーアイテム配列 */
  [key: string]: ErrorItem[];
}

export type ErrorItem = ValidationMessage & {
  /** エラー発生項目のキー */
  key?: string;
  /** ルールID */
  ruleId?: string;
};

/**
 * バリデーションチェックを行う
 *
 * 項目名を省略した場合は、バリデーションマップに含まれる全てのチェックを行う
 * 項目名を指定した場合は、バリデーションマップの項目名に該当するチェックのみ行う
 *
 * @param {ValidationError | undefined} errorObserver エラーオブザーバ
 * @param {Record<string, ValidationRule[]>} validationRules バリデーションルール
 * @param {string | string[]} [keys] 項目名
 * @param {number} [index] インデックス番号。指定すると、ruleがbooleanのルールのエラーを `key[index]` に格納する。特定の行だけをチェックするときに使う
 * @returns 全てのバリデーションチェックが正常だった場合 true
 */
export function doValidate(
  errorObserver: ValidationError | undefined,
  validationRules: Record<string, ValidationRule[]>,
  keys?: string | string[],
  index?: number
): boolean {
  if (!errorObserver) {
    throw new VueFormsError('Function doValidate has been called but no reference for validation error observer found.');
  }
  const targetKeys = keys
    ? typeof keys === 'string'
      ? [keys]
      : keys
    : Object.keys(validationRules);
  clearErrors(errorObserver, targetKeys);
  for (const key of targetKeys) {
    if (!Object.hasOwn(validationRules, key)) {
      throw new VueFormsError(`key '${key}' not exists in validationRules`, {
        cause: validationRules
      });
    }
    for (const rules of validationRules[key]) {
      if (Array.isArray(rules.rule)) {
        // boolean[] の場合
        for (const index of rules.rule.keys()) {
          validateChunk(errorObserver, key, rules, index);
        }
      } else {
        // boolean の場合
        validateChunk(errorObserver, key, rules, index);
      }
    }
  }
  return !containsError(errorObserver, targetKeys);
}

/**
 * ルール個別のチェックを行う
 *
 * @param {ValidationError} errors バリデーションエラー
 * @param {string} key キー
 * @param {ValidationRule} rules バリデーションルール
 * @param {number} [index] インデックス番号
 */
export function validateChunk(errors: ValidationError, key: string, rules: ValidationRule, index?: number): void {
  const indexedKey = index != null ? `${key}[${index}]` : key;
  if (Object.keys(errors).length && rules.prerequisite) {
    // チェック前提条件が設定されている場合
    const hasRuleError = (errorItems: ErrorItem[] | undefined, ruleId: string): boolean => {
      return !!errorItems?.some(item => item.ruleId === ruleId);
    };
    const prerequisites = Array.isArray(rules.prerequisite) ? rules.prerequisite : [rules.prerequisite];
    const prerequisite = prerequisites.find(pre => {
      if (pre.includes('.')) {
        // 前提条件に . を含む場合 => 別のkeyのエラーを対象とする
        // 行のチェックでは同じ行のエラーを探す。ヘッダ項目のような行を持たないkeyも前提にできるよう、添字の無いkeyのエラーも探す
        const [preKey, preRuleId] = pre.split('.');
        return (index != null && hasRuleError(errors[`${preKey}[${index}]`], `${preRuleId}[${index}]`))
          || hasRuleError(errors[preKey], preRuleId);
      }
      // 前提条件に . を含まない場合 => このkeyのみを対象とする
      return hasRuleError(errors[indexedKey], index != null ? `${pre}[${index}]` : pre);
    });
    if (prerequisite != null) {
      return;
    }
  }
  const rule = Array.isArray(rules.rule) ? rules.rule[index || 0] : rules.rule;
  if (rules.condition === 'valid'
    ? rule === false
    : rule === true
  ) {
    const errorItems = errors[indexedKey] || [];
    const itemKey = Array.isArray(rules.key) ? rules.key[index || 0] : rules.key;
    const ruleId = rules.ruleId && (index != null || Array.isArray(rules.rule))
      ? `${rules.ruleId}[${index || 0}]`
      : rules.ruleId;
    const errorItem: ErrorItem = rules.message != null
      ? { key: itemKey, ruleId, message: rules.message }
      : { key: itemKey, ruleId, code: rules.code, bind: rules.bind };
    errorItems.push(errorItem);
    errors[indexedKey] = errorItems;
  }
}

/**
 * 指定したキーのエラーがあるかを返す
 * 文字列のキーは、そのキーと添字付きキー(`key[0]`など)に一致する。正規表現はエラーキーと照合する
 *
 * @param {ValidationError | undefined} errorObserver エラーオブザーバ
 * @param {string | RegExp | (string | RegExp)[]} [keys] 対象のキー。省略した場合はすべてのキー
 * @returns {boolean}
 */
export function containsError(errorObserver: ValidationError | undefined, keys?: string | RegExp | (string | RegExp)[]): boolean {
  if (!errorObserver) {
    return false;
  }
  return Object.keys(errorObserver).some(errorKey => matchesErrorKey(errorKey, keys));
}

/**
 * 指定したキーのエラーを抜き出して返す
 * 文字列のキーは、そのキーと添字付きキー(`key[0]`など)に一致する。正規表現はエラーキーと照合する
 *
 * @param {ValidationError | undefined} errorObserver エラーオブザーバ
 * @param {string | RegExp | (string | RegExp)[]} [keys] 対象のキー。省略した場合はすべてのキー
 * @returns {ValidationError}
 */
export function extractErrors(errorObserver: ValidationError | undefined, keys?: string | RegExp | (string | RegExp)[]): ValidationError {
  const extracted: ValidationError = {};
  if (!errorObserver) {
    return extracted;
  }
  for (const [errorKey, errorItems] of Object.entries(errorObserver)) {
    if (matchesErrorKey(errorKey, keys)) {
      extracted[errorKey] = errorItems;
    }
  }
  return extracted;
}

/**
 * 指定したキーのエラーを消す
 * 文字列のキーは、そのキーと添字付きキー(`key[0]`など)に一致する。正規表現はエラーキーと照合する
 *
 * @param {ValidationError | undefined} errorObserver エラーオブザーバ
 * @param {string | RegExp | (string | RegExp)[]} [keys] 対象のキー。省略した場合はすべてのキー
 */
export function clearErrors(errorObserver: ValidationError | undefined, keys?: string | RegExp | (string | RegExp)[]): void {
  if (!errorObserver) {
    return;
  }
  for (const errorKey of Object.keys(errorObserver)) {
    if (matchesErrorKey(errorKey, keys)) {
      delete errorObserver[errorKey];
    }
  }
}

/**
 * エラーキーが対象のキーに一致するかを返す。対象のキーを省略した場合は常に一致する
 *
 * @param {string} errorKey エラーキー
 * @param {string | RegExp | (string | RegExp)[]} [keys] 対象のキー
 * @returns {boolean}
 */
function matchesErrorKey(errorKey: string, keys?: string | RegExp | (string | RegExp)[]): boolean {
  if (keys == null) {
    return true;
  }
  const selectors = Array.isArray(keys) ? keys : [keys];
  return selectors.some(selector => {
    if (typeof selector === 'string') {
      return errorKey === selector || indexedKeyPattern(selector).test(errorKey);
    }
    // gフラグ付きの正規表現でもlastIndexに左右されないよう、testではなくsearchで照合する
    return errorKey.search(selector) !== -1;
  });
}

/**
 * キーに添字を付けたエラーキー(`key[0]`など)に一致する正規表現を返す
 * キーに正規表現の特殊文字が含まれても文字どおりに一致させるため、エスケープしてから組み立てる
 *
 * @param {string} key キー
 * @returns {RegExp}
 */
function indexedKeyPattern(key: string): RegExp {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escapedKey}\\[\\d+\\]$`);
}
