/*
 * @Author: 卜启缘
 * @Date: 2021-05-04 05:36:58
 * @LastEditTime: 2021-07-13 17:17:52
 * @LastEditors: 卜启缘
 * @Description:
 * @FilePath: \vite-vue3-lowcode\src\visual-editor\components\simulator-editor\comp-render.tsx
 */
import { defineComponent, PropType } from 'vue';
import type { VisualEditorBlockData } from '@/visual-editor/visual-editor.utils';
import { visualConfig } from '@/visual.config';

/**
 * 组件 render 只会在 setup 里调用一次，并把自己拿到的 props 对象关进闭包。
 * 撤销/重做会换成新的 block 对象，但 _vid 不变，画布实例会被复用。
 * 这里用代理始终读当前 element，避免画布继续显示已经被历史替换掉的旧属性。
 */
function liveProxy<T extends object>(read: () => T | undefined): T {
  return new Proxy({} as T, {
    get(_target, key) {
      const source = read();
      if (!source) return undefined;
      return source[key as keyof T];
    },
    set(_target, key, value) {
      const source = read();
      if (source) source[key as keyof T] = value;
      return true;
    },
    has(_target, key) {
      const source = read();
      return !!source && key in source;
    },
    ownKeys() {
      return Reflect.ownKeys(read() || {});
    },
    getOwnPropertyDescriptor(_target, key) {
      const source = read() || ({} as T);
      if (!Object.prototype.hasOwnProperty.call(source, key)) return undefined;
      return {
        configurable: true,
        enumerable: true,
        writable: true,
        value: source[key as keyof T],
      };
    },
  });
}

export default defineComponent({
  name: 'CompRender',
  props: {
    element: {
      type: Object as PropType<VisualEditorBlockData>,
      default: () => ({}),
    },
  },
  setup(props) {
    const render = visualConfig.componentMap[props.element?.componentKey]?.render;
    if (!render) return () => null;
    return render({
      props: liveProxy(() => props.element?.props || {}),
      styles: liveProxy(() => props.element?.styles || {}),
      block: liveProxy(() => props.element),
      model: {},
      custom: {},
    });
  },
});
