import { describe, expect, it, vi } from 'vite-plus/test';
import { runActionHandles } from '@/visual-editor/runtime/actions';
import type { VisualEditorActions, VisualEditorModel } from '@/visual-editor/visual-editor.utils';
import { readStoredProject } from '@/visual-editor/persistence/project-storage';

const actions = {
  fetch: {
    name: '接口请求',
    apis: [
      {
        key: 'api-1',
        name: '登录',
        options: { url: '/login', method: 'POST', contentType: 'JSON' },
        data: { bind: 'model-1', recv: 'model-1' },
      },
    ],
  },
  dialog: { name: '对话框', handlers: [] },
  preset: {
    name: '预置函数',
    handlers: [{ key: 'toast', name: '轻提示' }],
  },
} as VisualEditorActions;

const models = (): VisualEditorModel[] => [
  {
    key: 'model-1',
    name: '登录',
    entitys: [
      { key: 'username', name: '用户名', type: 'string', value: 'ada' },
      { key: 'token', name: '令牌', type: 'string', value: '' },
    ],
  },
];

describe('预览动作', () => {
  it('接口请求使用绑定模型，并把响应写回字段', async () => {
    const request = vi.fn(async () => ({ data: { token: 'abc' } }));
    const toast = vi.fn();
    const modelList = models();
    await runActionHandles([{ key: 'h1', name: '请求', link: ['global', 'fetch', 'api-1'] }], {
      actions,
      models: modelList,
      request,
      toast,
      navigate: vi.fn(),
      pagePath: '/',
    });
    expect(modelList[0].entitys.find((item) => item.key === 'token')?.value).toBe('abc');
    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/login',
        data: { username: 'ada', token: '' },
      }),
    );
    expect(toast).toHaveBeenCalledWith('登录 请求完成');
  });

  it('轻提示使用动作名称', async () => {
    const toast = vi.fn();
    await runActionHandles([{ key: 'h2', name: '保存成功', link: ['global', 'preset', 'toast'] }], {
      actions,
      models: [],
      request: vi.fn(),
      toast,
      navigate: vi.fn(),
      pagePath: '/',
    });
    expect(toast).toHaveBeenCalledWith('保存成功');
  });
});

describe('项目缓存', () => {
  it('同时识别旧的裸 JSON 和新的带时间戳记录', () => {
    expect(
      readStoredProject(JSON.stringify({ pages: { '/': { title: '首页' } } }))?.pages['/'].title,
    ).toBe('首页');
    expect(
      readStoredProject(
        JSON.stringify({ updatedAt: 1, data: { pages: { '/': { title: '新首页' } } } }),
      )?.pages['/'].title,
    ).toBe('新首页');
    expect(readStoredProject('not-json')).toBeNull();
  });
});
