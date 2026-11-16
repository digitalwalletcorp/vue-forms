import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { defineComponent, h, nextTick } from 'vue';
import type { Plugin } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { createI18n } from 'vue-i18n';
import InputDataList from '@/input-data-list.vue';
import InputDate from '@/input-date.vue';
import InputRadio from '@/input-radio.vue';
import InputRange from '@/input-range.vue';
import MultiSelectBox from '@/multi-select-box.vue';
import SelectBox from '@/select-box.vue';
import SwitchButton from '@/switch-button.vue';
import { errorObserverKey, useErrorMessages, useInputError } from '@/helpers/error-observer';
import { vueFormsOptionsKey } from '@/helpers/vue-forms-options';
import type { ValidationError } from '@/helpers/validation';
import { installPopoverApi } from '#/helpers/popover';

const createTestI18n = (messages: Record<string, Record<string, unknown>> = {}) => createI18n({
  legacy: false,
  locale: 'ja',
  fallbackLocale: 'en',
  missingWarn: false,
  fallbackWarn: false,
  messages: {
    ja: {
      item: {
        apple: 'りんご',
        banana: 'バナナ',
        fruit: '果物',
        name: '氏名',
        on: '有効',
        off: '無効'
      },
      code: {
        W001: '{0} は必須です',
        W002: '{0} 行目が不正です'
      },
      dwui: { 'multi-select-box': { ok: '決定' } },
      ...messages.ja
    },
    en: {
      item: {
        apple: 'Apple',
        banana: 'Banana',
        fruit: 'Fruit',
        name: 'Name',
        on: 'On',
        off: 'Off'
      },
      code: {
        W001: '{0} is required',
        W002: 'Row {0} is invalid'
      },
      ...messages.en
    }
  }
});

const mounted: ReturnType<typeof mount>[] = [];

describe('translation with vue-i18n of the application', () => {
  beforeEach(() => {
    installPopoverApi();
  });

  afterEach(() => {
    mounted.splice(0).forEach(wrapper => wrapper.unmount());
  });

  describe('labels', () => {
    it('translates the labels and the group names of SelectBox, and follows the locale', async () => {
      const i18n = createTestI18n();
      const wrapper = mount(SelectBox, {
        props: {
          modelValue: '',
          noBlank: true,
          items: [
            {
              optGroup: 'item.fruit',
              children: [{ value: 'apple', label: 'item.apple' }, { value: 'banana', label: { code: 'item.banana' } }]
            },
            { value: 'other', label: 'Other' }
          ]
        },
        global: { plugins: [i18n] }
      });
      expect(wrapper.findAll('option').map(option => option.text())).toEqual(['りんご', 'バナナ', 'Other']);
      expect(wrapper.find('optgroup').attributes('label')).toBe('果物');
      i18n.global.locale.value = 'en';
      await nextTick();
      expect(wrapper.findAll('option').map(option => option.text())).toEqual(['Apple', 'Banana', 'Other']);
      expect(wrapper.find('optgroup').attributes('label')).toBe('Fruit');
    });

    it('translates the group names given as LabelCode or a function', () => {
      const wrapper = mount(SelectBox, {
        props: {
          modelValue: '',
          noBlank: true,
          items: [
            {
              optGroup: { code: 'item.fruit' },
              children: [{ value: 'apple', label: 'item.apple' }]
            },
            {
              optGroup: () => 'item.fruit',
              children: [{ value: 'banana', label: 'item.banana' }]
            }
          ]
        },
        global: { plugins: [createTestI18n()] }
      });
      expect(wrapper.findAll('optgroup').map(group => group.attributes('label'))).toEqual(['果物', 'item.fruit']);
    });

    it('translates the items of InputDataList into the suggestions, and follows the locale', async () => {
      const i18n = createTestI18n();
      const wrapper = mount(InputDataList, {
        props: {
          items: ['item.apple', { code: 'item.banana' }, 'Cherry']
        },
        global: { plugins: [i18n] }
      });
      const suggestions = () => wrapper.findAll('option').map(option => option.attributes('value'));
      expect(suggestions()).toEqual(['りんご', 'バナナ', 'Cherry']);
      i18n.global.locale.value = 'en';
      await nextTick();
      expect(suggestions()).toEqual(['Apple', 'Banana', 'Cherry']);
    });

    it('translates the labels of the selected items of MultiSelectBox', () => {
      const wrapper = mount(MultiSelectBox, {
        props: {
          modelValue: ['apple', 'banana'],
          items: [{ value: 'apple', label: 'item.apple' }, { value: 'banana', label: 'item.banana' }]
        },
        global: { plugins: [createTestI18n()] }
      });
      mounted.push(wrapper);
      expect(wrapper.find('textarea').element.value).toBe('りんご, バナナ');
    });

    it('translates the labels of InputRadio, SwitchButton and InputRange', () => {
      const global = { plugins: [createTestI18n()] };
      const radio = mount(InputRadio, {
        props: {
          modelValue: '',
          item: { value: 'apple', label: 'item.apple' }
        },
        global
      });
      expect(radio.text()).toBe('りんご');
      const switchButton = mount(SwitchButton, {
        props: {
          modelValue: true,
          labelOn: 'item.on',
          labelOff: 'item.off'
        },
        global
      });
      expect(switchButton.find('.dwui-switch-button-label-on').text()).toBe('有効');
      expect(switchButton.find('.dwui-switch-button-label-off').text()).toBe('無効');
      const range = mount(InputRange, {
        props: {
          modelValue: 0,
          tickmarks: [{ value: 0, label: 'item.off' }, { value: 100, label: 'Max' }]
        },
        global
      });
      expect(range.findAll('datalist option').map(option => option.attributes('label'))).toEqual(['無効', 'Max']);
    });
  });

  describe('validation messages', () => {
    const errors: ValidationError = {
      'name': [{ code: 'code.W001', bind: ['item.name'] }],
      'rows[1]': [{ code: 'code.W002', bind: ['$index'] }],
      'memo': [{ message: 'item.fruit' }, { message: 'Plain text' }]
    };

    it('translates the tooltip of useInputError without the translate option', () => {
      const tooltip = (key: string, index?: number): string => mount(defineComponent({
        setup: () => {
          const { message } = useInputError(key, index);
          return () => h('span', message.value);
        }
      }), {
        global: {
          plugins: [createTestI18n()],
          provide: { [errorObserverKey as symbol]: errors }
        }
      }).text();
      expect(tooltip('name')).toBe('氏名 は必須です');
      expect(tooltip('rows', 1)).toBe('2 行目が不正です');
      expect(tooltip('memo')).toBe('果物, Plain text');
    });

    it('translates the lines of formatErrors called outside of rendering', () => {
      let formatErrors: ReturnType<typeof useErrorMessages>['formatErrors'] | undefined;
      mount(defineComponent({
        setup: () => {
          ({ formatErrors } = useErrorMessages());
          return () => h('span');
        }
      }), { global: { plugins: [createTestI18n()] } });
      expect(formatErrors?.(errors)).toEqual(['name: 氏名 は必須です', 'rows[1]: 2 行目が不正です', 'memo: 果物', 'memo: Plain text']);
    });

    it('uses the translate option instead of vue-i18n when it is given', () => {
      const wrapper = mount(defineComponent({
        setup: () => {
          const { message } = useInputError('name');
          return () => h('span', message.value);
        }
      }), {
        global: {
          plugins: [createTestI18n()],
          provide: {
            [errorObserverKey as symbol]: errors,
            [vueFormsOptionsKey as symbol]: { translate: (key: string, params: (string | number)[] = []) => key === 'code.W001' ? `${params[0]}: required` : key }
          }
        }
      });
      expect(wrapper.text()).toBe('item.name: required');
    });
  });

  describe('InputDate', () => {
    const openPicker = async (props: Omit<InstanceType<typeof InputDate>['$props'], 'calendar'>, i18n: ReturnType<typeof createTestI18n>, plugins: Plugin[] = []): Promise<HTMLElement> => {
      const wrapper = mount(InputDate, {
        props: {
          calendar: true,
          ...props
        },
        attachTo: document.body,
        global: { plugins: [i18n, ...plugins] }
      });
      mounted.push(wrapper);
      await wrapper.find('.dwui-input-date-button').trigger('click');
      await flushPromises();
      return document.body.querySelector('.dwui-date-picker')!;
    };
    const title = (picker: HTMLElement): string => picker.querySelector('.dwui-date-picker-title > span')!.textContent!.trim();
    const timeLabels = (picker: HTMLElement): string[] => Array.from(picker.querySelectorAll('.dwui-date-picker-time > span')).map(span => span.textContent!.trim());

    it('shows the title and the time units in the locale of vue-i18n by default', async () => {
      const i18n = createTestI18n();
      const picker = await openPicker({ formatType: 'datetime', modelValue: '20261105093000' }, i18n);
      expect(title(picker)).toBe(new Intl.DateTimeFormat('ja', { year: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 10, 1))));
      const names = new Intl.DisplayNames('ja', { type: 'dateTimeField' });
      expect(timeLabels(picker)).toEqual([names.of('hour'), names.of('minute'), names.of('second')]);
    });

    it('reads the locale when the application replaces $i18n with the Composer of vue-i18n', async () => {
      const i18n = createTestI18n();
      const replaceI18n: Plugin = {
        install(app) {
          Object.defineProperty(app.config.globalProperties, '$i18n', { get: () => i18n.global });
        }
      };
      const picker = await openPicker({ formatType: 'datetime', modelValue: '20261105093000' }, i18n, [replaceI18n]);
      const names = new Intl.DisplayNames('ja', { type: 'dateTimeField' });
      expect(timeLabels(picker)).toEqual([names.of('hour'), names.of('minute'), names.of('second')]);
      i18n.global.locale.value = 'en';
      await nextTick();
      const englishNames = new Intl.DisplayNames('en', { type: 'dateTimeField' });
      expect(timeLabels(picker)).toEqual([englishNames.of('hour'), englishNames.of('minute'), englishNames.of('second')]);
    });

    it('uses the translation of the application for the format of the title and the time units', async () => {
      const i18n = createTestI18n({
        ja: {
          dwui: {
            'input-date': {
              'year-month-format': 'yyyy年MM月',
              hour: '時',
              minute: '分'
            }
          }
        },
        en: {
          dwui: {
            'input-date': {
              'year-month-format': 'yyyy/MM',
              hour: 'H',
              minute: 'M',
              second: 'S'
            }
          }
        }
      });
      const picker = await openPicker({ formatType: 'datetime', modelValue: '20261105093000' }, i18n);
      expect(title(picker)).toBe('2026年11月');
      expect(timeLabels(picker)).toEqual(['時', '分', 'S']);
      i18n.global.locale.value = 'en';
      await nextTick();
      expect(title(picker)).toBe('2026/11');
      expect(timeLabels(picker)).toEqual(['H', 'M', 'S']);
    });

    it('prefers the labels prop', async () => {
      const picker = await openPicker({
        formatType: 'dateHourMinute',
        modelValue: '202611050930',
        labels: {
          yearMonthFormat: 'MM-yyyy',
          hour: 'h'
        }
      }, createTestI18n({ en: { dwui: { 'input-date': { hour: 'H', minute: 'M' } } } }));
      expect(title(picker)).toBe('11-2026');
      expect(timeLabels(picker)).toEqual(['h', 'M']);
    });
  });
});
