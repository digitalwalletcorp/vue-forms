import { describe, it, expect } from 'vitest';
import { nextTick, reactive } from 'vue';
import { mount } from '@vue/test-utils';
import InputRange from '@/input-range.vue';
import { errorObserverKey } from '@/helpers/error-observer';
import type { ValidationError } from '@/helpers/validation';
import { createTestOptions } from '#/helpers/options';

type InputRangeProps = InstanceType<typeof InputRange>['$props'];

const mountInputRange = (props: InputRangeProps = {}, options: { attrs?: Record<string, unknown>, errorObserver?: ValidationError } = {}) => {
  return mount(InputRange, {
    props,
    attrs: options.attrs,
    global: {
      plugins: [createTestOptions()],
      provide: options.errorObserver ? { [errorObserverKey as symbol]: options.errorObserver } : {}
    }
  });
};

const slider = (wrapper: ReturnType<typeof mountInputRange>): HTMLInputElement => wrapper.find('input').element;

describe('InputRange', () => {
  describe('root element', () => {
    it('renders a div root containing a range input and the current value', () => {
      const wrapper = mountInputRange({ modelValue: 30 });
      expect(wrapper.element.tagName).toBe('DIV');
      expect(wrapper.classes()).toEqual(['dwui-input-range']);
      expect(wrapper.find(':scope > input').attributes('type')).toBe('range');
      expect(wrapper.find(':scope > output').text()).toBe('30');
    });

    it('passes attributes through to the root', () => {
      const wrapper = mountInputRange({}, {
        attrs: {
          class: 'ml4',
          style: 'margin: 1px;'
        }
      });
      expect(wrapper.classes()).toEqual(['dwui-input-range', 'ml4']);
      expect(wrapper.attributes('style')).toBe('margin: 1px;');
    });

    it('puts attributes other than class and style on the input', () => {
      const wrapper = mountInputRange({}, {
        attrs: {
          id: 'volume',
          name: 'volume',
          min: 0,
          max: 100,
          step: 5,
          disabled: true
        }
      });
      expect(wrapper.attributes('id')).toBeUndefined();
      const input = wrapper.find('input');
      expect(input.attributes('id')).toBe('volume');
      expect(input.attributes('name')).toBe('volume');
      expect(input.attributes('min')).toBe('0');
      expect(input.attributes('max')).toBe('100');
      expect(input.attributes('step')).toBe('5');
      expect(input.attributes('disabled')).toBeDefined();
    });

    it('puts inputClass/inputStyle on the input', () => {
      const wrapper = mountInputRange({
        inputClass: 'wide',
        inputStyle: { width: '200px' }
      });
      expect(wrapper.find('input').classes()).toEqual(['wide']);
      expect(wrapper.find('input').attributes('style')).toBe('width: 200px;');
    });

    it('does not render vid as a DOM attribute', () => {
      const wrapper = mountInputRange({ vid: 'volume' });
      expect(wrapper.find('[vid]').exists()).toBe(false);
    });

    it('hides the current value when visibleValue is false', () => {
      const wrapper = mountInputRange({
        modelValue: 30,
        visibleValue: false
      });
      expect(wrapper.find('output').exists()).toBe(false);
    });
  });

  describe('tickmarks', () => {
    it('renders no datalist and no list attribute without tickmarks', () => {
      const wrapper = mountInputRange();
      expect(wrapper.find('datalist').exists()).toBe(false);
      expect(wrapper.find('input').attributes('list')).toBeUndefined();
    });

    it('renders a datalist linked by the list attribute, with labels resolved from functions', () => {
      const wrapper = mountInputRange({
        tickmarks: [
          {
            value: 0,
            label: '0%'
          },
          {
            value: 50,
            label: ''
          },
          {
            value: 100,
            label: () => 'MAX'
          }
        ]
      });
      const datalist = wrapper.find('datalist');
      expect(datalist.exists()).toBe(true);
      expect(datalist.attributes('id')).toBeTruthy();
      expect(wrapper.find('input').attributes('list')).toBe(datalist.attributes('id'));
      const options = datalist.findAll('option');
      expect(options.map(option => option.attributes('value'))).toEqual(['0', '50', '100']);
      expect(options.map(option => option.attributes('label'))).toEqual(['0%', '', 'MAX']);
    });
  });

  describe('input and change', () => {
    it('emits the number on input and on change', async () => {
      const wrapper = mountInputRange({}, { attrs: { min: 0, max: 100 } });
      await wrapper.find('input').setValue('40');
      expect(wrapper.emitted('update:modelValue')).toEqual([[40]]);
      expect(wrapper.emitted('emit:change')).toEqual([[40]]);
    });

    it('follows changes of modelValue', async () => {
      const wrapper = mountInputRange({ modelValue: 10 }, { attrs: { min: 0, max: 100 } });
      expect(slider(wrapper).value).toBe('10');
      await wrapper.setProps({ modelValue: 70 });
      expect(slider(wrapper).value).toBe('70');
      expect(wrapper.find('output').text()).toBe('70');
    });
  });

  describe('error state', () => {
    it('adds the error class to the root while the error observer has an error for the vid', async () => {
      const errorObserver = reactive<ValidationError>({});
      const wrapper = mountInputRange({ vid: 'volume' }, { errorObserver });
      expect(wrapper.classes()).not.toContain('dwui-error');

      errorObserver.volume = [{ code: 'code.W001' }];
      await nextTick();
      expect(wrapper.classes()).toContain('dwui-error');
    });
  });

  describe('expose', () => {
    it('getInstance returns the range input', () => {
      const wrapper = mountInputRange();
      expect(wrapper.vm.getInstance()).toBe(slider(wrapper));
    });

    it('getCurrentValue returns the number shown on the input', () => {
      const wrapper = mountInputRange({ modelValue: 25 }, { attrs: { min: 0, max: 100 } });
      expect(wrapper.vm.getCurrentValue()).toBe(25);
    });

    it('fireChange emits the number shown on the input', () => {
      const wrapper = mountInputRange({ modelValue: 25 }, { attrs: { min: 0, max: 100 } });
      wrapper.vm.fireChange();
      expect(wrapper.emitted('emit:change')).toEqual([[25]]);
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });
  });
});
