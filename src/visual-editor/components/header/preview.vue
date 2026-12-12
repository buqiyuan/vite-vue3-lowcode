<template>
  <el-dialog
    v-model="dialogVisible"
    class="h5-preview"
    body-class="h5-preview-body"
    append-to-body
    :show-close="false"
    width="360px"
  >
    <iframe
      v-if="dialogVisible"
      :style="{ width: '100%', height: '100%' }"
      :src="previewUrl"
      frameborder="0"
      scrolling="auto"
    ></iframe>
  </el-dialog>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { useVModel } from '@vueuse/core';
  import { BASE_URL } from '@/visual-editor/utils';
  import { buildPreviewHref } from '@/visual-editor/runtime/pages';
  import { useVisualData } from '@/visual-editor/hooks/useVisualData';

  defineOptions({
    name: 'Preview',
  });

  const props = defineProps({
    visible: {
      type: Boolean,
      default: false,
    },
  });
  const emits = defineEmits(['update:visible']);

  const dialogVisible = useVModel(props, 'visible', emits);
  const { currentPagePath } = useVisualData();
  // 跟工具栏「预览」用同一条路径，避免弹层 iframe 仍停在首页。
  const previewUrl = computed(() => {
    const href = buildPreviewHref(location.origin, BASE_URL, currentPagePath.value || '/');
    // embed=1 时预览页不再套自己的顶栏和手机框，避免弹层里套两层。
    return href.replace('/preview/#', '/preview/?embed=1#').replace(location.origin, '');
  });
</script>

<style lang="scss">
  .el-dialog.h5-preview {
    overflow: hidden;

    .el-dialog__header {
      display: none;
    }
  }

  .el-dialog__body.h5-preview-body {
    width: 360px;
    height: 640px;
    max-height: none;
    padding: 0;
    overflow: hidden;
  }

  .h5-preview {
    .simulator {
      padding-right: 0;

      &::-webkit-scrollbar {
        width: 0;
      }
    }
  }
</style>
