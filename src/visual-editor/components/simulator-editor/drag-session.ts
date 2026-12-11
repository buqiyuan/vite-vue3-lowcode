import { ref } from 'vue';

/**
 * 从左侧面板拖进画布时，槽位自己的 draggable 不会进入 start。
 * 用这一份标记让空槽在面板拖拽期间也能亮起来。
 */
export const editorDragging = ref(false);

/** 开始一次组件拖拽。面板和画布都要调用。 */
export function beginEditorDrag() {
  editorDragging.value = true;
}

/** 拖拽结束，空槽高亮跟着关掉。 */
export function endEditorDrag() {
  editorDragging.value = false;
}
