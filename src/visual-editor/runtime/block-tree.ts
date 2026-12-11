import type { VisualEditorBlockData } from '@/visual-editor/visual-editor.utils';
import { generateNanoid } from '@/visual-editor/utils';

/** 大纲里嵌套组件的位置说明。布局列用「第N列」，避免每个按钮都只显示「按钮」。 */
export function outlineSlotHint(slotKey: string, index: number) {
  if (/^slot\d+$/.test(slotKey)) return `第${index + 1}列`;
  if (slotKey === 'default') return '内容';
  return slotKey;
}

/** 根节点只用组件名；插槽里的节点带上所在列，方便区分。 */
export function outlineNodeLabel(block: VisualEditorBlockData, slotKey?: string, slotIndex = 0) {
  const name = block.label || block.componentKey || '组件';
  if (!slotKey) return name;
  return `${name} · ${outlineSlotHint(slotKey, slotIndex)}`;
}

export function slotChildrenOf(block: VisualEditorBlockData): VisualEditorBlockData[][] {
  const slots = block.props?.slots || {};
  return Object.values(slots)
    .map((slot) => (slot as { children?: VisualEditorBlockData[] })?.children)
    .filter((children): children is VisualEditorBlockData[] => Array.isArray(children));
}

/** 在当前页面里按 _vid 找组件。撤销替换整棵树之后，要用它重新绑定选中项。 */
export function findBlockByVid(blocks: VisualEditorBlockData[] = [], vid?: string) {
  if (!vid) return undefined;
  return findBlockPath(blocks, vid).at(-1);
}

/** 从根到目标节点的路径，包含目标自己。找不到时返回空数组。 */
export function findBlockPath(
  blocks: VisualEditorBlockData[] = [],
  vid: string,
  path: VisualEditorBlockData[] = [],
): VisualEditorBlockData[] {
  for (const block of blocks) {
    const nextPath = path.concat(block);
    if (block._vid === vid) return nextPath;
    for (const children of slotChildrenOf(block)) {
      const found = findBlockPath(children, vid, nextPath);
      if (found.length) return found;
    }
  }
  return [];
}

/**
 * 选中一个组件，并给祖先打上 focusWithChild。
 * 画布和大纲共用这一套标记，避免两处选中态不一致。
 */
export function selectBlockInTree(blocks: VisualEditorBlockData[], target: VisualEditorBlockData) {
  const visit = (list: VisualEditorBlockData[]) => {
    list.forEach((block) => {
      block.focus = block._vid === target._vid;
      block.focusWithChild = false;
      slotChildrenOf(block).forEach(visit);
    });
  };
  visit(blocks);
  const path = findBlockPath(blocks, target._vid);
  path.forEach((block) => {
    block.focusWithChild = block._vid !== target._vid;
  });
  target.focus = true;
  target.focusWithChild = false;
}

export function removeBlockFromTree(blocks: VisualEditorBlockData[], vid: string) {
  const index = blocks.findIndex((block) => block._vid === vid);
  if (index !== -1) {
    blocks.splice(index, 1);
    return true;
  }
  return blocks.some((block) =>
    slotChildrenOf(block).some((children) => removeBlockFromTree(children, vid)),
  );
}

/** 复制页面或节点时换掉全部 _vid，避免画布上出现两个相同标识。 */
export function regenerateBlockVids(blocks: VisualEditorBlockData[]) {
  blocks.forEach((block) => {
    block._vid = `vid_${generateNanoid()}`;
    block.focus = false;
    block.focusWithChild = false;
    slotChildrenOf(block).forEach(regenerateBlockVids);
  });
}
