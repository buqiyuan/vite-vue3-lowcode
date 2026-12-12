<!--
 * @Author: 卜启缘
 * @Date: 2021-06-24 00:35:17
 * @LastEditTime: 2022-07-02 18:26:09
 * @LastEditors: 卜启缘
 * @Description: 左侧边栏
 * @FilePath: /vite-vue3-lowcode/src/visual-editor/components/left-aside/index.vue
-->
<template>
  <div v-if="!tabs.length" class="aside-empty">左侧面板没有加载出来</div>
  <el-tabs v-else v-model="activeName" tab-position="left" class="left-aside">
    <template v-for="tabItem in tabs" :key="tabItem.name">
      <el-tab-pane :name="tabItem.name" lazy>
        <template #label>
          <div class="tab-item">
            <el-icon :size="26"><component :is="tabItem.icon" /></el-icon>
            {{ tabItem.label }}
          </div>
        </template>
        <component :is="tabItem.comp" v-bind="$attrs" />
      </el-tab-pane>
    </template>
  </el-tabs>
</template>

<script lang="ts" setup>
  /**
   * @description 左侧边栏
   */
  import { ref, watch } from 'vue';
  import { asideTabRequest, buildAsideTabs, initialAsideTab } from './aside-tabs';
  import components from './components';

  defineOptions({
    name: 'LeftAside',
  });

  const tabs = buildAsideTabs(components);
  const activeName = ref(initialAsideTab(tabs));

  watch(
    () => asideTabRequest.value.seq,
    () => {
      const name = asideTabRequest.value.name;
      if (name && tabs.some((tab) => tab.name === name)) activeName.value = name;
    },
  );
</script>

<style lang="scss" scoped>
  .aside-empty {
    padding: 16px 12px;
    color: #909399;
    font-size: 13px;
    line-height: 1.5;
  }

  .left-aside {
    height: 100%;
    contain: layout;

    > :deep(.el-tabs__header) {
      margin-right: 0;

      .el-tabs__item {
        height: 80px;
        padding: 20px 16px;

        .tab-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          [class^='el-icon-'] {
            font-size: 20px;
          }
        }
      }
    }

    > :deep(.el-tabs__content) {
      height: 100%;
      overflow-y: auto;
    }
  }
</style>
