import type { DefineComponent } from 'vue';

/**
 * vuedraggable 4.1 自带的类型只声明了很少几个 prop。
 * 组件实际会把 Sortable 的属性和事件继续往下传，这里按运行时行为补齐类型。
 */
declare const draggable: DefineComponent<Record<string, any>>;

export default draggable;
