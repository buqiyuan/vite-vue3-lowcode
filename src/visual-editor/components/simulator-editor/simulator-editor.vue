<template>
  <div class="simulator-container">
    <div class="simulator-editor">
      <div class="simulator-editor-content">
        <p v-if="!currentPage.blocks?.length" class="canvas-empty">
          从左侧拖入组件，或点顶部「模板」放入登录表单
        </p>
        <DraggableTransitionGroup
          v-model:drag="drag"
          v-model="currentPage.blocks"
          class="!min-h-680px"
          draggable=".item-drag"
        >
          <template #item="{ element: outElement }">
            <div
              class="list-group-item"
              :data-label="outElement.label"
              :class="{
                focus: outElement.focus,
                focusWithChild: outElement.focusWithChild,
                drag,
                ['has-slot']: !!Object.keys(outElement.props.slots || {}).length,
              }"
              @contextmenu.stop.prevent="onContextmenuBlock($event, outElement)"
              @mousedown="selectComp(outElement)"
            >
              <comp-render
                :key="outElement._vid"
                :element="outElement"
                :style="{
                  pointerEvents: Object.keys(outElement.props?.slots || {}).length
                    ? 'auto'
                    : 'none',
                }"
              >
                <template
                  v-for="(value, slotKey) in outElement.props?.slots"
                  :key="slotKey"
                  #[slotKey]
                >
                  <SlotItem
                    v-model:children="value.children"
                    v-model:drag="drag"
                    :slot-key="slotKey"
                    :on-contextmenu-block="onContextmenuBlock"
                    :select-comp="selectComp"
                    :delete-comp="deleteComp"
                  />
                </template>
              </comp-render>
            </div>
          </template>
        </DraggableTransitionGroup>
      </div>
    </div>
  </div>
</template>

<script lang="tsx" setup>
  import { ref, watchEffect } from 'vue';
  import { cloneDeep } from 'lodash-es';
  import DraggableTransitionGroup from './draggable-transition-group.vue';
  import CompRender from './comp-render';
  import SlotItem from './slot-item.vue';
  import type { VisualEditorBlockData } from '@/visual-editor/visual-editor.utils';
  import { $$dropdown, DropdownOption } from '@/visual-editor/utils/dropdown-service';
  import MonacoEditor from '@/visual-editor/components/common/monaco-editor/MonacoEditor';
  import { useGlobalProperties } from '@/hooks/useGlobalProperties';
  import { useVisualData } from '@/visual-editor/hooks/useVisualData';
  import { useModal } from '@/visual-editor/hooks/useModal';
  import { generateNanoid } from '@/visual-editor/utils';

  defineOptions({
    name: 'SimulatorEditor',
  });

  const { currentPage, selectBlock, removeBlock } = useVisualData();

  const { globalProperties } = useGlobalProperties();

  const drag = ref(false);

  /**
   * @description 操作当前页面样式表
   */
  watchEffect(() => {
    const { bgImage, bgColor } = currentPage.value.config;
    const bodyStyleStr = `
      .simulator-editor-content {
        background-color: ${bgColor};
        background-image: url(${bgImage});
      }`;
    const styleSheets = document.styleSheets[0];
    const firstCssRule = document.styleSheets[0].cssRules[0];
    const isExistContent = firstCssRule.cssText.includes('.simulator-editor-content');
    if (isExistContent) {
      styleSheets.deleteRule(0);
    }
    styleSheets.insertRule(bodyStyleStr);
  });

  // 选择要操作的组件
  const selectComp = (element: VisualEditorBlockData) => {
    selectBlock(element);
  };

  /**
   * 删除组件
   */
  const deleteComp = (block: VisualEditorBlockData, _parentBlocks = currentPage.value.blocks) => {
    delete globalProperties.$$refs[block._vid];
    removeBlock(block._vid);
  };

  const onContextmenuBlock = (
    e: MouseEvent,
    block: VisualEditorBlockData,
    parentBlocks = currentPage.value.blocks,
  ) => {
    $$dropdown({
      reference: e,
      content: () => (
        <>
          <DropdownOption
            label="复制节点"
            icon="el-icon-document-copy"
            {...{
              onClick: () => {
                const index = parentBlocks.findIndex((item) => item._vid == block._vid);
                if (index != -1) {
                  const setBlockVid = (block: VisualEditorBlockData) => {
                    block._vid = `vid_${generateNanoid()}`;
                    block.focus = false;
                    const slots = block?.props?.slots || {};
                    const slotKeys = Object.keys(slots);
                    if (slotKeys.length) {
                      slotKeys.forEach((slotKey) => {
                        slots[slotKey]?.children?.forEach((child) => setBlockVid(child));
                      });
                    }
                  };
                  const blockCopy = cloneDeep(parentBlocks[index]);
                  setBlockVid(blockCopy);
                  parentBlocks.splice(index + 1, 0, blockCopy);
                }
              },
            }}
          />
          <DropdownOption
            label="查看节点"
            icon="el-icon-view"
            {...{
              onClick: () =>
                useModal({
                  title: '节点信息',
                  footer: null,
                  props: {
                    width: 600,
                  },
                  content: () => (
                    <MonacoEditor
                      code={JSON.stringify(block)}
                      layout={{ width: 530, height: 600 }}
                      vid={block._vid}
                    />
                  ),
                }),
            }}
          />
          <DropdownOption
            label="删除节点"
            icon="el-icon-delete"
            {...{
              onClick: () => deleteComp(block, parentBlocks),
            }}
          />
        </>
      ),
    });
  };
</script>
<style lang="scss" scoped>
  @import './func.scss';

  .simulator-container {
    display: flex;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    /* 与属性栏同宽。主区域左右已有 12px 内边距，再留出栏宽后，手机内容中心对齐左栏右缘和属性栏左缘的中点。 */
    padding-right: var(--attr-panel-width, 442px);
    align-items: center;
    justify-content: center;

    @media (max-width: 1114px) {
      padding-right: 0;
    }
  }

  .simulator-editor {
    width: 660px;
    height: 740px;
    min-width: 660px;
    padding: 60px 150px 0;
    overflow: hidden auto;
    background: #fafafa;
    border-radius: 5px;
    box-sizing: border-box;
    background-clip: content-box;
    contain: layout;

    &::-webkit-scrollbar {
      width: 0;
    }

    &-content {
      position: relative;
      min-height: 100%;
      transform: translate(0);
      box-shadow: 0 8px 12px #ebedf0;
    }

    .canvas-empty {
      position: absolute;
      top: 72px;
      right: 16px;
      left: 16px;
      z-index: 1;
      margin: 0;
      font-size: 14px;
      line-height: 1.6;
      color: #4b5563;
      text-align: center;
      pointer-events: none;
    }
  }

  .list-group-item {
    position: relative;
    padding: 3px;
    cursor: move;

    > div {
      position: relative;
    }

    &.focus {
      @include showComponentBorder;
    }

    &.drag::after {
      display: none;
    }

    &:not(.has-slot) {
      content: '';
    }

    &.focusWithChild {
      @include showContainerBorder;
    }

    i {
      cursor: pointer;
    }
  }
</style>
