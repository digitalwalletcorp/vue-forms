import { describe, it, expect } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { errorObserverKey, hasInputError, useErrorMessages, useErrorObserver, useInputError, VueFormsError } from '@/helpers/error-observer';
import { doValidate } from '@/helpers/validation';
import type { ValidationError } from '@/helpers/validation';
import { createTestOptions } from '#/helpers/options';

/** provideしたエラーオブザーバに対する useInputError の message を描画して得る */
const renderTooltip = (errorObserver: ValidationError, key: string, index?: number, withTranslate = true): string => {
  const Probe = defineComponent({
    setup: () => {
      const { message } = useInputError(key, index);
      return () => h('span', message.value);
    }
  });
  return mount(Probe, { global: { plugins: withTranslate ? [createTestOptions()] : [], provide: { [errorObserverKey as symbol]: errorObserver } } }).text();
};

describe('error-observer', () => {
  describe('hasInputError', () => {
    it('finds the error by the key or the indexed key', () => {
      const errors: ValidationError = {
        'name': [{ code: 'code.W001' }],
        'rows[1]': [{ code: 'code.W002' }]
      };
      expect(hasInputError(errors, 'name')).toBe(true);
      expect(hasInputError(errors, 'rows', 1)).toBe(true);
      expect(hasInputError(errors, 'rows', 0)).toBe(false);
    });

    it('returns false without an error observer or a key', () => {
      expect(hasInputError(undefined, 'name')).toBe(false);
      expect(hasInputError({ name: [{ code: 'code.W001' }] }, undefined)).toBe(false);
    });
  });

  describe('useInputError message', () => {
    it('translates the message and its bind parameters', () => {
      expect(renderTooltip({ name: [{ code: 'code.W001', bind: ['item.name'] }] }, 'name')).toBe('Name is required');
    });

    it('replaces $index with the 1-based index', () => {
      expect(renderTooltip({ 'rows[2]': [{ code: 'code.W002', bind: ['$index'] }] }, 'rows', 2)).toBe('Row 3 is invalid');
    });

    it('picks the bind parameter of the index from an array', () => {
      const errors: ValidationError = { 'rows[1]': [{ code: 'code.W001', bind: [['item.first', 'item.second']] }] };
      expect(renderTooltip(errors, 'rows', 1)).toBe('Second is required');
    });

    it('shows a number as it is, without translating it', () => {
      expect(renderTooltip({ rows: [{ code: 'code.W002', bind: [32] }] }, 'rows')).toBe('Row 32 is invalid');
    });

    it('picks a number of the index from an array, and mixes numbers and keys', () => {
      const errors: ValidationError = { 'rows[1]': [{ code: 'code.W002', bind: [['item.first', 7]] }] };
      expect(renderTooltip(errors, 'rows', 1)).toBe('Row 7 is invalid');
      expect(renderTooltip({ 'rows[0]': [{ code: 'code.W001', bind: [['item.first', 7]] }] }, 'rows', 0)).toBe('First is required');
    });

    it('joins multiple messages with a comma', () => {
      const errors: ValidationError = {
        name: [
          { code: 'code.W001', bind: ['item.name'] },
          { code: 'code.W001', bind: ['item.first'] }
        ]
      };
      expect(renderTooltip(errors, 'name')).toBe('Name is required, First is required');
    });

    it('shows message as it is, and calls it when it is a function', () => {
      expect(renderTooltip({ name: [{ message: 'Name must be set' }] }, 'name')).toBe('Name must be set');
      expect(renderTooltip({ name: [{ message: () => 'Name is required!' }] }, 'name')).toBe('Name is required!');
    });

    it('translates message when it is a translation key, or a code with bind', () => {
      expect(renderTooltip({ name: [{ message: 'item.name' }] }, 'name')).toBe('Name');
      expect(renderTooltip({ name: [{ message: { code: 'code.W001', bind: ['item.name'] } }] }, 'name')).toBe('Name is required');
    });

    it('shows the code as it is when translate is not provided', () => {
      expect(renderTooltip({ name: [{ code: 'code.W001', bind: ['item.name'] }] }, 'name', undefined, false)).toBe('code.W001');
    });

    it('returns an empty string when there is no error', () => {
      expect(renderTooltip({}, 'name')).toBe('');
    });
  });

  describe('useErrorMessages', () => {
    /** setupでuseErrorMessages()を呼んだformatErrorsを返す */
    const mountFormatErrors = (withTranslate: boolean = true) => {
      let formatErrors: ReturnType<typeof useErrorMessages>['formatErrors'] | undefined;
      mount(defineComponent({
        setup() {
          ({ formatErrors } = useErrorMessages());
          return () => h('div');
        }
      }), { global: { plugins: withTranslate ? [createTestOptions()] : [] } });
      return formatErrors!;
    };

    it('returns a line of the key and the translated message for each error', () => {
      const errors: ValidationError = {
        name: [
          { code: 'code.W001', bind: ['item.name'] },
          { message: 'Name must be set' }
        ],
        age: [{ code: 'code.W001', bind: ['item.first'] }]
      };
      expect(mountFormatErrors()(errors)).toEqual(['name: Name is required', 'name: Name must be set', 'age: First is required']);
    });

    it('resolves $index and the array of bind by the index of the key', () => {
      const errors: ValidationError = {
        'rows[2]': [{ code: 'code.W002', bind: ['$index'] }],
        'rows[1]': [{ code: 'code.W001', bind: [['item.first', 'item.second']] }]
      };
      expect(mountFormatErrors()(errors)).toEqual(['rows[2]: Row 3 is invalid', 'rows[1]: Second is required']);
    });

    it('returns only the errors of the given keys', () => {
      const errors: ValidationError = {
        name: [{ code: 'code.W001', bind: ['item.name'] }],
        'rows[0]': [{ code: 'code.W002', bind: ['$index'] }],
        other: [{ message: 'Other' }]
      };
      expect(mountFormatErrors()(errors, 'rows')).toEqual(['rows[0]: Row 1 is invalid']);
      expect(mountFormatErrors()(errors, [/^na/, 'other'])).toEqual(['name: Name is required', 'other: Other']);
    });

    it('returns an empty array when there is no error or no observer', () => {
      expect(mountFormatErrors()({})).toEqual([]);
      expect(mountFormatErrors()(undefined)).toEqual([]);
    });

    it('shows the code as it is when translate is not provided', () => {
      expect(mountFormatErrors(false)({ name: [{ code: 'code.W001', bind: ['item.name'] }] })).toEqual(['name: code.W001']);
    });

    it('throws when called outside setup', () => {
      expect(() => useErrorMessages()).toThrow(VueFormsError);
    });
  });

  describe('useErrorObserver / useInputError', () => {
    /** 親がuseErrorObserver()でprovideし、子がuseInputError()で受け取る */
    const Child = defineComponent({
      props: {
        vid: String,
        index: Number
      },
      setup: (props) => {
        const { hasError, message } = useInputError(() => props.vid, () => props.index);
        return () => h('span', { class: { error: hasError.value } }, message.value);
      }
    });

    it('shows the errors stored by doValidate through the provided observer', async () => {
      let errorObserver: ValidationError | undefined;
      const Parent = defineComponent({
        setup: () => {
          errorObserver = useErrorObserver();
          return () => h(Child, { vid: 'name' });
        }
      });
      const wrapper = mount(Parent, { global: { plugins: [createTestOptions()] } });
      expect(wrapper.find('span').classes()).not.toContain('error');
      expect(wrapper.text()).toBe('');

      doValidate(errorObserver, { name: [{ rule: true, code: 'code.W001', bind: ['item.name'] }] });
      await nextTick();
      expect(wrapper.find('span').classes()).toContain('error');
      expect(wrapper.text()).toBe('Name is required');

      doValidate(errorObserver, { name: [{ rule: false, code: 'code.W001', bind: ['item.name'] }] });
      await nextTick();
      expect(wrapper.find('span').classes()).not.toContain('error');
    });

    it('follows the key and the index when they change', async () => {
      const errorObserver: ValidationError = { 'rows[1]': [{ code: 'code.W002', bind: ['$index'] }] };
      const index = ref(0);
      const Parent = defineComponent({
        setup: () => () => h(Child, { vid: 'rows', index: index.value })
      });
      const wrapper = mount(Parent, {
        global: {
          plugins: [createTestOptions()],
          provide: { [errorObserverKey as symbol]: errorObserver }
        }
      });
      expect(wrapper.text()).toBe('');
      index.value = 1;
      await nextTick();
      expect(wrapper.text()).toBe('Row 2 is invalid');
    });

    it('reports no error when nothing is provided', () => {
      const wrapper = mount(Child, {
        props: { vid: 'name' },
        global: { plugins: [createTestOptions()] }
      });
      expect(wrapper.find('span').classes()).not.toContain('error');
      expect(wrapper.text()).toBe('');
    });
  });
});
