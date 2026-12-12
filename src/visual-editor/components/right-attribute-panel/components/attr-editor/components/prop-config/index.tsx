/*
 * @Author: 卜启缘
 * @Date: 2021-07-11 17:53:54
 * @LastEditTime: 2022-07-02 22:58:55
 * @LastEditors: 卜启缘
 * @Description: 组件属性配置
 * @FilePath: /vite-vue3-lowcode/src/visual-editor/components/right-attribute-panel/components/attr-editor/components/prop-config/index.tsx
 */

import { computed, defineComponent, PropType } from 'vue';
import {
  ElColorPicker,
  ElInput,
  ElOption,
  ElSelect,
  ElSwitch,
  ElCascader,
  ElInputNumber,
  ElFormItem,
  ElTooltip,
  ElIcon,
} from 'element-plus';
import { cloneDeep } from 'lodash-es';
import { Warning } from '@element-plus/icons-vue';
import { TablePropEditor, CrossSortableOptionsEditor } from '../../components';
import { useDotProp } from '@/visual-editor/hooks/useDotProp';
import { findBlockByVid } from '@/visual-editor/runtime/block-tree';
import { VisualEditorProps, VisualEditorPropsType } from '@/visual-editor/visual-editor.props';
import { useVisualData } from '@/visual-editor/hooks/useVisualData';
import { VisualEditorBlockData, VisualEditorComponent } from '@/visual-editor/visual-editor.utils';

export const PropConfig = defineComponent({
  props: {
    component: {
      type: Object as PropType<VisualEditorComponent>,
      default: () => ({}),
    },
    block: {
      type: Object as PropType<VisualEditorBlockData>,
      default: () => ({}),
    },
  },
  setup(props) {
    const { jsonData, currentPage } = useVisualData();
    /**
     * @description 模型集合
     */
    const models = computed(() => cloneDeep(jsonData.models));

    // 属性面板拿到的 block 可能是撤销前的旧对象，写入前按 _vid 找回当前页面里的那一个。
    const resolveBlock = () =>
      findBlockByVid(currentPage.value?.blocks || [], props.block?._vid) ?? props.block;

    /**
     * 单行输入框内宽大约 224px。占位更长时改成换行显示，避免末尾被省略。
     * 按 14px 字号粗算：汉字 14px，英文约 8px。
     */
    const placeholderNeedsWrap = (text: string) => {
      let width = 0;
      for (const ch of text) {
        const code = ch.codePointAt(0) ?? 0;
        width += code > 0xff ? 14 : 8;
      }
      return width > 220;
    };

    const renderPropItem = (propName: string, propConfig: VisualEditorProps) => {
      const { propObj, prop } = useDotProp(resolveBlock().props, propName);

      propObj[prop] ??= propConfig.defaultValue;

      return {
        [VisualEditorPropsType.input]: () => {
          if (!Object.is(propObj[prop], undefined) && !Object.is(propObj[prop], null)) {
            propObj[prop] = `${propObj[prop]}`;
          }
          const placeholder = `${propConfig.tips || propConfig.label || ''}`;
          const wrap = !propObj[prop] && placeholderNeedsWrap(placeholder);
          return (
            <div class={wrap ? 'attr-prop-input is-wrapped' : 'attr-prop-input'}>
              <ElInput v-model={propObj[prop]} placeholder={wrap ? '' : placeholder} />
              {wrap ? <span class="attr-prop-input__placeholder">{placeholder}</span> : null}
            </div>
          );
        },
        [VisualEditorPropsType.inputNumber]: () => {
          const parseRes = parseFloat(propObj[prop]);
          propObj[prop] = Number.isNaN(parseRes) ? 0 : parseRes;
          return <ElInputNumber v-model={propObj[prop]} />;
        },
        [VisualEditorPropsType.switch]: () => <ElSwitch v-model={propObj[prop]} />,
        [VisualEditorPropsType.color]: () => <ElColorPicker v-model={propObj[prop]} />,
        [VisualEditorPropsType.crossSortable]: () => (
          <CrossSortableOptionsEditor
            v-model={propObj[prop]}
            multiple={propConfig.multiple}
            showItemPropsConfig={propConfig.showItemPropsConfig}
          />
        ),
        [VisualEditorPropsType.select]: () => (
          <ElSelect
            modelValue={propObj[prop]}
            onUpdate:modelValue={(val) => {
              propObj[prop] = val && typeof val === 'object' ? cloneDeep(val) : val;
            }}
            valueKey={'value'}
            multiple={propConfig.multiple}
          >
            {propConfig.options?.map((opt) => (
              <ElOption label={opt.label} style={{ fontFamily: opt.value }} value={opt.value} />
            ))}
          </ElSelect>
        ),
        [VisualEditorPropsType.table]: () => (
          <TablePropEditor v-model={propObj[prop]} propConfig={propConfig} />
        ),
        [VisualEditorPropsType.modelBind]: () => (
          <ElCascader
            clearable={true}
            props={{
              checkStrictly: true,
              children: 'entitys',
              label: 'name',
              value: 'key',
              expandTrigger: 'hover',
            }}
            placeholder="请选择绑定的请求数据"
            v-model={propObj[prop]}
            options={[...models.value]}
          ></ElCascader>
        ),
      }[propConfig.type]();
    };

    return () => {
      return Object.entries(props.component.props ?? {}).map(([propName, propConfig]) => (
        <>
          <ElFormItem
            key={props.block._vid + propName}
            style={
              propConfig.labelPosition == 'top'
                ? {
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                  }
                : {}
            }
          >
            {{
              label: () => (
                <>
                  {propConfig.tips && (
                    <ElTooltip
                      placement="left-start"
                      popper-class="max-w-200px"
                      content={propConfig.tips}
                    >
                      <div>
                        <ElIcon>
                          <Warning />
                        </ElIcon>
                      </div>
                    </ElTooltip>
                  )}
                  {propConfig.label}
                </>
              ),
              default: () => renderPropItem(propName, propConfig),
            }}
          </ElFormItem>
        </>
      ));
    };
  },
});
