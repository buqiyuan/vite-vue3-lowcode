/*
 * @Author: 卜启缘
 * @Date: 2021-06-27 13:15:19
 * @LastEditTime: 2022-07-02 23:12:37
 * @LastEditors: 卜启缘
 * @Description:
 * @FilePath: /vite-vue3-lowcode/src/visual-editor/components/left-aside/components/data-source/utils.tsx
 */
import { reactive } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { generateNanoid } from '@/visual-editor/utils';
import MonacoEditor from '@/visual-editor/components/common/monaco-editor/MonacoEditor';
import { useVisualData } from '@/visual-editor/hooks/useVisualData';
import { useModal } from '@/visual-editor/hooks/useModal';
import { importSwaggerDocument, mergeSwaggerImport } from '@/visual-editor/runtime/swagger';
import type { FetchApiItem, VisualEditorModel } from '@/visual-editor/visual-editor.utils';

/**
 * @description 导入丝袜哥, eg: 简单的解析代码，需要根据自己需要完善
 * @param {object} swagger 丝袜哥JSON字符串
 * @returns { apis, models }
 */
export const importSwaggerJson = (swagger: unknown) =>
  importSwaggerDocument(swagger, generateNanoid);

/**
 * @description 显示导入swagger JSON模态框
 */
export const useImportSwaggerJsonModal = () => {
  const { jsonData, updateModel, updateFetchApi } = useVisualData();

  const state = reactive({
    text: '',
    vid: 1,
  });
  const handleSchemaChange = (val: string) => {
    state.text = val;
  };
  const readFile = (event: Event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.text = typeof reader.result === 'string' ? reader.result : '';
      state.vid += 1;
    };
    reader.readAsText(file);
  };
  return {
    showImportSwaggerJsonModal: () => {
      state.text = '';
      state.vid += 1;
      useModal({
        title: '导入 Swagger / OpenAPI',
        props: {
          width: 760,
        },
        content: () => (
          <div>
            <p class={'mb-8px text-13px leading-6 text-#606266'}>
              支持 Swagger 2.0 和 OpenAPI 3。把 JSON
              粘贴到编辑器里，或选择本地文件。已有模型时会先问你是替换还是只补充，不会直接覆盖。
            </p>
            <input
              id="swagger-json-file"
              class="swagger-file-input"
              type="file"
              accept="application/json,.json"
              onChange={readFile}
            />
            <label for="swagger-json-file" class="swagger-file-btn">
              选择 JSON 文件
            </label>
            <MonacoEditor
              code={state.text}
              layout={{ width: 700, height: 520 }}
              vid={state.vid}
              onChange={handleSchemaChange}
              title="JSON"
            />
          </div>
        ),
        onConfirm: async () => {
          try {
            const imported = importSwaggerJson(state.text);
            const current = {
              models: [...(jsonData.models || [])] as VisualEditorModel[],
              apis: [...(jsonData.actions?.fetch?.apis || [])] as FetchApiItem[],
            };
            const hasExisting = current.models.length > 0 || current.apis.length > 0;
            let mode: 'replace' | 'append' = 'replace';
            if (hasExisting) {
              try {
                await ElMessageBox.confirm(
                  '当前已经有模型和接口。替换会丢掉已有数据；只补充则保留它们，同名模型不会被覆盖。',
                  '导入 Swagger / OpenAPI',
                  {
                    confirmButtonText: '替换',
                    cancelButtonText: '只补充',
                    distinguishCancelAndClose: true,
                    type: 'warning',
                  },
                );
              } catch (action) {
                if (action === 'cancel') mode = 'append';
                else return Promise.reject(action);
              }
            }
            const next = mergeSwaggerImport(current, imported, mode);
            updateModel(next.models, true);
            updateFetchApi(next.apis, true);
            ElMessage.success(
              mode === 'append'
                ? `已补充，现在有 ${next.models.length} 个模型、${next.apis.length} 个接口`
                : `已替换为 ${next.models.length} 个模型、${next.apis.length} 个接口`,
            );
          } catch (e) {
            if (e === 'close' || e === 'cancel') return Promise.reject(e);
            ElMessage.error('导入失败！请检查 Swagger 2.0 或 OpenAPI 3 JSON 是否有误！');
            console.error(e);
            return Promise.reject(e);
          }
        },
      });
    },
  };
};
