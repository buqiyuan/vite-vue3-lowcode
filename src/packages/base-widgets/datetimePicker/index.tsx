import { reactive } from 'vue';
import { DatePicker, Field, PickerGroup, Popup, TimePicker } from 'vant';
import dayjs from 'dayjs';
import { createFieldProps } from './createFieldProps';
import type { VisualEditorComponent } from '@/visual-editor/visual-editor.utils';
import { useGlobalProperties } from '@/hooks/useGlobalProperties';
import {
  createEditorInputNumberProp,
  createEditorInputProp,
  createEditorModelBindProp,
  createEditorSelectProp,
  createEditorSwitchProp,
} from '@/visual-editor/visual-editor.props';

type PickerType = 'date' | 'datetime' | 'year-month' | 'month-day' | 'datehour';

const columnsTypeOf = (type: PickerType) => {
  if (type === 'year-month') return ['year', 'month'] as const;
  if (type === 'month-day') return ['month', 'day'] as const;
  return ['year', 'month', 'day'] as const;
};

/** 把已保存的字符串还原成 Vant 4 选择器使用的分段值。 */
const toDateParts = (value: string | undefined, type: PickerType) => {
  const parsed = value ? dayjs(value) : dayjs();
  const current = parsed.isValid() ? parsed : dayjs();
  if (type === 'year-month') return [current.format('YYYY'), current.format('MM')];
  if (type === 'month-day') return [current.format('MM'), current.format('DD')];
  return [current.format('YYYY'), current.format('MM'), current.format('DD')];
};

const toTimeParts = (value: string | undefined) => {
  const parsed = value ? dayjs(value) : dayjs();
  const current = parsed.isValid() ? parsed : dayjs();
  return [current.format('HH'), current.format('mm'), current.format('ss')];
};

const formatPicked = (
  type: PickerType,
  dateParts: string[],
  timeParts: string[],
  customFormat?: string,
) => {
  let text = '';
  if (type === 'year-month' || type === 'month-day') text = dateParts.join('-');
  else if (type === 'date') text = dateParts.join('-');
  else if (type === 'datehour') text = `${dateParts.join('-')} ${timeParts[0] || '00'}`;
  else text = `${dateParts.join('-')} ${timeParts.join(':')}`;

  if (!customFormat) return text;
  const parsed = dayjs(text);
  return parsed.isValid() ? parsed.format(customFormat) : text;
};

export default {
  key: 'datetimePicker',
  moduleName: 'baseWidgets',
  label: '表单项类型 - 时间选择器',
  preview: () => <Field name="datetimePicker" label="时间选择器" placeholder={'点击选择'}></Field>,
  render: ({ styles, block, props }) => {
    const { registerRef } = useGlobalProperties();
    const state = reactive({
      showPicker: false,
      date: toDateParts(props.modelValue, props.type),
      time: toTimeParts(props.modelValue),
    });

    const openPicker = () => {
      const type = (props.type || 'datetime') as PickerType;
      state.date = toDateParts(props.modelValue, type);
      state.time = toTimeParts(props.modelValue);
      state.showPicker = true;
    };

    const applyValue = () => {
      const type = (props.type || 'datetime') as PickerType;
      props.modelValue = formatPicked(type, state.date, state.time, props.format);
      state.showPicker = false;
    };

    return () => {
      const type = (props.type || 'datetime') as PickerType;
      const withTime = type === 'datetime' || type === 'datehour';
      const pickerProps = {
        title: props.title,
        loading: props.loading,
        'confirm-button-text': props.confirmButtonText,
        'cancel-button-text': props.cancelButtonText,
        'swipe-duration': Number(props.swipeDuration) || 1000,
        'visible-option-num': Number(props.visibleItemCount) || 6,
      };

      return (
        <div style={styles}>
          <Field
            v-model={props.modelValue}
            {...props}
            readonly
            is-link
            onClick={openPicker}
            name={Array.isArray(props.name) ? [...props.name].pop() : props.name}
          />
          <Popup v-model:show={state.showPicker} position={'bottom'} teleport="body">
            {withTime ? (
              <PickerGroup
                title={props.title || '选择时间'}
                tabs={type === 'datehour' ? ['选择日期', '选择小时'] : ['选择日期', '选择时间']}
                onConfirm={applyValue}
                onCancel={() => (state.showPicker = false)}
              >
                <DatePicker
                  ref={(el) => registerRef(el, block._vid)}
                  v-model={state.date}
                  columns-type={[...columnsTypeOf(type)]}
                  {...pickerProps}
                />
                <TimePicker
                  v-model={state.time}
                  columns-type={type === 'datehour' ? ['hour'] : ['hour', 'minute', 'second']}
                  {...pickerProps}
                />
              </PickerGroup>
            ) : (
              <DatePicker
                ref={(el) => registerRef(el, block._vid)}
                v-model={state.date}
                columns-type={[...columnsTypeOf(type)]}
                {...pickerProps}
                onConfirm={applyValue}
                onCancel={() => (state.showPicker = false)}
              />
            )}
          </Popup>
        </div>
      );
    };
  },
  props: {
    modelValue: createEditorInputProp({ label: '默认值' }),
    name: createEditorModelBindProp({ label: '字段绑定', defaultValue: '' }),
    label: createEditorInputProp({ label: '输入框左侧文本', defaultValue: '时间选择器' }),
    title: createEditorInputProp({ label: '顶部栏标题', defaultValue: '选择时间' }),
    type: createEditorSelectProp({
      label: '时间类型',
      options: [
        { label: 'date', value: 'date' },
        { label: 'datetime', value: 'datetime' },
        { label: 'year-month', value: 'year-month' },
        { label: 'month-day', value: 'month-day' },
        { label: 'datehour', value: 'datehour' },
      ],
      defaultValue: 'datetime',
    }),
    format: createEditorInputProp({
      label: '自定义日期格式化值',
      tips: 'YYYY-MM-DD HH:mm:ss',
      defaultValue: '',
    }),
    cancelButtonText: createEditorInputProp({ label: '取消按钮文字' }),
    confirmButtonText: createEditorInputProp({ label: '确认按钮文字' }),
    loading: createEditorSwitchProp({ label: '是否显示加载状态' }),
    swipeDuration: createEditorInputProp({ label: '快速滑动时惯性滚动的时长，单位ms' }),
    visibleItemCount: createEditorInputNumberProp({ label: '可见的选项个数', defaultValue: 6 }),
    placeholder: createEditorInputProp({ label: '占位符', defaultValue: '请选择' }),
    ...createFieldProps(),
  },
  events: [
    { label: '当值变化时触发的事件', value: 'change' },
    { label: '点击完成按钮时触发的事件', value: 'confirm' },
    { label: '点击取消按钮时触发的事件', value: 'cancel' },
  ],
  resize: {
    width: true,
  },
  model: {
    default: '绑定字段',
  },
} as VisualEditorComponent;
