import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createApp, defineComponent, h, nextTick, withDirectives } from 'vue';
import type { App, VNode } from 'vue';
import { mount, enableAutoUnmount } from '@vue/test-utils';
import { vErrorTooltip } from '@/internal/error-tooltip';
import { VueForms, vueFormsOptionsKey } from '@/helpers/vue-forms-options';
import { installPopoverApi } from '#/helpers/popover';

const pointer = (type: string, pointerType: string): Event => Object.assign(new Event(type), { pointerType });

const focus = (type: string, relatedTarget: Element | null = null): Event => Object.assign(new Event(type, { bubbles: true }), { relatedTarget });

/** 1つのinputにディレクティブを付けた部品 */
const Host = defineComponent({
  props: { message: { type: String, default: '' } },
  setup: props => () => withDirectives(h('input', { class: 'host' }), [[vErrorTooltip, props.message]])
});

/** 2つのinputを持つdivにディレクティブを付けた部品 */
const GroupHost = defineComponent({
  props: { message: { type: String, default: '' } },
  setup: props => () => withDirectives(h('div', { class: 'host' }, [h('input', { class: 'first' }), h('input', { class: 'second' })]), [[vErrorTooltip, props.message]])
});

const panel = (): HTMLElement | null => document.body.querySelector('.dwui-error-tooltip');

const host = (): HTMLElement | null => document.body.querySelector('.dwui-error-tooltip-host');

describe('vErrorTooltip', () => {
  enableAutoUnmount(afterEach);
  let showPopover: ReturnType<typeof installPopoverApi>['showPopover'];
  let hidePopover: ReturnType<typeof installPopoverApi>['hidePopover'];

  beforeEach(() => {
    ({ showPopover, hidePopover } = installPopoverApi());
  });

  it('renders a manual tooltip panel in the body with the message', () => {
    mount(Host, { props: { message: 'Name is required' }, attachTo: document.body });
    expect(panel()).not.toBeNull();
    expect(panel()!.getAttribute('popover')).toBe('manual');
    expect(panel()!.getAttribute('role')).toBe('tooltip');
    expect(panel()!.textContent?.trim()).toBe('Name is required');
    expect(showPopover).not.toHaveBeenCalled();
  });

  it('hands the context of the app that registered VueForms to the panel in the body', () => {
    const app = createApp({ render: () => null });
    app.use(VueForms, { locale: 'ja' });
    // eslint-disable-next-line no-underscore-dangle -- provide した値を確かめる手段が app._context しかないため
    expect(app._context.provides[vueFormsOptionsKey as symbol]).toEqual({ locale: 'ja' });
    mount(Host, { props: { message: 'Name is required' }, attachTo: document.body });
    // render() が描画先の要素に残す vnode から、パネルが属するアプリを読む
    const mounted = (host() as Element & { _vnode?: VNode })._vnode?.appContext?.app as App | undefined;
    expect(mounted).toBe(app);
  });

  it('does not put anything in the body while the message is empty', () => {
    mount(Host, { props: { message: '' }, attachTo: document.body });
    expect(host()).toBeNull();
    expect(panel()).toBeNull();
  });

  it('adds the panel when a message arrives, and removes it when the message is cleared', async () => {
    const wrapper = mount(Host, { props: { message: '' }, attachTo: document.body });
    await wrapper.setProps({ message: 'Name is required' });
    expect(panel()!.textContent?.trim()).toBe('Name is required');

    await wrapper.setProps({ message: '' });
    expect(host()).toBeNull();
    expect(panel()).toBeNull();
  });

  it('links the element to the panel with aria-describedby only while there is a message', async () => {
    const wrapper = mount(Host, { props: { message: '' }, attachTo: document.body });
    const host = wrapper.find('.host');
    expect(host.attributes('aria-describedby')).toBeUndefined();

    await wrapper.setProps({ message: 'Name is required' });
    expect(host.attributes('aria-describedby')).toBe(panel()!.id);
    expect(panel()!.id).not.toBe('');

    await wrapper.setProps({ message: '' });
    expect(host.attributes('aria-describedby')).toBeUndefined();
  });

  it('marks the element invalid only while there is a message', async () => {
    const wrapper = mount(Host, { props: { message: 'Name is required' }, attachTo: document.body });
    const host = wrapper.find('.host');
    expect(host.attributes('aria-invalid')).toBe('true');
    await wrapper.setProps({ message: '' });
    expect(host.attributes('aria-invalid')).toBeUndefined();
  });

  it('describes and marks the inputs inside a wrapper element instead of the wrapper', async () => {
    const wrapper = mount(GroupHost, { props: { message: 'Pick one' }, attachTo: document.body });
    expect(wrapper.find('.host').attributes('aria-describedby')).toBeUndefined();
    expect(wrapper.find('.host').attributes('aria-invalid')).toBeUndefined();
    for (const input of [wrapper.find('.first'), wrapper.find('.second')]) {
      expect(input.attributes('aria-describedby')).toBe(panel()!.id);
      expect(input.attributes('aria-invalid')).toBe('true');
    }
    await wrapper.setProps({ message: '' });
    expect(wrapper.find('.first').attributes('aria-describedby')).toBeUndefined();
    expect(wrapper.find('.first').attributes('aria-invalid')).toBeUndefined();
  });

  it('keeps the other ids in aria-describedby', async () => {
    const wrapper = mount(defineComponent({
      props: { message: { type: String, default: '' } },
      setup: props => () => withDirectives(h('input', { class: 'host', 'aria-describedby': 'hint' }), [[vErrorTooltip, props.message]])
    }), { props: { message: 'Name is required' }, attachTo: document.body });
    const host = wrapper.find('.host');
    expect(host.attributes('aria-describedby')).toBe(`hint ${panel()!.id}`);

    await wrapper.setProps({ message: '' });
    expect(host.attributes('aria-describedby')).toBe('hint');
  });

  it('shows the panel while the mouse is over the element, and hides it when the mouse leaves', () => {
    const wrapper = mount(Host, { props: { message: 'Name is required' }, attachTo: document.body });
    const host = wrapper.find('.host').element;
    host.dispatchEvent(pointer('pointerenter', 'mouse'));
    expect(showPopover).toHaveBeenCalledTimes(1);
    host.dispatchEvent(pointer('pointerleave', 'mouse'));
    expect(hidePopover).toHaveBeenCalledTimes(1);
  });

  it('does not show the panel while the message is empty', () => {
    const wrapper = mount(Host, { props: { message: '' }, attachTo: document.body });
    const host = wrapper.find('.host').element;
    host.dispatchEvent(pointer('pointerenter', 'mouse'));
    host.dispatchEvent(focus('focusin'));
    expect(showPopover).not.toHaveBeenCalled();
  });

  it('ignores hover of a touch pointer', () => {
    const wrapper = mount(Host, { props: { message: 'Name is required' }, attachTo: document.body });
    const host = wrapper.find('.host').element;
    host.dispatchEvent(pointer('pointerenter', 'touch'));
    expect(showPopover).not.toHaveBeenCalled();
  });

  it('shows the panel while the focus is inside the element', () => {
    const wrapper = mount(GroupHost, { props: { message: 'Name is required' }, attachTo: document.body });
    const host = wrapper.find('.host').element;
    const first = wrapper.find('.first').element;
    const second = wrapper.find('.second').element;
    host.dispatchEvent(focus('focusin'));
    expect(showPopover).toHaveBeenCalledTimes(1);

    // 要素の中でフォーカスが移るだけなら閉じない
    first.dispatchEvent(focus('focusout', second));
    expect(hidePopover).not.toHaveBeenCalled();

    second.dispatchEvent(focus('focusout', document.body));
    expect(hidePopover).toHaveBeenCalledTimes(1);
  });

  it('shows the panel when a message arrives while the element is hovered, and hides it when the message is cleared', async () => {
    const wrapper = mount(Host, { props: { message: '' }, attachTo: document.body });
    const host = wrapper.find('.host').element;
    host.dispatchEvent(pointer('pointerenter', 'mouse'));
    expect(showPopover).not.toHaveBeenCalled();

    await wrapper.setProps({ message: 'Name is required' });
    expect(showPopover).toHaveBeenCalledTimes(1);
    expect(panel()!.textContent?.trim()).toBe('Name is required');

    await wrapper.setProps({ message: '' });
    expect(hidePopover).toHaveBeenCalledTimes(1);
    expect(panel()).toBeNull();
  });

  it('reopens the panel to place it again when the message changes while shown', async () => {
    const wrapper = mount(Host, { props: { message: 'Name is required' }, attachTo: document.body });
    const host = wrapper.find('.host').element;
    host.dispatchEvent(pointer('pointerenter', 'mouse'));
    expect(showPopover).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ message: 'Row 1 is invalid' });
    expect(hidePopover).toHaveBeenCalledTimes(1);
    expect(showPopover).toHaveBeenCalledTimes(2);
    expect(panel()!.textContent?.trim()).toBe('Row 1 is invalid');
  });

  it('removes the panel from the body when the element is unmounted', async () => {
    const wrapper = mount(Host, { props: { message: 'Name is required' }, attachTo: document.body });
    expect(panel()).not.toBeNull();
    wrapper.unmount();
    await nextTick();
    expect(panel()).toBeNull();
    expect(host()).toBeNull();
  });
});
