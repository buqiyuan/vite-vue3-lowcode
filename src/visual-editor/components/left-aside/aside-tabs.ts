import { ref } from 'vue';

/** 工具栏「模板」等入口用来点开左侧某一栏。seq 每次加一，否则连续点同一个页签不会再触发。 */
export const asideTabRequest = ref({ name: '', seq: 0 });

/** 请求左侧栏切到指定页签。页签不存在时由侧栏自己忽略。 */
export function openAsideTab(name: string) {
  asideTabRequest.value = { name, seq: asideTabRequest.value.seq + 1 };
}

export type AsideTabSource = {
  label?: string;
  icon?: unknown;
  order?: number;
};

export type AsideTab = {
  label?: string;
  icon?: unknown;
  name: string;
  order?: number;
  comp: AsideTabSource;
};

/**
 * 把侧栏模块整理成页签。
 *
 * 目录扫描失败时会拿到空表。这里返回空数组，调用方不要再读 `tabs[0]`，
 * 否则 setup 抛错，`<el-aside>` 只会留下一个注释节点。
 */
export function buildAsideTabs(components: Record<string, AsideTabSource> | null | undefined) {
  return Object.entries(components || {})
    .filter((entry): entry is [string, AsideTabSource] => !!entry[1])
    .map(([name, component]) => {
      const { label, icon, order } = component;
      return { label, icon, name, order, comp: component };
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** 默认打开第一项。一项都没有时返回空字符串，而不是抛错。 */
export function initialAsideTab(tabs: { name: string }[]) {
  return tabs[0]?.name ?? '';
}
