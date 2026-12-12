import { describe, expect, it } from 'vite-plus/test';
import {
  canRedo,
  canUndo,
  commitHistory,
  createHistory,
  redoHistory,
  undoHistory,
} from '@/visual-editor/history/snapshot-history';

describe('操作历史', () => {
  it('相同快照不会多记一步', () => {
    const history = commitHistory(
      createHistory({ n: 1 }),
      { n: 1 },
      (left, right) => left.n === right.n,
    );
    expect(canUndo(history)).toBe(false);
  });

  it('可以撤销并重做', () => {
    const first = createHistory('a');
    const second = commitHistory(first, 'b');
    const third = commitHistory(second, 'c');
    const undone = undoHistory(third);
    expect(undone.present).toBe('b');
    expect(canRedo(undone)).toBe(true);
    expect(redoHistory(undone).present).toBe('c');
    expect(undoHistory(undoHistory(undone)).present).toBe('a');
  });
});
