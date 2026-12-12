/**
 * @name: useVisualData
 * @author: 卜启缘
 * @date: 2021/5/6 11:59
 * @description：useVisualData
 * @update: 2021/5/6 11:59
 */
import { reactive, inject, readonly, computed, watch, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { cloneDeep } from 'lodash-es';
import type { InjectionKey } from 'vue';
import type {
  VisualEditorModelValue,
  VisualEditorBlockData,
  VisualEditorPage,
  FetchApiItem,
  VisualEditorModel,
} from '@/visual-editor/visual-editor.utils';

import { visualConfig } from '@/visual.config';
import { CacheEnum } from '@/enums';
import {
  canRedo,
  canUndo,
  commitHistory,
  createHistory,
  redoHistory,
  undoHistory,
} from '@/visual-editor/history/snapshot-history';
import {
  readLocalProject,
  readStoredUpdatedAt,
  saveProject,
  projectStorageKey,
} from '@/visual-editor/persistence/project-storage';
import {
  findBlockByVid,
  regenerateBlockVids,
  removeBlockFromTree,
  selectBlockInTree,
} from '@/visual-editor/runtime/block-tree';
import { nextCopyPath, normalizePagePath, pageStorageKey } from '@/visual-editor/runtime/pages';

// 保存到本地JSON数据的key
export const localKey = CacheEnum.PAGE_DATA_KEY;

// 注入jsonData的key
export const injectKey: InjectionKey<ReturnType<typeof initVisualData>> = Symbol();

interface IState {
  currentBlock: VisualEditorBlockData; // 当前正在操作的组件
  currentPage: VisualEditorPage; // 当前正在操作的页面
  jsonData: VisualEditorModelValue; // 整棵JSON树
}

/**
 * @description 创建空的新页面
 */
export const createNewPage = ({ title = '新页面', path = '/' }) => ({
  title,
  path,
  config: {
    bgColor: '',
    bgImage: '',
    keepAlive: false,
  },
  blocks: [],
});

const defaultValue: VisualEditorModelValue = {
  pages: {
    // 页面
    '/': createNewPage({ title: '首页' }),
  },
  models: [], // 模型实体集合
  actions: {
    // 动作集合
    fetch: {
      name: '接口请求',
      apis: [],
    },
    dialog: {
      name: '对话框',
      handlers: [],
    },
    preset: {
      name: '预置函数',
      handlers: [
        { key: 'toast', name: '轻提示' },
        { key: 'navigate', name: '跳转页面' },
        { key: 'script', name: '自定义脚本' },
      ],
    },
  },
};

/** 旧项目没有预置函数，读出来后补上，事件面板才能选到。 */
const ensureProject = (data: VisualEditorModelValue) => {
  data.pages ||= { '/': createNewPage({ title: '首页' }) };
  data.models ||= [];
  data.actions ||= cloneDeep(defaultValue.actions);
  data.actions.fetch ||= { name: '接口请求', apis: [] };
  data.actions.dialog ||= { name: '对话框', handlers: [] };
  data.actions.preset ||= cloneDeep(defaultValue.actions.preset);
  return data;
};

export const initVisualData = () => {
  const localData = readLocalProject();
  const jsonData: VisualEditorModelValue = ensureProject(
    localData && Object.keys(localData.pages || {}).length ? localData : cloneDeep(defaultValue),
  );

  const route = useRoute();
  const router = useRouter();

  console.log('jsonData：', jsonData);
  // 所有页面的 path 都必须以 / 开头，尾部多余的斜杠去掉，避免 /qa-test 和 /qa-test/ 被当成两页。
  const getPrefixPath = (path: string) => normalizePagePath(path);

  const currentPage = jsonData.pages[route.path];

  const state: IState = reactive({
    jsonData,
    currentPage,
    currentBlock: currentPage?.blocks?.find((item) => item.focus) ?? ({} as VisualEditorBlockData),
  });
  const paths = Object.keys(jsonData.pages);

  const isExistPath = paths.some((path) => route.path == path);
  // 当前页面是否存在
  if (!isExistPath) {
    void router.replace(paths[0] || '/');
    state.currentPage = jsonData.pages[paths[0]] ?? defaultValue.pages['/'];
  }

  // 路由变化时更新当前操作的页面
  watch(
    () => route.path,
    (url) => setCurrentPage(url),
  );

  watch(
    () => state.jsonData,
    () => {
      setCurrentPage(route.path);
    },
  );

  // 更新page。page 可以是整份项目 JSON，也可以是单个页面。
  const updatePage = ({ newPath = '', oldPath, page }) => {
    const pages = state.jsonData.pages;
    if (newPath && newPath != oldPath) {
      const nextPath = getPrefixPath(newPath);
      const source = pages[oldPath];
      if (!source) return;
      pages[nextPath] = {
        ...source,
        ...(page?.pages?.[nextPath] || page),
        path: nextPath,
        title: page?.title || page?.pages?.[nextPath]?.title || source.title,
      };
      deletePage(oldPath, nextPath);
      return;
    }
    const nextPage = page?.pages?.[oldPath] ?? page;
    if (nextPage && pages[oldPath]) Object.assign(pages[oldPath], nextPage);
  };
  // 添加页面，并把对象上的 path 写成真正的路由键。只传标题时 createNewPage 会把 path 留成 /。
  const incrementPage = (path = '', page?: VisualEditorPage) => {
    const key = getPrefixPath(path || page?.path || '/');
    if (state.jsonData.pages[key]) return key;
    const next = page ? { ...page, path: key } : createNewPage({ path: key });
    next.path = key;
    state.jsonData.pages[key] = next;
    return key;
  };
  // 删除page
  const deletePage = (path = '', redirectPath = '') => {
    delete state.jsonData.pages[path];
    if (redirectPath) {
      setCurrentPage(redirectPath);
    }
  };
  /**
   * 切到某一页。
   * 旧数据里页面对象的 path 可能仍是 `/`，这里顺手改成字典键，复制和预览才不会再读到首页。
   */
  const setCurrentPage = (path = '/') => {
    const key = getPrefixPath(path);
    const page = state.jsonData.pages[key];
    if (!page) {
      state.currentPage = state.jsonData.pages['/'];
      if (route.path !== '/') void router.replace('/');
      return;
    }
    if (page.path !== key) page.path = key;
    state.currentPage = page;
    const currentFocusBlock = state.currentPage.blocks?.find((item) => item.focus);
    setCurrentBlock(currentFocusBlock ?? ({} as VisualEditorBlockData));
  };

  /** 当前正在编辑的页面键。优先认对象本身，不认可能过期的 page.path。 */
  const currentPageKey = () => pageStorageKey(state.jsonData.pages, state.currentPage, route.path);

  // 设置当前被操作的组件
  const setCurrentBlock = (block: VisualEditorBlockData) => {
    state.currentBlock = block;
  };

  // 更新pages下面的blocks
  const updatePageBlock = (path = '', blocks: VisualEditorBlockData[] = []) => {
    state.jsonData.pages[path].blocks = blocks;
  };

  /**
   * @description 新建API接口请求
   */
  const incrementFetchApi = (api: FetchApiItem) => {
    state.jsonData.actions.fetch.apis.push(api);
  };

  /**
   * @description 删除某个API接口
   */
  const deleteFetchApi = (key: string) => {
    const index = state.jsonData.actions.fetch.apis.findIndex((item) => item.key == key);
    if (index !== -1) {
      state.jsonData.actions.fetch.apis.splice(index, 1);
    }
  };

  /**
   * @description 更新某个接口或者批量更新接口
   * @param {FetchApiItem | FetchApiItem[]} api 接口
   * @param {boolean} isCover 是否覆盖全部接口
   */
  const updateFetchApi = (api: FetchApiItem | FetchApiItem[], isCover = false) => {
    const fetch = state.jsonData.actions.fetch;
    const apis = Array.isArray(api) ? api : [api];
    if (isCover) {
      fetch.apis = apis;
    } else {
      apis.forEach((apiItem) => {
        const target = fetch.apis.find((item) => item.key == apiItem.key);
        if (target) Object.assign(target, apiItem);
      });
    }
  };

  /**
   * @description 新增模型
   */
  const incrementModel = (model: VisualEditorModel) => {
    state.jsonData.models.push(model);
  };

  /**
   * @description 删除某个模型
   */
  const deleteModel = (key: string) => {
    const index = state.jsonData.models.findIndex((item) => item.key == key);
    if (index !== -1) {
      state.jsonData.models.splice(index, 1);
    }
  };

  /**
   * @param { VisualEditorModel | VisualEditorModel[]} model 模型项或模型数组
   * @param {boolean} isCover 是否覆盖所有模型
   * @description 更新某个模型
   */
  const updateModel = (model: VisualEditorModel | VisualEditorModel[], isCover = false) => {
    const jsonData = state.jsonData;
    const models = Array.isArray(model) ? model : [model];
    if (isCover) {
      jsonData.models = models;
    } else {
      models.forEach((modelItem) => {
        const index = jsonData.models.findIndex((item) => item.key == modelItem.key);
        if (index !== -1) {
          state.jsonData.models.splice(index, 1, modelItem);
        }
      });
    }
  };

  const replaceProject = (data: VisualEditorModelValue | string) => {
    const selectedVid = state.currentBlock?._vid;
    const next = ensureProject(typeof data === 'string' ? JSON.parse(data) : data);
    state.jsonData.pages = next.pages;
    state.jsonData.models = next.models;
    state.jsonData.actions = next.actions;
    const path = state.jsonData.pages[route.path]
      ? route.path
      : Object.keys(state.jsonData.pages)[0];
    setCurrentPage(path || '/');
    // 树被整份替换后，属性面板要改到新对象上，否则输入会写进已经脱离页面的旧组件。
    const rebound = findBlockByVid(state.currentPage?.blocks || [], selectedVid);
    if (rebound) {
      selectBlockInTree(state.currentPage.blocks, rebound);
      state.currentBlock = rebound;
    }
  };

  // 使用自定义 JSON 覆盖整个项目，保持同一个响应式对象，撤销和注入都还能拿到它。
  const overrideProject = (data: VisualEditorModelValue | string) => {
    replaceProject(data);
  };

  const sameSnapshot = (left: VisualEditorModelValue, right: VisualEditorModelValue) =>
    JSON.stringify(left) === JSON.stringify(right);
  const history = ref(createHistory(cloneDeep(state.jsonData)));
  let historyTimer = 0;
  let applyingHistory = false;
  const flushHistory = () => {
    if (applyingHistory) return;
    window.clearTimeout(historyTimer);
    history.value = commitHistory(history.value, cloneDeep(state.jsonData), sameSnapshot);
  };
  const scheduleHistory = () => {
    if (applyingHistory) return;
    window.clearTimeout(historyTimer);
    historyTimer = window.setTimeout(flushHistory, 250);
  };
  watch(() => state.jsonData, scheduleHistory, { deep: true });

  const applySnapshot = (snapshot: VisualEditorModelValue) => {
    applyingHistory = true;
    replaceProject(cloneDeep(snapshot));
    // 等这次替换触发的深度监听过去，再允许记录新的历史。
    queueMicrotask(() => {
      applyingHistory = false;
    });
  };

  const undo = () => {
    // 先记下输入框里还没过防抖的修改，撤销才撤得掉这一次属性编辑。
    flushHistory();
    const next = undoHistory(history.value);
    if (next === history.value) return false;
    history.value = next;
    applySnapshot(history.value.present);
    return true;
  };
  const redo = () => {
    flushHistory();
    const next = redoHistory(history.value);
    if (next === history.value) return false;
    history.value = next;
    applySnapshot(history.value.present);
    return true;
  };

  const selectBlock = (block: VisualEditorBlockData) => {
    if (!state.currentPage) return;
    selectBlockInTree(state.currentPage.blocks, block);
    state.currentBlock = block;
  };

  const removeBlock = (vid: string) => {
    if (!state.currentPage) return;
    removeBlockFromTree(state.currentPage.blocks, vid);
    if (state.currentBlock?._vid === vid) state.currentBlock = {} as VisualEditorBlockData;
  };

  const duplicatePage = (sourcePath?: string) => {
    const key = sourcePath ? getPrefixPath(sourcePath) : currentPageKey();
    const source = key ? state.jsonData.pages[key] : undefined;
    if (!source || !key) return '';
    const copy = cloneDeep(source);
    const path = nextCopyPath(state.jsonData.pages, key);
    copy.path = path;
    copy.title = `${source.title || '页面'} 副本`;
    copy.isDefault = false;
    regenerateBlockVids(copy.blocks || []);
    state.jsonData.pages[path] = copy;
    return path;
  };

  const clearCurrentPage = () => {
    if (!state.currentPage) return;
    state.currentPage.blocks = [];
    state.currentBlock = {} as VisualEditorBlockData;
  };

  const insertBlocks = (blocks: VisualEditorBlockData[]) => {
    if (!state.currentPage) return;
    state.currentPage.blocks.push(...blocks);
    if (blocks[0]) selectBlock(blocks[0]);
  };

  const saveChanges = () => saveProject(cloneDeep(state.jsonData));

  const localUpdatedAt = () => readStoredUpdatedAt(localStorage.getItem(projectStorageKey));

  return {
    visualConfig,
    jsonData: readonly(state.jsonData), // 保护JSONData避免直接修改
    currentPage: computed(() => state.currentPage),
    currentPagePath: computed(() => currentPageKey()),
    currentBlock: computed(() => state.currentBlock),
    overrideProject,
    incrementFetchApi,
    deleteFetchApi,
    updateFetchApi,
    incrementModel,
    deleteModel,
    updateModel,
    setCurrentPage,
    setCurrentBlock,
    updatePage,
    incrementPage,
    deletePage,
    updatePageBlock,
    saveChanges,
    undo,
    redo,
    canUndo: computed(() => canUndo(history.value)),
    canRedo: computed(() => canRedo(history.value)),
    selectBlock,
    removeBlock,
    duplicatePage,
    clearCurrentPage,
    insertBlocks,
    localUpdatedAt,
  };
};

export const useVisualData = () => inject<ReturnType<typeof initVisualData>>(injectKey)!;

/**
 * 实体的字段数据类型
 */
export const fieldTypes = [
  {
    label: '字符串',
    value: 'string',
  },
  {
    label: '数字',
    value: 'number',
  },
  {
    label: '数组',
    value: 'array',
  },
  {
    label: '布尔值',
    value: 'boolean',
  },
];
