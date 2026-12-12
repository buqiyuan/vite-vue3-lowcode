import { describe, expect, it } from 'vite-plus/test';
import {
  buildPreviewHref,
  nextCopyPath,
  normalizePagePath,
  pageStorageKey,
} from '@/visual-editor/runtime/pages';

describe('页面路径', () => {
  it('正在编辑的页面按对象身份取值，不看可能停在首页的 path 字段', () => {
    const home = { title: '首页', path: '/' };
    const qa = { title: 'QA测试页', path: '/' };
    const pages = { '/': home, '/qa-test': qa, '/yanshou-b': { title: '验收页B', path: '/' } };
    expect(pageStorageKey(pages, qa, '/')).toBe('/qa-test');
    expect(pageStorageKey(pages, home, '/qa-test')).toBe('/');
    expect(pageStorageKey(pages, undefined, '/yanshou-b')).toBe('/yanshou-b');
  });

  it('副本路径跟来源页走，并且不会撞上已经存在的副本', () => {
    const pages = { '/': {}, '/copy': {}, '/qa-test': {} };
    expect(nextCopyPath(pages, '/')).toBe('/copy-2');
    expect(nextCopyPath(pages, '/qa-test')).toBe('/qa-test-copy');
    expect(nextCopyPath({ ...pages, '/qa-test-copy': {} }, '/qa-test')).toBe('/qa-test-copy-2');
    expect(normalizePagePath('qa-test/')).toBe('/qa-test');
  });

  it('预览地址带上当前页，而不是总打开首页', () => {
    expect(buildPreviewHref('https://example.com', '/', '/qa-test')).toBe(
      'https://example.com/preview/#/qa-test',
    );
    expect(buildPreviewHref('https://example.com', '/vite-vue3-lowcode/', 'yanshou-b')).toBe(
      'https://example.com/vite-vue3-lowcode/preview/#/yanshou-b',
    );
  });
});
