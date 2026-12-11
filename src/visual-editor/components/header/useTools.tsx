import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElButton, ElMessage, ElMessageBox, ElRadio, ElRadioGroup } from 'element-plus';
import { useQRCode } from '@vueuse/integrations/useQRCode';
import { useClipboard } from '@vueuse/core';
import {
  DocumentCopy,
  Cellphone,
  RefreshLeft,
  RefreshRight,
  Position,
  Delete,
  ChatLineSquare,
  Download,
  Upload,
  Document,
  Goods,
} from '@element-plus/icons-vue';
import { useVisualData } from '@/visual-editor/hooks/useVisualData';
import { useModal } from '@/visual-editor/hooks/useModal';
import MonacoEditor from '@/visual-editor/components/common/monaco-editor/MonacoEditor';
import { BASE_URL } from '@/visual-editor/utils';
import { generateVueSfc } from '@/visual-editor/codegen/vue-sfc';
import { buildPreviewHref } from '@/visual-editor/runtime/pages';
import { openAsideTab } from '@/visual-editor/components/left-aside/aside-tabs';
import 'element-plus/es/components/message/style/css';
import 'element-plus/es/components/message-box/style/css';

/**
 * 把当前项目交给开发服务器，供同一局域网里的手机打开预览。
 * `/__lowcode/schema` 只在 `vp dev` 的中间件里存在。Vercel 这类静态托管会 404，不能当成已经推送成功。
 */
const publishPreviewSchema = async (data: unknown) => {
  const response = await fetch('/__lowcode/schema', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`预览服务不可用：${response.status}`);
  }
};

export const useTools = () => {
  const {
    jsonData,
    updatePage,
    currentPage,
    overrideProject,
    undo,
    redo,
    duplicatePage,
    clearCurrentPage,
    saveChanges,
    canUndo,
    canRedo,
    currentPagePath,
  } = useVisualData();
  const router = useRouter();
  const state = reactive({
    coverRadio: 'current',
  });
  let importJsonValue = '';
  const importJsonChange = (value: string) => {
    importJsonValue = value;
  };

  const previewHref = () =>
    buildPreviewHref(location.origin, BASE_URL, currentPagePath.value || '/');

  const downloadText = (filename: string, text: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return computed(() => [
    {
      title: '导入JSON',
      icon: Upload,
      onClick: () => {
        importJsonValue = JSON.stringify(jsonData, null, 2);
        useModal({
          title: '导入JSON',
          props: {
            width: 642,
          },
          content: () => (
            <>
              <ElRadioGroup v-model={state.coverRadio}>
                <ElRadio value="current">覆盖当前页面</ElRadio>
                <ElRadio value="all">覆盖整个项目</ElRadio>
              </ElRadioGroup>
              <MonacoEditor
                onChange={importJsonChange}
                code={importJsonValue}
                layout={{ width: 600, height: 600 }}
              />
            </>
          ),
          onConfirm: () => {
            try {
              const parsed = JSON.parse(importJsonValue);
              const isCoverCurrent = state.coverRadio === 'current';
              if (isCoverCurrent) {
                updatePage({
                  oldPath: currentPagePath.value || currentPage.value?.path,
                  page: parsed,
                });
              } else {
                overrideProject(parsed);
              }
              ElMessage.success(isCoverCurrent ? '成功覆盖当前页面' : '成功覆盖整个项目');
            } catch (error) {
              ElMessage.error(
                `导入失败：${error instanceof Error ? error.message : 'JSON 无法解析'}`,
              );
              return Promise.reject(error);
            }
          },
        });
      },
    },
    {
      title: '导出JSON',
      icon: Download,
      onClick: () => {
        const { copy } = useClipboard({ source: JSON.stringify(jsonData, null, 2) });
        copy()
          .then(() => ElMessage.success('复制成功'))
          .catch((err) => ElMessage.error(`复制失败：${err}`));
      },
    },
    {
      title: '生成Vue',
      icon: Document,
      onClick: () => {
        const code = generateVueSfc(currentPage.value);
        const filename = `${currentPage.value.title || 'page'}.vue`;
        const copyCode = () => {
          const { copy } = useClipboard({ source: code });
          copy()
            .then(() => ElMessage.success('已复制 Vue 代码'))
            .catch((err) => ElMessage.error(`复制失败：${err}`));
        };
        useModal({
          title: `生成 Vue：${currentPage.value.title}`,
          props: { width: 720 },
          footer: () => (
            <div class={'flex justify-end gap-2'}>
              <ElButton onClick={copyCode}>复制</ElButton>
              <ElButton type="primary" onClick={() => downloadText(filename, code)}>
                下载
              </ElButton>
            </div>
          ),
          content: () => (
            <MonacoEditor code={code} layout={{ width: 680, height: 560 }} title="Vue SFC" />
          ),
        });
      },
    },
    {
      title: '真机预览',
      icon: Cellphone,
      onClick: async () => {
        await saveChanges();
        let shared = true;
        try {
          await publishPreviewSchema(jsonData);
        } catch (error) {
          shared = false;
          console.error(error);
        }
        const previewUrl = previewHref();
        const qrcode = useQRCode(previewUrl);
        useModal({
          title: '真机预览',
          props: { width: 380 },
          footer: null,
          content: () => (
            <div class={'flex flex-col items-center gap-3'}>
              <img width={220} height={220} src={qrcode.value} alt="预览二维码" />
              <p class={'text-12px text-center leading-5 px-4'}>
                {shared
                  ? '手机和电脑连同一个网络，用手机打开下面的地址。开发服务会暂存刚刚保存的页面。'
                  : '静态站点（例如 Vercel）没有 /__lowcode/schema，手机扫码拿不到这台电脑上的项目。同一浏览器里的「预览」仍走本地缓存。真机预览需要在 vp dev 下使用。'}
              </p>
              <a href={previewUrl} target="_blank" rel="noreferrer">
                {previewUrl}
              </a>
            </div>
          ),
        });
      },
    },
    {
      title: '复制页面',
      icon: DocumentCopy,
      onClick: async () => {
        const path = duplicatePage();
        if (!path) {
          ElMessage.warning('当前没有可复制的页面');
          return;
        }
        await router.push(path);
        ElMessage.success(`已复制为 ${path}`);
      },
    },
    {
      title: '撤销',
      icon: RefreshLeft,
      disabled: !canUndo.value,
      onClick: () => {
        if (!undo()) ElMessage.info('没有可撤销的操作');
      },
    },
    {
      title: '重做',
      icon: RefreshRight,
      disabled: !canRedo.value,
      onClick: () => {
        if (!redo()) ElMessage.info('没有可重做的操作');
      },
    },
    {
      title: '清空页面',
      icon: Delete,
      danger: true,
      onClick: async () => {
        try {
          await ElMessageBox.confirm('清空后可以用撤销恢复当前页面上的组件。', '清空当前页面', {
            type: 'warning',
            confirmButtonText: '清空',
            cancelButtonText: '取消',
            confirmButtonClass: 'el-button--danger',
          });
        } catch {
          return;
        }
        clearCurrentPage();
        ElMessage.success('已清空当前页面');
      },
    },
    {
      title: '模板',
      icon: Goods,
      onClick: () => {
        openAsideTab('CustomComponent');
      },
    },
    {
      title: '预览',
      icon: Position,
      onClick: async () => {
        await saveChanges();
        window.open(previewHref());
      },
    },
    {
      title: '反馈',
      icon: ChatLineSquare,
      onClick: () => {
        window.open('https://github.com/buqiyuan/vite-vue3-lowcode/issues/new');
      },
    },
  ]);
};
