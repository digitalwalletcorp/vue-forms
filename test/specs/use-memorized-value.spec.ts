import { describe, it, expect, beforeEach, vi } from 'vitest';
import { defineComponent, h, nextTick, reactive, ref, toRef } from 'vue';
import type { Component, ComponentCustomProperties, Ref } from 'vue';
import { mount } from '@vue/test-utils';
import { createTestOptions } from '#/helpers/options';
import { clearMemorizedValues, useMemorizedValue } from '@/helpers/use-memorized-value';
import type { MemorizedValueOptions, UseMemorizedValueOptions, UseMemorizedValueReturn } from '@/helpers/use-memorized-value';

const STORAGE_KEY = 'dwui-memorized-form-value';

/** useMemorizedValueを呼ぶだけのコンポーネントを作る。onReturnに戻り値を渡す */
const createPage = <T>(
  name: string,
  key: string,
  source: Ref<T>,
  options?: UseMemorizedValueOptions<T>,
  onReturn?: (memorized: UseMemorizedValueReturn) => void
): Component => defineComponent({
  name,
  setup: () => {
    const memorized = useMemorizedValue(key, source, options);
    onReturn?.(memorized);
    return () => h('div');
  }
});

/** 親コンポーネントの中に置いたコンポーネントを作る */
const createParent = (name: string, child: Component): Component => defineComponent({
  name,
  setup: () => () => h(child)
});

/** $routeが登録されたアプリとして表示する。appOptionsを渡すとvueFormsOptionsKeyのmemorizedValueとしてprovideする */
const mountWithRoute = (component: Component, routePath?: string, appOptions?: MemorizedValueOptions) => {
  const globalProperties: Record<string, unknown> = routePath == null
    ? {}
    : { $route: { matched: [{ path: '/' }, { path: routePath }] } };
  // テストでは$routeだけを登録する。vue-i18nなどが型に加えたプロパティは使わないため、型を合わせて渡す
  return mount(component, {
    global: {
      config: { globalProperties: globalProperties as unknown as ComponentCustomProperties },
      plugins: appOptions ? [createTestOptions({ memorizedValue: appOptions })] : []
    }
  });
};

const storedValues = (namespace?: string): Record<string, unknown> => {
  const storageKey = namespace == null ? STORAGE_KEY : `${STORAGE_KEY}:${namespace}`;
  return JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Record<string, unknown>;
};

describe('useMemorizedValue', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('memorizing and restoring', () => {
    it('restores the value saved last time when the page is shown again', async () => {
      const first = ref<string[]>([]);
      const firstPage = mountWithRoute(createPage('search-page', 'status', first), '/order');
      first.value = ['open'];
      await nextTick();
      firstPage.unmount();

      const second = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', second), '/order');
      expect(second.value).toEqual(['open']);
    });

    it('keeps the initial value when nothing is memorized', () => {
      const status = ref<string[]>(['closed']);
      mountWithRoute(createPage('search-page', 'status', status));
      expect(status.value).toEqual(['closed']);
    });

    it('restores a memorized null', async () => {
      const first = ref<string | null>('open');
      mountWithRoute(createPage('search-page', 'status', first)).unmount();
      const firstPage = mountWithRoute(createPage('search-page', 'status', first));
      first.value = null;
      await nextTick();
      firstPage.unmount();

      const second = ref<string | null>('open');
      mountWithRoute(createPage('search-page', 'status', second));
      expect(second.value).toBeNull();
    });

    it('saves changes made inside an array', async () => {
      const status = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', status));
      status.value.push('open');
      await nextTick();
      expect(Object.values(storedValues())).toEqual([['open']]);
    });

    it('does not save the restored value again', async () => {
      const first = ref<string[]>([]);
      const firstPage = mountWithRoute(createPage('search-page', 'status', first));
      first.value = ['open'];
      await nextTick();
      firstPage.unmount();

      const setItem = vi.spyOn(Storage.prototype, 'setItem');
      mountWithRoute(createPage('search-page', 'status', ref<string[]>([])));
      await nextTick();
      expect(setItem).not.toHaveBeenCalled();
    });

    it('works with a property of a reactive object through toRef', async () => {
      const first = reactive({ status: [] as string[] });
      const firstPage = mountWithRoute(createPage('search-page', 'status', toRef(first, 'status')));
      first.status = ['closed'];
      await nextTick();
      firstPage.unmount();

      const second = reactive({ status: [] as string[] });
      mountWithRoute(createPage('search-page', 'status', toRef(second, 'status')));
      expect(second.status).toEqual(['closed']);
    });

    it('stops saving after the page is unmounted', async () => {
      const status = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', status)).unmount();
      status.value = ['open'];
      await nextTick();
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
  });

  describe('scope of the memory', () => {
    it('shares the memory between routes that differ only in parameters', async () => {
      const first = ref<string[]>([]);
      const firstPage = mountWithRoute(createPage('detail-page', 'status', first), '/detail/:id');
      first.value = ['open'];
      await nextTick();
      firstPage.unmount();

      // /detail/123 と /detail/999 は同じルート定義 /detail/:id になる
      const second = ref<string[]>([]);
      mountWithRoute(createPage('detail-page', 'status', second), '/detail/:id');
      expect(second.value).toEqual(['open']);
    });

    it('separates the memory by the route definition', async () => {
      const first = ref<string[]>([]);
      const firstPage = mountWithRoute(createPage('index', 'status', first), '/order');
      first.value = ['open'];
      await nextTick();
      firstPage.unmount();

      // 別の画面の同じ名前(index)のコンポーネントでは復元しない
      const second = ref<string[]>([]);
      mountWithRoute(createPage('index', 'status', second), '/kyc/list');
      expect(second.value).toEqual([]);
    });

    it('separates the memory by the component on the same route', async () => {
      const first = ref<string[]>([]);
      const firstPage = mountWithRoute(createPage('order-search', 'status', first), '/order');
      first.value = ['open'];
      await nextTick();
      firstPage.unmount();

      // 同じルートに表示されるダイアログなど、別のコンポーネントでは復元しない
      const second = ref<string[]>([]);
      mountWithRoute(createPage('order-detail-modal', 'status', second), '/order');
      expect(second.value).toEqual([]);
    });

    it('separates the memory by the parents of the component', async () => {
      const first = ref<string[]>([]);
      const firstPage = mountWithRoute(createParent('page-a', createPage('status-filter', 'status', first)), '/order');
      first.value = ['open'];
      await nextTick();
      firstPage.unmount();

      const second = ref<string[]>([]);
      mountWithRoute(createParent('page-b', createPage('status-filter', 'status', second)), '/order');
      expect(second.value).toEqual([]);
    });

    it('separates the memory by the key in the same component', async () => {
      const status = ref<string[]>([]);
      const currency = ref<string[]>([]);
      const Page = defineComponent({
        name: 'search-page',
        setup: () => {
          useMemorizedValue('status', status);
          useMemorizedValue('currency', currency);
          return () => h('div');
        }
      });
      mountWithRoute(Page);
      status.value = ['open'];
      currency.value = ['JPY'];
      await nextTick();
      expect(Object.values(storedValues()).sort()).toEqual([['JPY'], ['open']]);
    });
  });

  describe('namespace', () => {
    it('separates the memory by the provided namespace', () => {
      const alice = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', alice), '/order', { namespace: () => 'alice' }).unmount();
      const alicePage = mountWithRoute(createPage('search-page', 'status', alice), '/order', { namespace: () => 'alice' });
      alice.value = ['open'];
      alicePage.unmount();

      const bob = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', bob), '/order', { namespace: () => 'bob' });
      expect(bob.value).toEqual([]);
      expect(Object.values(storedValues('alice'))).toEqual([['open']]);
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

      const aliceAgain = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', aliceAgain), '/order', { namespace: () => 'alice' });
      expect(aliceAgain.value).toEqual(['open']);
    });

    it('uses the common memory when the namespace is undefined', () => {
      const first = ref<string[]>([]);
      const firstPage = mountWithRoute(createPage('search-page', 'status', first), '/order', { namespace: () => undefined });
      first.value = ['open'];
      firstPage.unmount();

      const second = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', second), '/order');
      expect(second.value).toEqual(['open']);
    });

    it('reads the namespace at each save, so a change of the user after mount goes to the new user', () => {
      const user = ref<string | undefined>('alice');
      const status = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', status), '/order', { namespace: user });
      status.value = ['open'];
      user.value = 'bob';
      status.value = ['closed'];
      expect(Object.values(storedValues('alice'))).toEqual([['open']]);
      expect(Object.values(storedValues('bob'))).toEqual([['closed']]);
    });

    it('clear forgets the value of the current user only', () => {
      const user = ref<string | undefined>('alice');
      const status = ref<string[]>([]);
      let memorized: UseMemorizedValueReturn | undefined;
      mountWithRoute(createPage('search-page', 'status', status, {}, (value) => {
        memorized = value;
      }), '/order', { namespace: user });
      status.value = ['open'];
      user.value = 'bob';
      status.value = ['closed'];
      memorized!.clear();
      expect(Object.values(storedValues('alice'))).toEqual([['open']]);
      expect(storedValues('bob')).toEqual({});
    });
  });

  describe('clear', () => {
    it('forgets the value of the key, and the next page keeps the initial value', () => {
      const first = ref<string[]>([]);
      let memorized: UseMemorizedValueReturn | undefined;
      mountWithRoute(createPage('search-page', 'status', first, {}, (value) => {
        memorized = value;
      }));
      first.value = ['open'];
      memorized!.clear();
      expect(storedValues()).toEqual({});

      const second = ref<string[]>(['closed']);
      mountWithRoute(createPage('search-page', 'status', second));
      expect(second.value).toEqual(['closed']);
    });

    it('forgets the value when the source is reset right before clear', async () => {
      const status = ref<string[]>([]);
      let memorized: UseMemorizedValueReturn | undefined;
      mountWithRoute(createPage('search-page', 'status', status, {}, (value) => {
        memorized = value;
      }));
      status.value = ['open'];
      status.value = [];
      memorized!.clear();
      await nextTick();
      expect(storedValues()).toEqual({});
    });

    it('keeps the values of the other keys', () => {
      const status = ref<string[]>([]);
      const currency = ref<string[]>([]);
      let memorized: UseMemorizedValueReturn | undefined;
      mountWithRoute(createPage('search-page', 'status', status, {}, (value) => {
        memorized = value;
      }));
      mountWithRoute(createPage('search-page', 'currency', currency));
      status.value = ['open'];
      currency.value = ['JPY'];
      memorized!.clear();
      expect(Object.values(storedValues())).toEqual([['JPY']]);
    });

    it('saves the value again when it changes after clear', () => {
      const status = ref<string[]>([]);
      let memorized: UseMemorizedValueReturn | undefined;
      mountWithRoute(createPage('search-page', 'status', status, {}, (value) => {
        memorized = value;
      }));
      memorized!.clear();
      status.value = ['closed'];
      expect(Object.values(storedValues())).toEqual([['closed']]);
    });
  });

  describe('clearMemorizedValues', () => {
    it('forgets every memorized value, of the common memory and of every user', () => {
      const status = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', status));
      status.value = ['open'];
      const alice = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', alice), '/order', { namespace: () => 'alice' });
      alice.value = ['closed'];
      localStorage.setItem('other-app', 'kept');
      clearMemorizedValues();
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
      expect(localStorage.getItem(`${STORAGE_KEY}:alice`)).toBeNull();
      expect(localStorage.getItem('other-app')).toBe('kept');
    });

    it('forgets the values of the given user only', () => {
      const status = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', status));
      status.value = ['open'];
      const alice = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', alice), '/order', { namespace: () => 'alice' });
      alice.value = ['closed'];
      clearMemorizedValues('alice');
      expect(localStorage.getItem(`${STORAGE_KEY}:alice`)).toBeNull();
      expect(Object.values(storedValues())).toEqual([['open']]);
    });

    it('does not throw when localStorage throws', () => {
      vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('denied');
      });
      expect(() => clearMemorizedValues()).not.toThrow();
    });
  });

  describe('validate', () => {
    const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string');

    it('restores a value that passes the validation', () => {
      const first = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', first));
      first.value = ['open'];

      const second = ref<string[]>([]);
      mountWithRoute(createPage('search-page', 'status', second, { validate: isStringArray }));
      expect(second.value).toEqual(['open']);
    });

    it('does not restore a value that fails the validation, and forgets it', () => {
      const first = ref<string>('');
      mountWithRoute(createPage('search-page', 'status', first));
      first.value = 'open';

      const second = ref<string[]>(['closed']);
      mountWithRoute(createPage('search-page', 'status', second, { validate: isStringArray }));
      expect(second.value).toEqual(['closed']);
      expect(storedValues()).toEqual({});
    });
  });

  describe('errors', () => {
    it('warns and does nothing when called outside setup', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const getItem = vi.spyOn(Storage.prototype, 'getItem');
      let memorized: UseMemorizedValueReturn | undefined;
      expect(() => {
        memorized = useMemorizedValue('status', ref([]));
      }).not.toThrow();
      expect(() => memorized!.clear()).not.toThrow();
      expect(warn).toHaveBeenCalledWith('[vue-forms] useMemorizedValue must be called in setup. The value is not memorized.');
      expect(getItem).not.toHaveBeenCalled();
    });

    it('ignores broken stored data', () => {
      localStorage.setItem(STORAGE_KEY, '{broken');
      const status = ref<string[]>(['closed']);
      mountWithRoute(createPage('search-page', 'status', status));
      expect(status.value).toEqual(['closed']);
    });

    it('keeps working when localStorage throws', async () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('denied');
      });
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('denied');
      });
      const status = ref<string[]>(['closed']);
      mountWithRoute(createPage('search-page', 'status', status));
      expect(status.value).toEqual(['closed']);

      status.value = ['open'];
      await nextTick();
      expect(status.value).toEqual(['open']);
    });
  });
});
