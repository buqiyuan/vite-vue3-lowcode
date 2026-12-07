import { describe, expect, it } from 'vite-plus/test';
import { buildAsideTabs, initialAsideTab } from '@/visual-editor/components/left-aside/aside-tabs';

describe('左侧栏页签', () => {
  it('空模块表不会在初始化时读到 undefined', () => {
    const tabs = buildAsideTabs({});
    expect(tabs).toEqual([]);
    expect(initialAsideTab(tabs)).toBe('');
    expect(initialAsideTab(buildAsideTabs(undefined))).toBe('');
  });

  it('按 order 排序，缺省当作 0', () => {
    const tabs = buildAsideTabs({
      later: { label: '后', order: 3 },
      first: { label: '先', order: 1 },
      plain: { label: '默认' },
    });
    expect(tabs.map((tab) => tab.name)).toEqual(['plain', 'first', 'later']);
    expect(initialAsideTab(tabs)).toBe('plain');
  });
});
