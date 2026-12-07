import type { Component } from 'vue';

type AsideComponent = Component & {
  name?: string;
  label?: string;
  order?: number;
  icon?: Component;
};

/**
 * 收集左侧栏的页签模块。
 *
 * 生产构建走 Rolldown 的 glob，不会展开 `(tsx|vue)` 这种 extglob。
 * 开发时 tinyglobby 仍能匹配，所以 `vp dev` 侧栏是好的，`vp build` / Vercel 预览里这些文件直接没进包。
 * 拆成两个不含分组语法的 glob，开发和生产才会扫到同一批文件。
 */
const vueModules = import.meta.glob<{ default: AsideComponent }>('./*/index.vue', {
  eager: true,
});
const tsxModules = import.meta.glob<{ default: AsideComponent }>('./*/index.tsx', {
  eager: true,
});

const modules = { ...vueModules, ...tsxModules };

const components: Record<string, AsideComponent> = {};

for (const path in modules) {
  const comp = modules[path].default;
  if (!comp) continue;
  components[comp.name || path.split('/')[1]] = comp;
}

export default components;
