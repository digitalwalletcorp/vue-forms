import type { Plugin } from 'vue';
import { vueFormsOptionsKey } from '@/helpers/vue-forms-options';
import type { VueFormsOptions } from '@/helpers/vue-forms-options';

/** テスト用の翻訳の文言 */
const messages: Record<string, string> = {
  'code.W001': '{0} is required',
  'code.W002': 'Row {0} is invalid',
  'item.name': 'Name',
  'item.first': 'First',
  'item.second': 'Second',
  'item.apple': 'Apple',
  'item.banana': 'Banana',
  'item.none': 'None',
  'dwui.input-date.invalid-date': 'invalid date',
  'dwui.input-date.invalid-time': 'invalid time',
  'dwui.input-date.invalid-format': 'invalid format'
};

/** テスト用の翻訳。キーが無ければキーをそのまま返す */
export const testTranslate = (key: string, params: (string | number)[] = []): string => {
  const message = messages[key];
  return message == null ? key : message.replace(/\{(\d+)\}/g, (_, index: string) => String(params[Number(index)] ?? ''));
};

/**
 * テスト用のアプリ全体の設定をprovideするプラグイン。アプリと同じくapp.provideで渡す
 *
 * @param {VueFormsOptions} [extra] 翻訳とロケールに加える設定
 * @returns {Plugin}
 */
export const createTestOptions = (extra: VueFormsOptions = {}): Plugin => ({
  install(app) {
    app.provide(vueFormsOptionsKey, {
      translate: testTranslate,
      locale: 'en',
      ...extra
    });
  }
});
