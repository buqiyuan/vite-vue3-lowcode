import type { Component } from 'vue';

type AsideComponent = Component & {
  name?: string;
  label?: string;
  order?: number;
  icon?: Component;
};

const modules = import.meta.glob<{ default: AsideComponent }>('./*/index.(tsx|vue)', {
  eager: true,
});

const components: Record<string, AsideComponent> = {};

console.log(modules, '起航');

for (const path in modules) {
  const comp = modules[path].default;
  components[comp.name || path.split('/')[1]] = comp;
}
console.log('left-aside components:', components);

export default components;
