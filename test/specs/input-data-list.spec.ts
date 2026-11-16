import { describe, it, expect } from 'vitest';
import { nextTick, reactive } from 'vue';
import { mount } from '@vue/test-utils';
import InputDataList from '@/input-data-list.vue';
import { errorObserverKey } from '@/helpers/error-observer';
import type { ValidationError } from '@/helpers/validation';
import { createTestOptions } from '#/helpers/options';

type InputDataListProps = InstanceType<typeof InputDataList>['$props'];

const mountInputDataList = (props: InputDataListProps = {}, options: { attrs?: Record<string, unknown>, errorObserver?: ValidationError } = {}) => {
  return mount(InputDataList, {
    props,
    attrs: options.attrs,
    global: {
      plugins: [createTestOptions()],
      provide: options.errorObserver ? { [errorObserverKey as symbol]: options.errorObserver } : {}
    }
  });
};

const textBox = (wrapper: ReturnType<typeof mountInputDataList>): HTMLInputElement => wrapper.find('input').element;

describe('InputDataList', () => {
  describe('root element', () => {
    it('renders a div root containing a text input and a datalist of the items', () => {
      const wrapper = mountInputDataList({
        modelValue: 'Apple',
        items: ['Apple', 'Banana']
      });
      expect(wrapper.element.tagName).toBe('DIV');
      expect(wrapper.classes()).toEqual(['dwui-input-data-list']);
      expect(wrapper.find(':scope > input').attributes('type')).toBe('text');
      expect(textBox(wrapper).value).toBe('Apple');
      const datalist = wrapper.find(':scope > datalist');
      expect(datalist.attributes('id')).toBeTruthy();
      expect(wrapper.find('input').attributes('list')).toBe(datalist.attributes('id'));
      expect(datalist.findAll('option').map(option => option.attributes('value'))).toEqual(['Apple', 'Banana']);
    });

    it('uses the text of the items given as LabelCode or a function as the suggestions', () => {
      const wrapper = mountInputDataList({
        items: ['Apple', { code: 'Banana' }, () => 'Cherry']
      });
      expect(wrapper.findAll('option').map(option => option.attributes('value'))).toEqual(['Apple', 'Banana', 'Cherry']);
    });

    it('renders an empty datalist without items', () => {
      const wrapper = mountInputDataList();
      expect(wrapper.find('datalist').exists()).toBe(true);
      expect(wrapper.findAll('option')).toHaveLength(0);
    });

    it('passes attributes through to the root', () => {
      const wrapper = mountInputDataList({}, {
        attrs: {
          class: 'ml4',
          style: 'margin: 1px;'
        }
      });
      expect(wrapper.classes()).toEqual(['dwui-input-data-list', 'ml4']);
      expect(wrapper.attributes('style')).toBe('margin: 1px;');
    });

    it('puts attributes other than class and style on the input', () => {
      const wrapper = mountInputDataList({}, {
        attrs: {
          id: 'fruit',
          name: 'fruit',
          placeholder: 'Pick a fruit',
          maxlength: 10,
          autocomplete: 'off',
          readonly: true,
          disabled: true
        }
      });
      expect(wrapper.attributes('id')).toBeUndefined();
      const input = wrapper.find('input');
      expect(input.attributes('id')).toBe('fruit');
      expect(input.attributes('name')).toBe('fruit');
      expect(input.attributes('placeholder')).toBe('Pick a fruit');
      expect(input.attributes('maxlength')).toBe('10');
      expect(input.attributes('autocomplete')).toBe('off');
      expect(input.attributes('readonly')).toBeDefined();
      expect(input.attributes('disabled')).toBeDefined();
    });

    it('puts inputClass/inputStyle on the input', () => {
      const wrapper = mountInputDataList({
        inputClass: 'wide',
        inputStyle: { width: '200px' }
      });
      expect(wrapper.find('input').classes()).toEqual(['wide']);
      expect(wrapper.find('input').attributes('style')).toBe('width: 200px;');
    });

    it('does not render vid as a DOM attribute', () => {
      const wrapper = mountInputDataList({ vid: 'fruit' });
      expect(wrapper.find('[vid]').exists()).toBe(false);
    });
  });

  describe('events', () => {
    it('emits the text on input and on change', async () => {
      const wrapper = mountInputDataList();
      await wrapper.find('input').setValue('Cherry');
      expect(wrapper.emitted('update:modelValue')).toEqual([['Cherry']]);
      expect(wrapper.emitted('emit:change')).toEqual([['Cherry']]);
    });

    it('emits the text on blur', async () => {
      const wrapper = mountInputDataList({ modelValue: 'Apple' });
      await wrapper.find('input').trigger('blur');
      expect(wrapper.emitted('emit:blur')).toEqual([['Apple']]);
    });

    it('emits the text on Enter outside of IME composition', async () => {
      const wrapper = mountInputDataList({ modelValue: 'Apple' });
      await wrapper.find('input').trigger('keydown', {
        key: 'Enter',
        isComposing: true
      });
      expect(wrapper.emitted('emit:enter')).toBeUndefined();

      await wrapper.find('input').trigger('keydown', { key: 'Enter' });
      expect(wrapper.emitted('emit:enter')).toEqual([['Apple']]);
    });

    it('follows changes of modelValue', async () => {
      const wrapper = mountInputDataList({ modelValue: 'Apple' });
      await wrapper.setProps({ modelValue: 'Banana' });
      expect(textBox(wrapper).value).toBe('Banana');
    });
  });

  describe('error state', () => {
    it('adds the error class to the root while the error observer has an error for the vid', async () => {
      const errorObserver = reactive<ValidationError>({});
      const wrapper = mountInputDataList({ vid: 'fruit' }, { errorObserver });
      expect(wrapper.classes()).not.toContain('dwui-error');

      errorObserver.fruit = [{ code: 'code.W001' }];
      await nextTick();
      expect(wrapper.classes()).toContain('dwui-error');
    });
  });

  describe('expose', () => {
    it('getInstance returns the text input', () => {
      const wrapper = mountInputDataList();
      expect(wrapper.vm.getInstance()).toBe(textBox(wrapper));
    });

    it('getCurrentValue returns the text of the input', () => {
      const wrapper = mountInputDataList({ modelValue: 'Apple' });
      expect(wrapper.vm.getCurrentValue()).toBe('Apple');
    });

    it('fireBlur and fireChange emit the text of the input', () => {
      const wrapper = mountInputDataList({ modelValue: 'Apple' });
      wrapper.vm.fireBlur();
      wrapper.vm.fireChange();
      expect(wrapper.emitted('emit:blur')).toEqual([['Apple']]);
      expect(wrapper.emitted('emit:change')).toEqual([['Apple']]);
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });
  });
});
