import { App, Component } from 'vue';
import { ElMessage } from 'element-plus';
import 'element-plus/dist/index.css';

import {
  ElAffix,
  ElSkeleton,
  ElBreadcrumb,
  ElBreadcrumbItem,
  ElScrollbar,
  ElSubMenu,
  ElButton,
  ElCol,
  ElRow,
  ElSpace,
  ElDivider,
  ElCard,
  ElDropdown,
  ElDialog,
  ElMenu,
  ElMenuItem,
  ElDropdownItem,
  ElDropdownMenu,
  ElIcon,
  ElInput,
  ElForm,
  ElFormItem,
  ElLoading,
  ElPopover,
  ElPopper,
  ElTooltip,
  ElDrawer,
  ElPagination,
  ElAlert,
  ElRadioButton,
  ElRadioGroup,
  ElInfiniteScroll,
} from 'element-plus';

const components = [
  ElAffix,
  ElSkeleton,
  ElBreadcrumb,
  ElBreadcrumbItem,
  ElScrollbar,
  ElSubMenu,
  ElButton,
  ElCol,
  ElRow,
  ElSpace,
  ElDivider,
  ElCard,
  ElDropdown,
  ElDialog,
  ElMenu,
  ElMenuItem,
  ElDropdownItem,
  ElDropdownMenu,
  ElIcon,
  ElInput,
  ElForm,
  ElFormItem,
  ElPopover,
  ElPopper,
  ElTooltip,
  ElDrawer,
  ElPagination,
  ElAlert,
  ElRadioButton,
  ElRadioGroup,
];

const plugins = [ElLoading, ElInfiniteScroll];

type MessageType = 'success' | 'warning' | 'info' | 'error';

/** 提示条离开顶栏，并且尽快消失，避免挡住撤销。调用方仍可以自己传 duration / offset。 */
const preferQuietMessage = (type: MessageType) => {
  const raw = ElMessage[type].bind(ElMessage);
  ElMessage[type] = ((options?: unknown, appContext?: unknown) => {
    const normalized =
      options == null || typeof options === 'string' ? { message: options ?? '' } : { ...options };
    return raw({ duration: 1600, offset: 96, grouping: true, ...normalized }, appContext as never);
  }) as (typeof ElMessage)[MessageType];
};

(['success', 'warning', 'info', 'error'] as const).forEach(preferQuietMessage);

export function setupElementPlus(app: App) {
  components.forEach((component: Component) => {
    app.component(component.name!, component);
  });
  plugins.forEach((plugin) => {
    app.use(plugin);
  });
}
