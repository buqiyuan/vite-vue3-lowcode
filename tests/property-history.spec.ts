import { describe, expect, it } from 'vite-plus/test';
import {
  commitHistory,
  createHistory,
  redoHistory,
  undoHistory,
} from '@/visual-editor/history/snapshot-history';
import { findBlockByVid } from '@/visual-editor/runtime/block-tree';
import { generateVueSfc } from '@/visual-editor/codegen/vue-sfc';
import type { VisualEditorBlockData, VisualEditorPage } from '@/visual-editor/visual-editor.utils';

const button = (text: string): VisualEditorBlockData =>
  ({
    _vid: 'btn',
    componentKey: 'button',
    label: '按钮',
    props: { text, type: 'primary', size: 'normal', block: true },
  }) as unknown as VisualEditorBlockData;

const pageWith = (text: string): VisualEditorPage => ({
  title: '首页',
  path: '/',
  config: { bgColor: '', bgImage: '', keepAlive: false },
  blocks: [
    {
      _vid: 'form',
      componentKey: 'form',
      label: '表单容器',
      props: { slots: { default: { children: [button(text)] } } },
    } as unknown as VisualEditorBlockData,
  ],
});

describe('属性修改进入页面模型和历史', () => {
  it('按钮文字写入当前页面后，撤销能回到旧文案，重做和导出能看到新文案', () => {
    const before = pageWith('登录');
    const equals = (left: VisualEditorPage, right: VisualEditorPage) =>
      JSON.stringify(left) === JSON.stringify(right);
    let history = createHistory(structuredClone(before));
    const editing = structuredClone(before);
    const live = findBlockByVid(editing.blocks, 'btn');
    expect(live).toBeTruthy();
    live!.props.text = '登录测试';
    history = commitHistory(history, structuredClone(editing), equals);

    expect(generateVueSfc(editing)).toContain('登录测试');
    const undone = undoHistory(history);
    expect(generateVueSfc(undone.present)).toContain('>登录</van-button>');
    expect(generateVueSfc(undone.present)).not.toContain('登录测试');
    expect(generateVueSfc(redoHistory(undone).present)).toContain('登录测试');
  });
});
