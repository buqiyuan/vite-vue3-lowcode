import type {
  ActionHandle,
  FetchApiItem,
  VisualEditorActions,
  VisualEditorModel,
} from '@/visual-editor/visual-editor.utils';
import { ContentTypeEnum } from '@/enums/httpEnum';
import { runInSandbox } from '@/visual-editor/hooks/useSandbox';

export interface ActionRuntime {
  actions: VisualEditorActions;
  models: VisualEditorModel[];
  request: (config: Record<string, unknown>) => Promise<unknown>;
  toast: (message: string) => void;
  navigate: (path: string) => void;
  pagePath: string;
  /** 当前页面里已经配置过的组件动作，供「组件」范围展开。 */
  componentActions?: { key: string; handle: ActionHandle[] }[];
}

const payloadFromModel = (models: VisualEditorModel[], modelKey?: string) => {
  const model = models.find((item) => item.key === modelKey);
  if (!model) return {};
  return Object.fromEntries(model.entitys.map((entity) => [entity.key, entity.value]));
};

const writeResponse = (
  models: VisualEditorModel[],
  modelKey: string | undefined,
  response: unknown,
) => {
  if (!modelKey || !response || typeof response !== 'object') return;
  const model = models.find((item) => item.key === modelKey);
  const body = (response as { data?: unknown }).data ?? response;
  if (!model || !body || typeof body !== 'object' || Array.isArray(body)) return;
  model.entitys.forEach((entity) => {
    if (Object.prototype.hasOwnProperty.call(body, entity.key)) {
      const value = (body as Record<string, unknown>)[entity.key];
      entity.value =
        typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
          ? String(value)
          : JSON.stringify(value ?? '');
    }
  });
};

/**
 * 按事件里配置的动作依次执行。
 * 接口请求会带上绑定模型的字段，不再写死账号密码；组件动作只展开一层，避免互相调用时死循环。
 */
export async function runActionHandles(
  handles: ActionHandle[] = [],
  runtime: ActionRuntime,
  depth = 0,
) {
  for (const handle of handles) {
    const [scopeType, actionType, handleKey] = handle.link || [];
    if (scopeType === 'global' && actionType === 'fetch') {
      const api = runtime.actions.fetch?.apis?.find((item) => item.key === handleKey);
      if (!api) continue;
      await runFetch(api, runtime);
    } else if (scopeType === 'global' && actionType === 'preset') {
      await runPreset(handle, handleKey, runtime);
    } else if (scopeType === 'component' && depth < 1) {
      const action = runtime.componentActions?.find((item) => item.key === handleKey);
      if (action) await runActionHandles(action.handle, runtime, depth + 1);
    }
  }
}

async function runFetch(api: FetchApiItem, runtime: ActionRuntime) {
  const contentType = ContentTypeEnum[api.options.contentType] || ContentTypeEnum.JSON;
  try {
    const response = await runtime.request({
      url: api.options.url,
      method: api.options.method,
      headers: { 'Content-Type': contentType },
      data: payloadFromModel(runtime.models, api.data.bind),
    });
    writeResponse(runtime.models, api.data.recv, response);
    runtime.toast(`${api.name} 请求完成`);
  } catch (error) {
    runtime.toast(`${api.name} 请求失败`);
    console.error(error);
  }
}

async function runPreset(handle: ActionHandle, handleKey: string, runtime: ActionRuntime) {
  if (handleKey === 'toast') {
    runtime.toast(handle.name || '操作完成');
    return;
  }
  if (handleKey === 'navigate') {
    const path = handle.name?.startsWith('/') ? handle.name : `/${handle.name || ''}`;
    runtime.navigate(path);
    return;
  }
  if (handleKey === 'script') {
    try {
      runInSandbox(handle.data?.script || '', {
        toast: runtime.toast,
        navigate: runtime.navigate,
        models: runtime.models,
        pagePath: runtime.pagePath,
      });
    } catch (error) {
      runtime.toast('自定义脚本执行失败');
      console.error(error);
    }
  }
}
