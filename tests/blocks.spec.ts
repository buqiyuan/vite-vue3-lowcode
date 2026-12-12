import { describe, expect, it } from 'vite-plus/test';
import { createNewBlock, type VisualEditorComponent } from '@/visual-editor/visual-editor.utils';
import {
  outlineNodeLabel,
  removeBlockFromTree,
  selectBlockInTree,
} from '@/visual-editor/runtime/block-tree';

const layoutLike = {
  key: 'layout',
  moduleName: 'containerComponents',
  label: '布局',
  preview: () => null,
  render: () => () => null,
  props: {
    slots: {
      defaultValue: {
        slot0: { children: [] as unknown[] },
        slot1: { children: [] as unknown[] },
      },
    },
    'chart.legend.show': { defaultValue: true },
  },
} as unknown as VisualEditorComponent;

describe('组件实例', () => {
  it('每个布局拿到自己的插槽，深层属性写在嵌套对象上', () => {
    const first = createNewBlock(layoutLike);
    const second = createNewBlock(layoutLike);
    first.props.slots.slot0.children.push({ _vid: 'a' });
    expect(second.props.slots.slot0.children).toEqual([]);
    expect(first.props.chart.legend.show).toBe(true);
    expect(first.props['chart.legend.show']).toBeUndefined();
  });

  it('可以在嵌套插槽里选中和删除组件', () => {
    const child = { _vid: 'child', focus: false, focusWithChild: false, props: {} };
    const parent = {
      _vid: 'parent',
      focus: false,
      focusWithChild: false,
      props: { slots: { default: { children: [child] } } },
    };
    const blocks = [parent] as any;
    selectBlockInTree(blocks, child as any);
    expect(child.focus).toBe(true);
    expect(parent.focusWithChild).toBe(true);
    expect(removeBlockFromTree(blocks, 'child')).toBe(true);
    expect(parent.props.slots.default.children).toEqual([]);
  });

  it('大纲里不同列的按钮能区分开', () => {
    const button = { label: '按钮', componentKey: 'button' } as any;
    expect(outlineNodeLabel(button)).toBe('按钮');
    expect(outlineNodeLabel(button, 'slot0', 0)).toBe('按钮 · 第1列');
    expect(outlineNodeLabel(button, 'slot1', 1)).toBe('按钮 · 第2列');
  });
});
