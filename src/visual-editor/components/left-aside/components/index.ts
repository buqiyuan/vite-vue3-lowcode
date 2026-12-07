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
 * 这里用两个普通路径组成的数组，括号分组语法不要再写回来。
 */
const modules = import.meta.glob<{ default: AsideComponent }>(['./*/index.tsx', './*/index.vue'], {
  eager: true,
});

const components: Record<string, AsideComponent> = {};

for (const path in modules) {
  const comp = modules[path].default;
  if (!comp) continue;
  components[comp.name || path.split('/')[1]] = comp;
}

export default components;
