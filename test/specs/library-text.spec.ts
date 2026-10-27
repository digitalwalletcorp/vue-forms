import { describe, it, expect } from 'vitest';
import { resolveLibraryText, translateMessage } from '@/internal/library-text';
import type { VueFormsTranslate } from '@/helpers/vue-forms-options';

const translate: VueFormsTranslate = (key, params = []) => {
  const messages: Record<string, string> = {
    'message.required': '{0} is required',
    'item.name': 'Name',
    'dwui.multi-select-box.ok': '決定'
  };
  const message = messages[key];
  return message == null ? key : message.replace('{0}', String(params[0] ?? ''));
};

describe('library-text', () => {
  describe('translateMessage', () => {
    it('translates a key with the parameters', () => {
      expect(translateMessage(translate, 'message.required', ['Name'])).toBe('Name is required');
    });

    it('returns the key when translate does not know it', () => {
      expect(translateMessage(translate, 'unknown.key', ['Name'])).toBe('unknown.key');
    });

    it('returns the key without translate', () => {
      expect(translateMessage(undefined, 'message.required', ['Name'])).toBe('message.required');
    });
  });

  describe('resolveLibraryText', () => {
    it('prefers the override, then the translation, then the English default', () => {
      expect(resolveLibraryText({ translate }, 'OK!', 'dwui.multi-select-box.ok')).toBe('OK!');
      expect(resolveLibraryText({ translate }, () => 'Apply', 'dwui.multi-select-box.ok')).toBe('Apply');
      expect(resolveLibraryText({ translate }, undefined, 'dwui.multi-select-box.ok')).toBe('決定');
      expect(resolveLibraryText({ translate }, undefined, 'dwui.multi-select-box.close')).toBe('Close');
      expect(resolveLibraryText({}, undefined, 'dwui.multi-select-box.close')).toBe('Close');
    });
  });
});
