/**
 * @name: useModal
 * @author: 卜启缘
 * @date: 2021/5/7 15:26
 * @description：useModal
 * @update: 2021/5/7 15:26
 */
import {
  defineComponent,
  reactive,
  createApp,
  PropType,
  getCurrentInstance,
  isVNode,
  VNode,
} from 'vue';
import { ElButton, ElConfigProvider, ElDialog } from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import { isFunction } from '@/visual-editor/utils/is';

interface ModalOptions {
  title?: string;
  footer?: null | (() => JSX.Element);
  /** 弹层主体。只接受渲染函数或 VNode，避免和组件实例类型缠在一起。 */
  content: VNode | (() => JSX.Element);
  onConfirm?: () => void | Promise<unknown>;
  onCancel?: () => void;
  props?: {
    [propName: string]: any;
  };
}

const Modal = defineComponent({
  props: {
    options: {
      type: Object as PropType<ModalOptions>,
      default: () => ({}),
    },
  },
  setup(props) {
    const instance = getCurrentInstance()!;

    const state = reactive<{ options: ModalOptions; visible: boolean }>({
      options: props.options,
      visible: true,
    });

    const methods = {
      service: (options: ModalOptions) => {
        state.options = options;
        methods.show();
      },
      show: () => (state.visible = true),
      hide: () => (state.visible = false),
    };

    const handler = {
      onConfirm: async () => {
        await state.options.onConfirm?.();
        methods.hide();
      },
      onCancel: () => {
        state.options.onCancel?.();
        methods.hide();
      },
    };

    Object.assign(instance.proxy!, methods);

    return () => (
      // 弹层挂在独立应用上，不包一层中文语言包的话，下拉框会显示英文 Select。
      <ElConfigProvider locale={zhCn}>
        <ElDialog
          v-model={state.visible}
          title={state.options.title}
          destroyOnClose={true}
          appendTo="body"
          appendToBody={true}
          {...state.options.props}
          onClose={handler.onCancel}
        >
          {{
            default: () =>
              isVNode(state.options.content) ? (
                <content />
              ) : isFunction(state.options.content) ? (
                state.options.content()
              ) : null,
            footer: () =>
              state.options.footer === null ? null : isFunction(state.options.footer) ? (
                state.options.footer()
              ) : (
                <div>
                  <ElButton {...({ onClick: handler.onCancel } as any)}>取消</ElButton>
                  <ElButton type={'primary'} {...({ onClick: handler.onConfirm } as any)}>
                    确定
                  </ElButton>
                </div>
              ),
          }}
        </ElDialog>
      </ElConfigProvider>
    );
  },
});

export const useModal = (() => {
  let instance: any;
  return (options: ModalOptions) => {
    if (instance) {
      instance.service(options);
      return instance;
    }
    const div = document.createElement('div');
    document.body.appendChild(div);
    const app = createApp(Modal, { options });
    instance = app.mount(div);
    return instance;
  };
})();
