import { describe, it, expect } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import * as FormHelper from '@/internal/form-helper';
import { vueFormsOptionsKey } from '@/helpers/vue-forms-options';
import type { VueFormsOptions, VueFormsTranslate } from '@/helpers/vue-forms-options';

const translate: VueFormsTranslate = (key, params = []) => {
  const messages: Record<string, string> = {
    'message.required': '{0} is required',
    'item.name': 'Name',
    'dwui.multi-select-box.ok': '決定',
    'dwui.input-date.hour': 'H'
  };
  const message = messages[key];
  return message == null ? key : message.replace('{0}', String(params[0] ?? ''));
};

describe('form-helper', () => {
  describe('checkAllowType', () => {
    describe('ascii', () => {
      it('正常', () => {
        const result = FormHelper.checkAllowType('abcdefg', 'ascii');
        expect(result).toBe(true);
      });
      it('異常', () => {
        const result = FormHelper.checkAllowType('£abcdefg', 'ascii');
        expect(result).toBe(false);
      });
    });

    describe('number', () => {
      it('正常', () => {
        const result = FormHelper.checkAllowType('1234567890', 'number');
        expect(result).toBe(true);
      });
      it('異常', () => {
        const result = FormHelper.checkAllowType('10.123', 'number');
        expect(result).toBe(false);
      });
    });

    describe('decimal', () => {
      it('正常', () => {
        const result = FormHelper.checkAllowType('10.123', 'decimal');
        expect(result).toBe(true);
      });
      it('異常', () => {
        const result = FormHelper.checkAllowType('abcdefg', 'decimal');
        expect(result).toBe(false);
      });
    });

    describe('alpha', () => {
      it('正常', () => {
        const result = FormHelper.checkAllowType('abcABC', 'alpha');
        expect(result).toBe(true);
      });
      it('異常', () => {
        const result = FormHelper.checkAllowType('abc$ABC', 'alpha');
        expect(result).toBe(false);
      });
    });

    describe('alphanum', () => {
      it('正常', () => {
        const result = FormHelper.checkAllowType('abc123', 'alphanum');
        expect(result).toBe(true);
      });
      it('異常', () => {
        const result = FormHelper.checkAllowType('abc123.000', 'alphanum');
        expect(result).toBe(false);
      });
    });
  });

  describe('checkRegExp', () => {
    it('マッチ(string)', () => {
      const result = FormHelper.checkRegExp('abc: 1001', '100');
      expect(result).toBe(true);
    });
    it('マッチ(RegExp)', () => {
      const result = FormHelper.checkRegExp('abc: 1001', /100/);
      expect(result).toBe(true);
    });
    it('非マッチ(string)', () => {
      const result = FormHelper.checkRegExp('abc: 1001', '200');
      expect(result).toBe(false);
    });
    it('非マッチ(RegExp)', () => {
      const result = FormHelper.checkRegExp('abc: 1001', /200/);
      expect(result).toBe(false);
    });
  });

  describe('filterInput', () => {
    describe('allowType: ascii', () => {
      it('allowType(ascii)', () => {
        const result = FormHelper.filterInput('abcABCあいう009$', {
          allowType: 'ascii'
        });
        expect(result).toBe('abcABC009$');
      });
    });

    describe('allowType: number', () => {
      it('allowType(number) ノーマル', () => {
        const result = FormHelper.filterInput('100,000', {
          allowType: 'number'
        });
        expect(result).toBe('100000');
      });
      it('allowType(number) 符号付き(+)', () => {
        const result = FormHelper.filterInput('+100,000', {
          allowType: 'number'
        });
        expect(result).toBe('+100000');
      });
      it('allowType(decimal) 符号付き(-)', () => {
        const result = FormHelper.filterInput('-100,000', {
          allowType: 'number'
        });
        expect(result).toBe('-100000');
      });
      it('allowType(decimal) 英字含む', () => {
        const result = FormHelper.filterInput('123abc456', {
          allowType: 'number'
        });
        expect(result).toBe('123456');
      });
      it('allowType(decimal) 小数点含む', () => {
        const result = FormHelper.filterInput('100,000.00', {
          allowType: 'number'
        });
        expect(result).toBe('10000000');
      });
    });

    describe('allowType: decimal', () => {
      it('allowType(decimal) ノーマル', () => {
        const result = FormHelper.filterInput('100,000.00', {
          allowType: 'decimal'
        });
        expect(result).toBe('100000.00');
      });
      it('allowType(decimal) 符号付き(+)', () => {
        const result = FormHelper.filterInput('+100,000.00', {
          allowType: 'decimal'
        });
        expect(result).toBe('+100000.00');
      });
      it('allowType(decimal) 符号付き(-)', () => {
        const result = FormHelper.filterInput('-100,000.00', {
          allowType: 'decimal'
        });
        expect(result).toBe('-100000.00');
      });
      it('allowType(decimal) 英字含む', () => {
        const result = FormHelper.filterInput('123abc456', {
          allowType: 'decimal'
        });
        expect(result).toBe('123456');
      });
      it('allowType(decimal) 小数点2つ', () => {
        const result = FormHelper.filterInput('100.200.300', {
          allowType: 'decimal'
        });
        expect(result).toBe('100.200300');
      });
    });

    describe('allowType: alpha', () => {
      it('allowType(alpha)', () => {
        const result = FormHelper.filterInput('abcABCあいう009$', {
          allowType: 'alpha'
        });
        expect(result).toBe('abcABC');
      });
    });

    describe('allowType: alphanum', () => {
      it('allowType(alphanum)', () => {
        const result = FormHelper.filterInput('abcABCあいう009$', {
          allowType: 'alphanum'
        });
        expect(result).toBe('abcABC009');
      });
    });

    describe('allowRegexp: 英数', () => {
      it('allowRegexp', () => {
        const result = FormHelper.filterInput('abcABC999.00', {
          allowRegexp: /^[0-9a-z]+$/
        });
        expect(result).toBe('abc99900');
      });
    });
  });

  describe('useLabelResolver', () => {
    const resolverWith = (options: VueFormsOptions | undefined): FormHelper.LabelResolver => {
      let resolver: FormHelper.LabelResolver | undefined;
      mount(defineComponent({
        setup() {
          resolver = FormHelper.useLabelResolver();
          return () => h('span');
        }
      }), {
        global: { provide: options ? { [vueFormsOptionsKey as symbol]: options } : {} }
      });
      return resolver!;
    };

    describe('resolveLabel', () => {
      it('translates a string that is a translation key, and returns other strings as they are', () => {
        const { resolveLabel } = resolverWith({ translate });
        expect(resolveLabel('item.name')).toBe('Name');
        expect(resolveLabel('Apple')).toBe('Apple');
        expect(resolveLabel('')).toBe('');
        expect(resolveLabel(undefined)).toBe('');
      });

      it('translates a code with its bind, and translates a bind value that is a translation key', () => {
        const { resolveLabel } = resolverWith({ translate });
        expect(resolveLabel({ code: 'message.required', bind: ['item.name'] })).toBe('Name is required');
        expect(resolveLabel({ code: 'message.required', bind: [3] })).toBe('3 is required');
        expect(resolveLabel({ code: 'Not a key', bind: ['item.name'] })).toBe('Not a key');
      });

      it('calls a function and returns its result as it is', () => {
        const { resolveLabel } = resolverWith({ translate });
        expect(resolveLabel(() => 'item.name')).toBe('item.name');
      });

      it('returns the text as it is without a translation', () => {
        const { resolveLabel } = resolverWith(undefined);
        expect(resolveLabel('item.name')).toBe('item.name');
        expect(resolveLabel({ code: 'message.required', bind: ['item.name'] })).toBe('message.required');
      });
    });

    describe('resolveLibraryText', () => {
      it('prefers the override, then the translation, then the English default', () => {
        const { resolveLibraryText } = resolverWith({ translate });
        expect(resolveLibraryText('OK!', 'dwui.multi-select-box.ok')).toBe('OK!');
        expect(resolveLibraryText('item.name', 'dwui.multi-select-box.ok')).toBe('Name');
        expect(resolveLibraryText(() => 'Apply', 'dwui.multi-select-box.ok')).toBe('Apply');
        expect(resolveLibraryText(undefined, 'dwui.multi-select-box.ok')).toBe('決定');
        expect(resolveLibraryText(undefined, 'dwui.multi-select-box.close')).toBe('CLOSE');
        expect(resolverWith(undefined).resolveLibraryText(undefined, 'dwui.multi-select-box.close')).toBe('CLOSE');
      });
    });

    describe('resolveLocaleText', () => {
      it('prefers the override, then the translation, and returns undefined without them', () => {
        const { resolveLocaleText } = resolverWith({ translate });
        expect(resolveLocaleText('h', 'dwui.input-date.hour')).toBe('h');
        expect(resolveLocaleText(undefined, 'dwui.input-date.hour')).toBe('H');
        expect(resolveLocaleText(undefined, 'dwui.input-date.minute')).toBeUndefined();
      });
    });

    describe('resolveLocale', () => {
      it('uses the locale of the options', () => {
        expect(resolverWith({ locale: 'fr' }).resolveLocale()).toBe('fr');
        expect(resolverWith({ locale: () => 'de' }).resolveLocale()).toBe('de');
      });

      it('uses the language of the browser without the options', () => {
        expect(resolverWith(undefined).resolveLocale()).toBe(navigator.language);
      });
    });
  });
});
