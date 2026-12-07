/**
 * 页面在字典里的键才是路由。
 * 新建页面时对象上的 path 曾经一直是默认的 `/`，复制和预览如果读这个字段，就会当成首页。
 */

export function normalizePagePath(path: string) {
  const trimmed = `${path ?? ''}`.trim();
  if (!trimmed || trimmed === '/') return '/';
  const withSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const collapsed = withSlash.replace(/\/{2,}/g, '/');
  return collapsed.length > 1 ? collapsed.replace(/\/+$/, '') : collapsed;
}

/** 用对象身份找到页面真正所在的键，找不到再退回路由。 */
export function pageStorageKey<T extends object>(
  pages: Record<string, T>,
  page: T | null | undefined,
  routePath = '',
) {
  if (page) {
    const matched = Object.keys(pages).find((key) => pages[key] === page);
    if (matched) return matched;
  }
  const route = routePath ? normalizePagePath(routePath) : '';
  if (route && pages[route]) return route;
  return '';
}

/** 按来源页生成不冲突的副本路径。首页得到 /copy，其他页得到 /qa-test-copy。 */
export function nextCopyPath(pages: Record<string, unknown>, sourceKey: string) {
  const key = normalizePagePath(sourceKey);
  const base = key === '/' ? '/copy' : `${key}-copy`;
  if (!pages[base]) return base;
  let index = 2;
  while (pages[`${base}-${index}`]) index += 1;
  return `${base}-${index}`;
}

/** 预览页的 hash 必须带上当前页面路径，不能总是打开首页。 */
export function buildPreviewHref(origin: string, base: string, pagePath: string) {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${origin}${normalizedBase}preview/#${normalizePagePath(pagePath)}`;
}
