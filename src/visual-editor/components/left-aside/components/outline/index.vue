<template>
  <div class="block-outline">
    <p v-if="!tree.length" class="empty">当前页面还没有组件。从左侧拖进画布后，会在这里列出。</p>
    <el-tree
      v-else
      :data="tree"
      node-key="id"
      default-expand-all
      :current-node-key="currentBlock?._vid"
      highlight-current
      @node-click="onSelect"
    />
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { Operation } from '@element-plus/icons-vue';
  import type { VisualEditorBlockData } from '@/visual-editor/visual-editor.utils';
  import { useVisualData } from '@/visual-editor/hooks/useVisualData';
  import { outlineNodeLabel } from '@/visual-editor/runtime/block-tree';

  defineOptions({
    name: 'BlockOutline',
    label: '大纲',
    order: 2,
    icon: Operation,
  });

  const { currentPage, currentBlock, selectBlock } = useVisualData();

  const slotEntries = (block: VisualEditorBlockData) => {
    const slots = block.props?.slots || {};
    return Object.entries(slots)
      .flatMap(([key, slot]) => {
        const children = (slot as { children?: VisualEditorBlockData[] })?.children;
        return Array.isArray(children) ? [{ key, children }] : [];
      })
      .map((slot, index) => ({ ...slot, index }));
  };

  const toTree = (blocks: VisualEditorBlockData[] = [], slotKey?: string, slotIndex = 0) =>
    blocks.map((block) => ({
      id: block._vid,
      label: outlineNodeLabel(block, slotKey, slotIndex),
      block,
      children: slotEntries(block).flatMap((slot) => toTree(slot.children, slot.key, slot.index)),
    }));

  const tree = computed(() => toTree(currentPage.value?.blocks || []));

  const onSelect = (node: { block: VisualEditorBlockData }) => {
    selectBlock(node.block);
  };
</script>

<style scoped>
  .block-outline {
    padding: 8px;
  }

  .empty {
    margin: 16px 12px;
    font-size: 13px;
    line-height: 1.6;
    color: #3f4854;
  }

  .block-outline :deep(.el-tree),
  .block-outline :deep(.el-tree-node),
  .block-outline :deep(.el-tree-node__content),
  .block-outline :deep(.el-tree-node__children) {
    border: none;
    outline: none;
    box-shadow: none;
  }
</style>
