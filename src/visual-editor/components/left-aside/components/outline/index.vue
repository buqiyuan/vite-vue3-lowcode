<template>
  <div class="outline">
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
  import { slotChildrenOf } from '@/visual-editor/runtime/block-tree';

  defineOptions({
    name: 'BlockOutline',
    label: '大纲',
    order: 2,
    icon: Operation,
  });

  const { currentPage, currentBlock, selectBlock } = useVisualData();

  const toTree = (blocks: VisualEditorBlockData[] = []) =>
    blocks.map((block) => ({
      id: block._vid,
      label: block.label || block.componentKey,
      block,
      children: slotChildrenOf(block).flatMap((children) => toTree(children)),
    }));

  const tree = computed(() => toTree(currentPage.value?.blocks || []));

  const onSelect = (node: { block: VisualEditorBlockData }) => {
    selectBlock(node.block);
  };
</script>

<style scoped>
  .outline {
    padding: 8px;
  }

  .empty {
    margin: 16px 12px;
    font-size: 13px;
    line-height: 1.6;
    color: #3f4854;
  }

  .outline :deep(.el-tree),
  .outline :deep(.el-tree-node__content) {
    border: none;
    outline: none;
    box-shadow: none;
  }
</style>
