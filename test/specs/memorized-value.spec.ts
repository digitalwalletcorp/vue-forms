import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { defineComponent, h, nextTick, onMounted, reactive, ref } from 'vue';
import type { Component, ComponentCustomProperties, VNode } from 'vue';
import { mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { createTestOptions } from '#/helpers/options';
import InputCheckBox from '@/input-check-box.vue';
import InputNumber from '@/input-number.vue';
import InputText from '@/input-text.vue';
import { clearMemorizedValues } from '@/internal/memorized-value';
import type { MemorizedValueOptions } from '@/internal/memorized-value';
import MultiInputCheckBox from '@/multi-input-check-box.vue';
import MultiSelectBox from '@/multi-select-box.vue';
import SelectBox from '@/select-box.vue';
import SwitchButton from '@/switch-button.vue';

const STORAGE_KEY = 'dwui-memorized-form-value';

const items = [
  {
    value: 'open',
    label: 'Open'
  },
  {
    value: 'closed',
    label: 'Closed'
  }
];

/** 画面の状態のプロパティをv-modelで部品に束縛し、同じ名前をmemory-keyにする */
const bind = (component: Component, state: Record<string, unknown>, key: string, props: Record<string, unknown> = {}): VNode => h(component, {
  modelValue: state[key],
  'onUpdate:modelValue': (value: unknown) => {
    state[key] = value;
  },
  memoryKey: key,
  ...props
});

/** 部品を置いた画面を作る */
const createPage = (name: string, render: () => VNode | VNode[]): Component => defineComponent({
  name,
  setup: () => () => h('div', render())
});

/** 親コンポーネントの中に置いたコンポーネントを作る */
const createParent = (name: string, child: Component): Component => defineComponent({
  name,
  setup: () => () => h(child)
});

const mounted: VueWrapper[] = [];

/** $routeが登録されたアプリとして表示する。appOptionsを渡すとvueFormsOptionsKeyのmemorizedValueとしてprovideする */
const mountWithRoute = (component: Component, routePath?: string, appOptions?: MemorizedValueOptions): VueWrapper => {
  const globalProperties: Record<string, unknown> = routePath == null
    ? {}
    : { $route: { matched: [{ path: '/' }, { path: routePath }] } };
  // テストでは$routeだけを登録する。vue-i18nなどが型に加えたプロパティは使わないため、型を合わせて渡す
  const wrapper = mount(component, {
    global: {
      config: { globalProperties: globalProperties as unknown as ComponentCustomProperties },
      plugins: [createTestOptions(appOptions ? { memorizedValue: appOptions } : {})]
    }
  });
  mounted.push(wrapper);
  return wrapper;
};

const storedValues = (namespace?: string): Record<string, unknown> => {
  const storageKey = namespace == null ? STORAGE_KEY : `${STORAGE_KEY}:${namespace}`;
  return JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Record<string, unknown>;
};

/** 記憶した唯一の値を、別の値に書き換える。部品の型検査を試すために使う */
const overwriteStoredValue = (value: unknown): void => {
  const values = storedValues();
  const keys = Object.keys(values);
  expect(keys).toHaveLength(1);
  values[keys[0]] = value;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
};

describe('memorized value', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    // 同じ記憶を担当する部品が次のテストに残らないよう、すべて外す
    for (const wrapper of mounted.splice(0)) {
      wrapper.unmount();
    }
  });

  describe('memorizing and restoring', () => {
    it('restores the value saved last time when the page is shown again', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(SelectBox, first, 'status', { items })), '/order');
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      const second = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, second, 'status', { items })), '/order');
      expect(second.status).toBe('open');
    });

    it('restores the value before the onMounted hooks of the page', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(SelectBox, first, 'status', { items })));
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      const second = reactive({ status: '' });
      let statusOnMounted: string | undefined;
      mountWithRoute(defineComponent({
        name: 'search-page',
        setup: () => {
          onMounted(() => {
            statusOnMounted = second.status;
          });
          return () => h('div', bind(SelectBox, second, 'status', { items }));
        }
      }));
      expect(statusOnMounted).toBe('open');
    });

    it('keeps the initial value when nothing is memorized', () => {
      const state = reactive({ status: 'closed' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, state, 'status', { items })));
      expect(state.status).toBe('closed');
    });

    it('restores a memorized null', async () => {
      const first = reactive({ count: 1 as number | null });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(InputNumber, first, 'count')));
      first.count = null;
      await nextTick();
      firstPage.unmount();

      const second = reactive({ count: 1 as number | null });
      mountWithRoute(createPage('search-page', () => bind(InputNumber, second, 'count')));
      expect(second.count).toBeNull();
    });

    it('saves changes made inside an array', async () => {
      const state = reactive({ statuses: [] as string[] });
      mountWithRoute(createPage('search-page', () => bind(MultiSelectBox, state, 'statuses', { items })));
      state.statuses.push('open');
      await nextTick();
      expect(Object.values(storedValues())).toEqual([['open']]);
    });

    it('does not save the restored value again', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(SelectBox, first, 'status', { items })));
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      const setItem = vi.spyOn(localStorage, 'setItem');
      const second = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, second, 'status', { items })));
      await nextTick();
      expect(second.status).toBe('open');
      expect(setItem).not.toHaveBeenCalled();
    });

    it('does not emit emit:change when restoring', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(SelectBox, first, 'status', { items })));
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      const onChange = vi.fn();
      const second = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, second, 'status', {
        items,
        'onEmit:change': onChange
      })));
      expect(second.status).toBe('open');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('stops saving after the page is unmounted', async () => {
      const state = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, state, 'status', { items }))).unmount();
      state.status = 'open';
      await nextTick();
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('does not memorize without memory-key', async () => {
      const state = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => h(SelectBox, {
        modelValue: state.status,
        'onUpdate:modelValue': (value) => {
          state.status = value as string;
        },
        items
      })));
      state.status = 'open';
      await nextTick();
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
  });

  describe('scope of the memory', () => {
    it('shares the memory between routes that differ only in parameters', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createPage('detail-page', () => bind(SelectBox, first, 'status', { items })), '/detail/:id');
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      // /detail/123 と /detail/999 は同じルート定義 /detail/:id になる
      const second = reactive({ status: '' });
      mountWithRoute(createPage('detail-page', () => bind(SelectBox, second, 'status', { items })), '/detail/:id');
      expect(second.status).toBe('open');
    });

    it('separates the memory by the route definition', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createPage('index', () => bind(SelectBox, first, 'status', { items })), '/order');
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      // 別の画面の同じ名前(index)のコンポーネントでは復元しない
      const second = reactive({ status: '' });
      mountWithRoute(createPage('index', () => bind(SelectBox, second, 'status', { items })), '/kyc/list');
      expect(second.status).toBe('');
    });

    it('separates the memory by the component on the same route', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createPage('order-search', () => bind(SelectBox, first, 'status', { items })), '/order');
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      // 同じルートに表示されるダイアログなど、別のコンポーネントでは復元しない
      const second = reactive({ status: '' });
      mountWithRoute(createPage('order-detail-modal', () => bind(SelectBox, second, 'status', { items })), '/order');
      expect(second.status).toBe('');
    });

    it('separates the memory by the parents of the component', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createParent('page-a', createPage('status-filter', () => bind(SelectBox, first, 'status', { items }))), '/order');
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      const second = reactive({ status: '' });
      mountWithRoute(createParent('page-b', createPage('status-filter', () => bind(SelectBox, second, 'status', { items }))), '/order');
      expect(second.status).toBe('');
    });

    it('separates the memory by the key in the same component', async () => {
      const state = reactive({
        status: '',
        currency: ''
      });
      mountWithRoute(createPage('search-page', () => [
        bind(SelectBox, state, 'status', { items }),
        bind(SelectBox, state, 'currency', { items })
      ]));
      state.status = 'open';
      state.currency = 'closed';
      await nextTick();
      expect(Object.values(storedValues()).sort()).toEqual(['closed', 'open']);
    });
  });

  describe('components sharing the same key', () => {
    const checkBoxes = (state: Record<string, unknown>): VNode[] => ['open', 'closed'].map(value => bind(MultiInputCheckBox, state, 'statuses', {
      value,
      key: value
    }));

    it('restores once when several components share the key', async () => {
      const first = reactive({ statuses: [] as string[] });
      const firstPage = mountWithRoute(createPage('search-page', () => checkBoxes(first)));
      first.statuses = ['open'];
      await nextTick();
      firstPage.unmount();

      const second = reactive({ statuses: [] as string[] });
      const onUpdate = vi.fn((value: unknown) => {
        second.statuses = value as string[];
      });
      mountWithRoute(createPage('search-page', () => ['open', 'closed'].map(value => h(MultiInputCheckBox, {
        modelValue: second.statuses,
        'onUpdate:modelValue': onUpdate,
        memoryKey: 'statuses',
        value,
        key: value
      }))));
      expect(second.statuses).toEqual(['open']);
      expect(onUpdate).toHaveBeenCalledTimes(1);
    });

    it('saves once per change when several components share the key', async () => {
      const state = reactive({ statuses: [] as string[] });
      mountWithRoute(createPage('search-page', () => checkBoxes(state)));
      const setItem = vi.spyOn(localStorage, 'setItem');
      state.statuses = ['closed'];
      await nextTick();
      expect(setItem).toHaveBeenCalledTimes(1);
      expect(Object.values(storedValues())).toEqual([['closed']]);
    });

    it('hands the key over to the next component when the first one is unmounted', async () => {
      const state = reactive({ status: '' });
      const showFirst = ref(true);
      mountWithRoute(createPage('search-page', () => [
        ...(showFirst.value ? [bind(SelectBox, state, 'status', { items })] : []),
        bind(SelectBox, state, 'status', { items })
      ]));
      showFirst.value = false;
      await nextTick();
      // 残った部品が担当を引き継ぐのは、次に表示されたときから
      const pageAgain = mountWithRoute(createPage('search-page', () => bind(SelectBox, state, 'status', { items })));
      state.status = 'open';
      await nextTick();
      expect(Object.values(storedValues())).toEqual(['open']);
      pageAgain.unmount();
    });
  });

  describe('type check by modelType', () => {
    it('does not restore a value of another type, and forgets it', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(SelectBox, first, 'status', { items })));
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      const second = reactive({ status: 1 as number | null });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, second, 'status', {
        items,
        modelType: 'number'
      })));
      expect(second.status).toBe(1);
      expect(storedValues()).toEqual({});
    });

    it('does not restore null into a string', async () => {
      const first = reactive({ name: '' });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(InputText, first, 'name')));
      first.name = 'a';
      await nextTick();
      overwriteStoredValue(null);
      firstPage.unmount();

      const second = reactive({ name: 'b' });
      mountWithRoute(createPage('search-page', () => bind(InputText, second, 'name')));
      expect(second.name).toBe('b');
    });

    it('restores a number into a comma-digit input', async () => {
      const first = reactive({ amount: 0 as number | null });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(InputText, first, 'amount', { modelType: 'comma-digit' })));
      first.amount = 1200;
      await nextTick();
      firstPage.unmount();

      const second = reactive({ amount: 0 as number | null });
      mountWithRoute(createPage('search-page', () => bind(InputText, second, 'amount', { modelType: 'comma-digit' })));
      expect(second.amount).toBe(1200);
    });

    it('does not restore a value that is not an array into check boxes', async () => {
      const first = reactive({ statuses: [] as string[] });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(MultiInputCheckBox, first, 'statuses', { value: 'open' })));
      first.statuses = ['open'];
      await nextTick();
      overwriteStoredValue('open');
      firstPage.unmount();

      const second = reactive({ statuses: ['closed'] });
      mountWithRoute(createPage('search-page', () => bind(MultiInputCheckBox, second, 'statuses', { value: 'open' })));
      expect(second.statuses).toEqual(['closed']);
      expect(storedValues()).toEqual({});
    });

    it('restores only trueValue or falseValue into a check box', async () => {
      const first = reactive({ agreed: 'N' });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(InputCheckBox, first, 'agreed', {
        trueValue: 'Y',
        falseValue: 'N'
      })));
      first.agreed = 'Y';
      await nextTick();
      firstPage.unmount();

      const second = reactive({ agreed: 'N' });
      const secondPage = mountWithRoute(createPage('search-page', () => bind(InputCheckBox, second, 'agreed', {
        trueValue: 'Y',
        falseValue: 'N'
      })));
      expect(second.agreed).toBe('Y');
      secondPage.unmount();

      const third = reactive({ agreed: false });
      mountWithRoute(createPage('search-page', () => bind(InputCheckBox, third, 'agreed')));
      expect(third.agreed).toBe(false);
      expect(storedValues()).toEqual({});
    });

    it('restores only a boolean into a switch', async () => {
      const first = reactive({ enabled: false });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(SwitchButton, first, 'enabled')));
      first.enabled = true;
      await nextTick();
      firstPage.unmount();

      const second = reactive({ enabled: false });
      const secondPage = mountWithRoute(createPage('search-page', () => bind(SwitchButton, second, 'enabled')));
      expect(second.enabled).toBe(true);
      overwriteStoredValue('true');
      secondPage.unmount();

      const third = reactive({ enabled: false });
      mountWithRoute(createPage('search-page', () => bind(SwitchButton, third, 'enabled')));
      expect(third.enabled).toBe(false);
      expect(storedValues()).toEqual({});
    });
  });

  describe('namespace', () => {
    it('separates the memory by the provided namespace', async () => {
      const alice = reactive({ status: '' });
      const alicePage = mountWithRoute(createPage('search-page', () => bind(SelectBox, alice, 'status', { items })), '/order', { namespace: () => 'alice' });
      alice.status = 'open';
      await nextTick();
      alicePage.unmount();

      const bob = reactive({ status: '' });
      const bobPage = mountWithRoute(createPage('search-page', () => bind(SelectBox, bob, 'status', { items })), '/order', { namespace: () => 'bob' });
      expect(bob.status).toBe('');
      expect(Object.values(storedValues('alice'))).toEqual(['open']);
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
      bobPage.unmount();

      const aliceAgain = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, aliceAgain, 'status', { items })), '/order', { namespace: () => 'alice' });
      expect(aliceAgain.status).toBe('open');
    });

    it('uses the common memory when the namespace is undefined', async () => {
      const first = reactive({ status: '' });
      const firstPage = mountWithRoute(createPage('search-page', () => bind(SelectBox, first, 'status', { items })), '/order', { namespace: () => undefined });
      first.status = 'open';
      await nextTick();
      firstPage.unmount();

      const second = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, second, 'status', { items })), '/order');
      expect(second.status).toBe('open');
    });

    it('reads the namespace at each save, so a change of the user after mount goes to the new user', async () => {
      const user = ref<string | undefined>('alice');
      const state = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, state, 'status', { items })), '/order', { namespace: user });
      state.status = 'open';
      await nextTick();
      user.value = 'bob';
      state.status = 'closed';
      await nextTick();
      expect(Object.values(storedValues('alice'))).toEqual(['open']);
      expect(Object.values(storedValues('bob'))).toEqual(['closed']);
    });
  });

  describe('clearMemorizedValues', () => {
    it('forgets every memorized value, of the common memory and of every user', async () => {
      const state = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, state, 'status', { items })));
      state.status = 'open';
      const alice = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, alice, 'status', { items })), '/order', { namespace: () => 'alice' });
      alice.status = 'closed';
      await nextTick();
      localStorage.setItem('other-app', 'kept');
      clearMemorizedValues();
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
      expect(localStorage.getItem(`${STORAGE_KEY}:alice`)).toBeNull();
      expect(localStorage.getItem('other-app')).toBe('kept');
    });

    it('forgets the values of the given user only', async () => {
      const state = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, state, 'status', { items })));
      state.status = 'open';
      const alice = reactive({ status: '' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, alice, 'status', { items })), '/order', { namespace: () => 'alice' });
      alice.status = 'closed';
      await nextTick();
      clearMemorizedValues('alice');
      expect(localStorage.getItem(`${STORAGE_KEY}:alice`)).toBeNull();
      expect(Object.values(storedValues())).toEqual(['open']);
    });

    it('does not throw when localStorage throws', () => {
      vi.spyOn(localStorage, 'removeItem').mockImplementation(() => {
        throw new Error('denied');
      });
      expect(() => clearMemorizedValues()).not.toThrow();
    });
  });

  describe('errors', () => {
    it('ignores broken stored data', () => {
      localStorage.setItem(STORAGE_KEY, '{broken');
      const state = reactive({ status: 'closed' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, state, 'status', { items })));
      expect(state.status).toBe('closed');
    });

    it('keeps working when localStorage throws', async () => {
      vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
        throw new Error('denied');
      });
      vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
        throw new Error('denied');
      });
      const state = reactive({ status: 'closed' });
      mountWithRoute(createPage('search-page', () => bind(SelectBox, state, 'status', { items })));
      expect(state.status).toBe('closed');
      state.status = 'open';
      await nextTick();
      expect(state.status).toBe('open');
    });
  });
});
