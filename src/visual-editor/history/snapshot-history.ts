export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
  limit: number;
}

/** 创建一份操作历史。present 是当前快照，撤销只回到 past。 */
export function createHistory<T>(initial: T, limit = 50): HistoryState<T> {
  return { past: [], present: initial, future: [], limit };
}

/**
 * 记录一次新的快照。
 * 与当前快照相同则忽略，避免输入法或深度监听把同一次修改记成多步。
 */
export function commitHistory<T>(
  history: HistoryState<T>,
  next: T,
  equals: (left: T, right: T) => boolean = Object.is,
): HistoryState<T> {
  if (equals(history.present, next)) return history;
  const past = [...history.past, history.present].slice(-history.limit);
  return { ...history, past, present: next, future: [] };
}

export function undoHistory<T>(history: HistoryState<T>): HistoryState<T> {
  const previous = history.past.at(-1);
  if (previous === undefined) return history;
  return {
    ...history,
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
}

export function redoHistory<T>(history: HistoryState<T>): HistoryState<T> {
  const next = history.future[0];
  if (next === undefined) return history;
  return {
    ...history,
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
  };
}

export const canUndo = <T>(history: HistoryState<T>) => history.past.length > 0;
export const canRedo = <T>(history: HistoryState<T>) => history.future.length > 0;
