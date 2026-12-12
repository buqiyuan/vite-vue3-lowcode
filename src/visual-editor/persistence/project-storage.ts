import Dexie, { type Table } from 'dexie';
import type { VisualEditorModelValue } from '@/visual-editor/visual-editor.utils';
import { CacheEnum } from '@/enums';

export const projectStorageKey = CacheEnum.PAGE_DATA_KEY;
const projectId = 'default';

export interface StoredProject {
  id: string;
  updatedAt: number;
  data: VisualEditorModelValue;
}

class LowcodeDatabase extends Dexie {
  projects!: Table<StoredProject, string>;

  constructor() {
    super('vite-vue3-lowcode');
    this.version(1).stores({
      projects: 'id, updatedAt',
    });
  }
}

const database = new LowcodeDatabase();

/** 兼容旧版本直接把页面 JSON 丢进 localStorage 的数据。 */
export function readStoredProject(raw: string | null): VisualEditorModelValue | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as VisualEditorModelValue & { data?: VisualEditorModelValue };
    if (parsed?.data?.pages) return parsed.data;
    if (parsed?.pages) return parsed;
  } catch {
    return null;
  }
  return null;
}

export function readStoredUpdatedAt(raw: string | null) {
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw) as { updatedAt?: number };
    return typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0;
  } catch {
    return 0;
  }
}

/** 同步读本地缓存，给编辑器首屏用。IndexedDB 里更新的版本由 hydrateProject 再补上。 */
export function readLocalProject() {
  return (
    readStoredProject(localStorage.getItem(projectStorageKey)) ??
    readStoredProject(sessionStorage.getItem(projectStorageKey))
  );
}

/**
 * 同时写入 localStorage、sessionStorage 和 IndexedDB。
 * 预览页读 localStorage；IndexedDB 用来在缓存被清掉后把项目找回来。
 */
export async function saveProject(data: VisualEditorModelValue) {
  const record: StoredProject = {
    id: projectId,
    updatedAt: Date.now(),
    data,
  };
  const raw = JSON.stringify(record);
  localStorage.setItem(projectStorageKey, raw);
  sessionStorage.setItem(projectStorageKey, raw);
  await database.projects.put(record);
  return record;
}

/** 如果 IndexedDB 比本地缓存新，返回那一份，供启动时恢复。 */
export async function loadNewerProject(localUpdatedAt: number) {
  const record = await database.projects.get(projectId);
  if (!record || record.updatedAt <= localUpdatedAt) return null;
  return record;
}
