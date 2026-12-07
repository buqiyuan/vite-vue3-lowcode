<template>
  <div class="template-list">
    <p class="hint">
      这里是页面模板。顶部工具栏的「模板」也会打开这一栏。放进画布之后还可以继续拖拽和改属性。
    </p>
    <button
      v-for="item in pageTemplates"
      :key="item.key"
      type="button"
      class="template-card"
      @click="insert(item)"
    >
      <strong>{{ item.title }}</strong>
      <span>{{ item.description }}</span>
    </button>
  </div>
</template>

<script lang="ts" setup>
  import { ElMessage } from 'element-plus';
  import { Goods } from '@element-plus/icons-vue';
  import { pageTemplates } from '@/visual-editor/templates/presets';
  import { useVisualData } from '@/visual-editor/hooks/useVisualData';

  defineOptions({
    name: 'CustomComponent',
    label: '业务组件',
    order: 5,
    icon: Goods,
  });

  const { insertBlocks } = useVisualData();

  const insert = (item: (typeof pageTemplates)[number]) => {
    insertBlocks(item.create());
    ElMessage.success(`已插入${item.title}`);
  };
</script>

<style scoped>
  .template-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 12px;
  }

  .hint {
    margin: 0;
    font-size: 12px;
    line-height: 1.6;
    color: #667085;
  }

  .template-card {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px;
    text-align: left;
    cursor: pointer;
    background: #f8fafc;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
  }

  .template-card strong {
    font-size: 14px;
  }

  .template-card span {
    font-size: 12px;
    color: #667085;
  }

  .template-card:hover {
    border-color: #409eff;
  }
</style>
