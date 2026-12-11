/*
 * @Author: 卜启缘
 * @Date: 2021-06-01 09:45:21
 * @LastEditTime: 2021-07-03 09:35:21
 * @LastEditors: 卜启缘
 * @Description:
 * @FilePath: \vite-vue3-lowcode\src\packages\container-component\form\compProps.ts
 */

import {
  createEditorInputProp,
  createEditorSelectProp,
  createEditorSwitchProp,
  createEditorTableProp,
} from '@/visual-editor/visual-editor.props';

// 对齐方式
const alignOptions = [
  {
    label: '左对齐',
    value: 'left',
  },
  {
    label: '右对齐',
    value: 'right',
  },
  {
    label: '居中对齐',
    value: 'center',
  },
];

export const compProps = {
  'slots.default.children': createEditorTableProp({
    label: '表单项',
    option: {
      options: [
        { label: '显示值', field: 'label' },
        { label: '绑定值', field: 'value' },
        { label: '备注', field: 'comments' },
      ],
      showKey: 'label',
    },
    defaultValue: [],
  }),
  colon: createEditorSwitchProp({ label: '是否在 label 后面添加冒号' }),
  disabled: createEditorSwitchProp({ label: '禁用输入' }),
  errorMessageAlign: createEditorSelectProp({
    label: '错误对齐',
    defaultValue: 'left',
    options: alignOptions,
  }),
  inputAlign: createEditorSelectProp({
    label: '输入对齐',
    defaultValue: 'left',
    options: alignOptions,
  }),
  labelAlign: createEditorSelectProp({
    label: '标题对齐',
    defaultValue: 'left',
    options: alignOptions,
  }),
  labelWidth: createEditorInputProp({ label: '标题宽度' }),
  readonly: createEditorSwitchProp({ label: '只读' }),
  scrollToError: createEditorSwitchProp({ label: '滚到错误' }),
  showError: createEditorSwitchProp({ label: '错误标红' }),
  showErrorMessage: createEditorSwitchProp({ label: '错误提示' }),
  submitOnEnter: createEditorSwitchProp({ label: '回车提交' }),
  validateFirst: createEditorSwitchProp({ label: '遇错即停' }),
  validateTrigger: createEditorSelectProp({
    label: '校验时机',
    options: [
      { label: '值变化', value: 'onChange' },
      { label: '提交时', value: 'onSubmit' },
      { label: '失焦时', value: 'onBlur' },
    ],
    defaultValue: 'onBlur',
  }),
};
