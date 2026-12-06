import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox, ElRadio, ElRadioGroup } from 'element-plus';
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
} from '@element-plus/icons-vue';
import { useVisualData } from '@/visual-editor/hooks/useVisualData';
import { useModal } from '@/visual-editor/hooks/useModal';
import MonacoEditor from '@/visual-editor/components/common/monaco-editor/MonacoEditor';
import { BASE_URL } from '@/visual-editor/utils';
import { generateVueSfc } from '@/visual-editor/codegen/vue-sfc';
import 'element-plus/es/components/message/style/css';
import 'element-plus/es/components/message-box/style/css';

/** 把当前项目交给开发服务器，供同一局域网里的手机打开预览。 */
const publishPreviewSchema = async (data: unknown) => {
  const body = JSON.stringify(data);
  await fetch('/__lowcode/schema', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
  });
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
  } = useVisualData();
  const router = useRouter();
  const state = reactive({
    coverRadio: 'current',
  });
  let importJsonValue = '';
  const importJsonChange = (value: string) => {
    importJsonValue = value;
  };

  return [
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
                  oldPath: currentPage.value.path,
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
        useModal({
          title: `生成 Vue：${currentPage.value.title}`,
          props: { width: 720 },
          footer: null,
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
        try {
          await publishPreviewSchema(jsonData);
        } catch (error) {
          console.error(error);
        }
        const previewUrl = `${location.origin}${BASE_URL}preview/#${currentPage.value.path || '/'}`;
        const qrcode = useQRCode(previewUrl);
        useModal({
          title: '真机预览',
          props: { width: 360 },
          footer: null,
          content: () => (
            <div class={'flex flex-col items-center gap-3'}>
              <img width={220} height={220} src={qrcode.value} alt="预览二维码" />
              <p class={'text-12px text-center leading-5 px-4'}>
                手机和电脑连同一个网络，用手机打开下面的地址。开发服务会暂存刚刚保存的页面。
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
      onClick: () => {
        if (!undo()) ElMessage.info('没有可撤销的操作');
      },
    },
    {
      title: '重做',
      icon: RefreshRight,
      onClick: () => {
        if (!redo()) ElMessage.info('没有可重做的操作');
      },
    },
    {
      title: '清空页面',
      icon: Delete,
      onClick: async () => {
        try {
          await ElMessageBox.confirm('清空后可以用撤销恢复当前页面上的组件。', '清空当前页面', {
            type: 'warning',
            confirmButtonText: '清空',
            cancelButtonText: '取消',
          });
        } catch {
          return;
        }
        clearCurrentPage();
        ElMessage.success('已清空当前页面');
      },
    },
    {
      title: '预览',
      icon: Position,
      onClick: async () => {
        await saveChanges();
        const previewUrl = `${location.origin}${BASE_URL}preview/#${currentPage.value.path || '/'}`;
        window.open(previewUrl);
      },
    },
    {
      title: '反馈',
      icon: ChatLineSquare,
      onClick: () => {
        window.open('https://github.com/buqiyuan/vite-vue3-lowcode/issues/new');
      },
    },
  ];
};
